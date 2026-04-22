//useOrganizationQueries.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

// ==========================================
// 1. Organization
// ==========================================
export const useOrganizationQuery = (id: string) => {
  return useQuery({
    queryKey: ["organization", id],
    queryFn: async () => {
      if (!id) return null;
      const endpoint =
        id === "mine" ? `/Organization/mine` : `/Organization/${id}`;
      try {
        const { data } = await api.get(endpoint);
        let actual = data?.data !== undefined ? data.data : data;

        // Force convert to object if it happens to be an array
        if (Array.isArray(actual)) {
          actual = actual.length > 0 ? actual[0] : null;
        }

        if (typeof actual === "string") {
          try { actual = JSON.parse(actual); } catch (e) {}
        }

        if (actual) {
           if (!actual.id && actual.Id) actual.id = actual.Id;
           if (!actual.name && actual.Name) actual.name = actual.Name;
        }

        console.log("REACT QUERY PARSED ORG:", actual);
        return actual || null;
      } catch (err) {
        console.error("Fetch org error", err);
        return null;
      }
    },
    enabled: !!id,
    staleTime: 0,        // Ҳамеша дода-и нав гирад
    refetchOnMount: true, // Ҳар бор ки mount шавад рефетч кунад
  });
};

export const useAllOrganizationsQuery = () => {
  return useQuery({
    queryKey: ["organizations"],
    queryFn: async () => {
      const { data } = await api.get(`/Organization`);
      // The API might return { data: [...] } or an array directly
      return data?.data !== undefined ? data.data : data;
    },
  });
};

export const useAddOrganizationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post(`/Organization`, payload);
      return data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["organization", "mine"] });
      await queryClient.refetchQueries({ queryKey: ["organization", "mine"] });
    },
  });
};

export const useUpdateOrganizationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string | number;
      payload: any;
    }) => {
      const { data } = await api.put(`/Organization/${id}`, payload);
      return data;
    },
    onSuccess: async (_, variables) => {
      // Танҳо query-ҳои org-и мушаххасро refetch кун
      const idStr = String(variables.id);
      await queryClient.invalidateQueries({ queryKey: ["organization", idStr] });
      await queryClient.invalidateQueries({ queryKey: ["organization", "mine"] });
      await queryClient.refetchQueries({ queryKey: ["organization", idStr] });
      await queryClient.refetchQueries({ queryKey: ["organization", "mine"] });
    },
  });
};

// ==========================================
// 2. Jobs
// ==========================================
export const useOrgJobsQuery = (orgId: string | number | undefined) => {
  return useQuery({
    queryKey: ["orgJobs", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(`/Job/by-organization/${orgId}`);
      return data.data || data || [];
    },
    enabled: !!orgId,
  });
};

export const useAddJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post(`/Job`, payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orgJobs", variables.organizationId],
      });
    },
  });
};

// Removed redundant Post hooks - use usePost.ts instead


// ==========================================
// 4. Members
// ==========================================
export const useOrgMembersQuery = (orgId: string | number | undefined) => {
  return useQuery({
    queryKey: ["orgMembers", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(
        `/OrganizationMember/by-organization/${orgId}`,
      );
      return data.data || data || [];
    },
    enabled: !!orgId,
  });
};
