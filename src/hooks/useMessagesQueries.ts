// useMessagesQueries.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Conversation {
  id: number;
  user1Id: number;
  user2Id: number;
  createdAt: string;
  unreadCount: number;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  createdAt: string;
}

export interface UserDirectory {
  id: number;
  fullName: string | null;
  userName: string | null;
  email: string | null;
  role: string | null;
}

// ── Conversations ─────────────────────────────────────────────────────────────

/** GET /api/Conversation — ҳамаи сӯҳбатҳои корбари ҷорӣ */
export const useConversationsQuery = () =>
  useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      const { data } = await api.get("/Conversation");
      const list = data?.data ?? data ?? [];
      return Array.isArray(list) ? list : [];
    },
    refetchInterval: 8000, // polling ҳар 8 сония
    staleTime: 0,
  });

/** POST /api/Conversation — сӯҳбати нав бо корбари дигар */
export const useCreateConversationMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (otherUserId: number) => {
      const { data } = await api.post("/Conversation", { otherUserId });
      const conv = data?.data ?? data;
      return conv as Conversation;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
      qc.refetchQueries({ queryKey: ["conversations"] });
    },
  });
};

/** DELETE /api/Conversation/{id} */
export const useDeleteConversationMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Conversation/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

// ── Messages ──────────────────────────────────────────────────────────────────

/** GET /api/Message/by-conversation/{conversationId} */
export const useMessagesQuery = (conversationId: number | null) =>
  useQuery<Message[]>({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data } = await api.get(
        `/Message/by-conversation/${conversationId}`
      );
      const list = data?.data ?? data ?? [];
      return Array.isArray(list) ? list : [];
    },
    enabled: !!conversationId,
    refetchInterval: 4000, // polling ҳар 4 сония
    staleTime: 0,
  });

/** POST /api/Message — фиристодани паём */
export const useSendMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      conversationId,
      content,
    }: {
      conversationId: number;
      content: string;
    }) => {
      const { data } = await api.post("/Message", { conversationId, content });
      return data?.data ?? data;
    },
    onSuccess: (_data, variables) => {
      // Фавран паёмҳоро нав кун
      qc.invalidateQueries({ queryKey: ["messages", variables.conversationId] });
      qc.refetchQueries({ queryKey: ["messages", variables.conversationId] });
      // conversation list preview-ро ҳам нав кун
      qc.invalidateQueries({ queryKey: ["conversations"] });
      qc.refetchQueries({ queryKey: ["conversations"] });
    },
  });
};

/** DELETE /api/Message/{id} */
export const useDeleteMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      messageId,
      conversationId,
    }: {
      messageId: number;
      conversationId: number;
    }) => {
      await api.delete(`/Message/${messageId}`);
      return conversationId;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["messages", variables.conversationId],
      });
    },
  });
};

// ── User Directory (барои ёфтани корбар ба сӯҳбат) ────────────────────────────

/** GET /api/User/directory */
export const useUserDirectoryQuery = () =>
  useQuery<UserDirectory[]>({
    queryKey: ["userDirectory"],
    queryFn: async () => {
      const { data } = await api.get("/User/directory");
      const list = data?.data ?? data ?? [];
      return Array.isArray(list) ? list : [];
    },
    staleTime: 60_000, // 1 дақиқа кэш
  });
