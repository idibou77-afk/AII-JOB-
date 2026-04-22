import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";
import { unwrapApiData } from "../lib/api-helpers";

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export const useNotificationsQuery = (userId?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["notifications", "mine", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/Notification/by-user/${userId}`);
      const list = unwrapApiData<any[]>(data) || [];
      return list.map((n: any) => ({
        id: n.id ?? n.Id,
        userId: n.userId ?? n.UserId,
        title: n.title ?? n.Title ?? "Огоҳинома",
        message: n.message ?? n.Message ?? "",
        type: n.type ?? n.Type ?? "generic",
        isRead: n.isRead ?? n.IsRead ?? false,
        createdAt: n.createdAt ?? n.CreatedAt,
        link: n.link ?? n.Link,
      })).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    enabled: enabled && !!userId,
    refetchInterval: 30000,
  });
};

export const useMarkReadMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.patch(`/Notification/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine"] });
    },
  });
};

export const useReadAllMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post("/Notification/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine"] });
    },
  });
};

export const useDeleteNotificationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Notification/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine"] });
    },
  });
};
