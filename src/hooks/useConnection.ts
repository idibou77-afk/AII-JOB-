import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";
import { unwrapApiData } from "../lib/api-helpers";

export interface ConnectionModel {
  id: number;
  requesterId: number;
  receiverId: number;
  status: "Pending" | "Accepted" | "Rejected";
  createdAt: string;
  // Extra fields for UI display that we might normalize
  otherUser?: {
    id: number;
    fullName: string;
    imageUrl?: string;
    headline?: string;
  };
}

export const useConnectionsQuery = () => {
  return useQuery<ConnectionModel[]>({
    queryKey: ["connections", "my"],
    queryFn: async () => {
      const { data } = await api.get("/Connection/my");
      const result = unwrapApiData(data);
      return Array.isArray(result) ? result : [];
    },
  });
};

export const usePendingConnectionsQuery = () => {
  return useQuery<ConnectionModel[]>({
    queryKey: ["connections", "pending"],
    queryFn: async () => {
      const { data } = await api.get("/Connection/pending");
      const result = unwrapApiData(data);
      return Array.isArray(result) ? result : [];
    },
  });
};

export const useConnectionRecommendationsQuery = () => {
  return useQuery<any[]>({
    queryKey: ["connections", "recommendations"],
    queryFn: async () => {
      try {
         const { data } = await api.get("/Profile/by-user?paged=true&pageSize=20");
         const result = unwrapApiData<any>(data);
         return Array.isArray(result) ? result : (result?.items || []);
      } catch {
         return [];
      }
    },
  });
};

export const useSendConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (receiverId: number) => {
      const { data } = await api.post(`/Connection/request/${receiverId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};

export const useRespondConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ connectionId, accept }: { connectionId: number; accept: boolean }) => {
      const endpoint = accept 
        ? `/Connection/accept/${connectionId}` 
        : `/Connection/reject/${connectionId}`;
      const { data } = await api.post(endpoint);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};

export const useRemoveConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (connectionId: number) => {
      const { data } = await api.delete(`/Connection/${connectionId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};
