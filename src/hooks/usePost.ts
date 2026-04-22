import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";
import { unwrapApiData } from "../lib/api-helpers";

export interface PostFeedItem {
  id: number;
  userId: number;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  repostCount: number;
  commentCount?: number;
  organizationId?: number;
  authorName?: string;
  authorImageUrl?: string;
}

export interface PostComment {
  id: number;
  postId: number;
  userId: number;
  content: string;
  createdAt: string;
}

// Helper to normalize backend response to our frontend interface
const normalizePost = (post: Record<string, any>): PostFeedItem => ({
  id: post.id ?? post.Id,
  userId: post.userId ?? post.UserId,
  content: post.content ?? post.Content,
  imageUrl: post.imageUrl ?? post.ImageUrl,
  createdAt: post.createdAt ?? post.CreatedAt,
  likeCount: post.likeCount ?? post.LikeCount ?? 0,
  likedByMe: post.likedByMe ?? post.LikedByMe ?? false,
  repostCount: post.repostCount ?? post.RepostCount ?? 0,
  commentCount: post.commentCount ?? post.CommentCount ?? 0,
  organizationId: post.organizationId ?? post.OrganizationId,
  authorName: post.authorName ?? post.AuthorName ?? post.user?.fullName ?? post.User?.FullName,
  authorImageUrl: post.authorImageUrl ?? post.AuthorImageUrl ?? post.user?.photoUrl ?? post.User?.PhotoUrl,
});

export const useFeedQuery = () => {
  return useQuery({
    queryKey: ["post", "feed"],
    queryFn: async () => {
      const { data } = await api.get("/Post");
      const list = unwrapApiData(data) || [];
      return Array.isArray(list) ? list.map((p: Record<string, any>) => normalizePost(p)) : [];
    },
  });
};

export const usePostsQuery = () => {
  return useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      // Use feed model because it includes like/repost state for current user.
      const { data } = await api.get("/Post/feed");
      const list = unwrapApiData(data) || [];
      return Array.isArray(list) ? list.map((p: Record<string, any>) => normalizePost(p)) : [];
    },
  });
};

export const useUploadImageMutation = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/Upload/photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
};

export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      content: string;
      imageUrl?: string | null;
      organizationId?: number;
    }) => {
      const { data } = await api.post("/Post", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

// 🆕 Like Post with Optimistic Updates
export const useLikePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: number) => {
      const { data } = await api.post(`/Post/${postId}/like`);
      return unwrapApiData(data);
    },
    // Optimistic Update
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["post", "feed"] });
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      const previousFeed = queryClient.getQueryData<PostFeedItem[]>(["post", "feed"]);
      const previousPosts = queryClient.getQueryData<PostFeedItem[]>(["posts"]);

      const updateList = (list: PostFeedItem[] | undefined) => 
        list?.map(p => p.id === postId ? { 
          ...p, 
          likedByMe: !p.likedByMe, 
          likeCount: (p.likeCount ?? 0) + (p.likedByMe ? -1 : 1) 
        } : p);

      if (previousFeed) queryClient.setQueryData(["post", "feed"], updateList(previousFeed));
      if (previousPosts) queryClient.setQueryData(["posts"], updateList(previousPosts));

      return { previousFeed, previousPosts };
    },
    onError: (_err, _postId, context) => {
      if (context?.previousFeed) queryClient.setQueryData(["post", "feed"], context.previousFeed);
      if (context?.previousPosts) queryClient.setQueryData(["posts"], context.previousPosts);
    },
    onSuccess: (result: any, postId) => {
      const nextLikeCount = result?.likeCount ?? result?.LikeCount;
      const nextLikedByMe = result?.likedByMe ?? result?.LikedByMe;
      const updateList = (list: PostFeedItem[] | undefined) =>
        list?.map((p) =>
          p.id === postId && typeof nextLikeCount === "number" && typeof nextLikedByMe === "boolean"
            ? { ...p, likeCount: nextLikeCount, likedByMe: nextLikedByMe }
            : p
        );

      const feed = queryClient.getQueryData<PostFeedItem[]>(["post", "feed"]);
      const posts = queryClient.getQueryData<PostFeedItem[]>(["posts"]);
      if (feed) queryClient.setQueryData(["post", "feed"], updateList(feed));
      if (posts) queryClient.setQueryData(["posts"], updateList(posts));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

// 🆕 Post Comments
export const useCommentsQuery = (postId: number, enabled = true) => {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/Post/${postId}/comments`);
        const list = unwrapApiData(data) || [];
        return Array.isArray(list) ? list : [];
      } catch (err: any) {
        if (err.response?.status === 401) {
          return [];
        }
        throw err;
      }
    },
    enabled: !!postId && enabled,
    staleTime: 10000,
  });
};

// 🆕 Add Comment
export const useAddCommentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      content,
    }: {
      postId: number;
      content: string;
    }) => {
      const { data } = await api.post(`/Post/${postId}/comments`, { content });
      return data;
    },
    onSuccess: (_data, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

// 🆕 Update Post
export const useUpdatePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, content, imageUrl }: { id: number; content: string; imageUrl?: string | null }) => {
      const { data } = await api.put(`/Post/${id}`, { content, imageUrl });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

// 🆕 Delete Post
export const useDeletePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Post/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

// 🆕 Repost
export const useRepostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: number) => {
      const { data } = await api.post(`/Post/${postId}/repost`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};


