import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";
import { unwrapApiData, normalizePagedResult } from "../lib/api-helpers";

export interface JobItem {
  id: number;
  title: string;
  description: string;
  location?: string;
  companyName?: string;
  organizationName?: string;
  employmentType?: string;
  experienceLevel?: string;
  organizationId?: number;
  salary?: string;
  createdAt?: string;
}

export interface PagedJobsResult {
  items: JobItem[];
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount: number;
}

export const normalizeJob = (job: any): JobItem => ({
  id: Number(job?.id ?? job?.Id ?? 0),
  title: job?.title ?? job?.Title ?? "Бе унвон",
  description: job?.description ?? job?.Description ?? "",
  location: job?.location ?? job?.Location ?? null,
  companyName: job?.companyName ?? job?.CompanyName ?? null,
  organizationName: job?.organizationName ?? job?.OrganizationName ?? null,
  employmentType: job?.employmentType ?? job?.EmploymentType ?? null,
  experienceLevel: job?.experienceLevel ?? job?.ExperienceLevel ?? null,
  organizationId: job?.organizationId ?? job?.OrganizationId,
  salary: job?.salary ?? job?.Salary,
  createdAt: job?.createdAt ?? job?.CreatedAt,
});

export const useJobsQuery = () => {
  return useQuery({
    queryKey: ["jobs", "list"],
    queryFn: async () => {
      const { data } = await api.get("/Job");
      const list = unwrapApiData<any[]>(data) || [];
      return Array.isArray(list) ? list.map(normalizeJob).filter(j => j.id > 0) : [];
    },
  });
};

export const usePagedJobsQuery = (page: number, pageSize: number, searchParams: { title?: string; location?: string } = {}) => {
  return useQuery({
    queryKey: ["jobs", "paged", page, pageSize, searchParams],
    queryFn: async () => {
      const params: any = { page, pageSize, ...searchParams };

      // Swagger says /Job/search for filtered and /Job/paged for general
      const isSearch = searchParams.title || searchParams.location;
      const endpoint = isSearch ? "/Job/search" : "/Job/paged";
      
      const { data } = await api.get(endpoint, { params });
      
      const payload = unwrapApiData(data) || data || {};
      const paged = normalizePagedResult<any>(payload, page);
      
      return {
        ...paged,
        items: paged.items.map(normalizeJob).filter(j => j.id > 0),
      };
    },
  });
};

export const useJobDetailQuery = (id: string | number | undefined) => {
  return useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get(`/Job/${id}`);
      return normalizeJob(unwrapApiData(data));
    },
    enabled: !!id,
  });
};

export const useOrgJobsQuery = (orgId: string | number | undefined) => {
  return useQuery({
    queryKey: ["orgJobs", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(`/Job/by-organization/${orgId}`);
      const list = unwrapApiData<any[]>(data) || [];
      return Array.isArray(list) ? list.map(normalizeJob) : [];
    },
    enabled: !!orgId,
  });
};

export const useCreateJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<JobItem>) => {
      const { data } = await api.post("/Job", payload);
      return unwrapApiData(data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      if (variables.organizationId) {
        queryClient.invalidateQueries({ queryKey: ["orgJobs", variables.organizationId] });
      }
    },
  });
};

export const useUpdateJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<JobItem> }) => {
      const { data } = await api.put(`/Job/${id}`, payload);
      return unwrapApiData(data);
    },
    onSuccess: (data: any) => {
      const jobId = data?.id || data?.Id;
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

export const useDeleteJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Job/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["orgJobs"] });
    },
  });
};

export const useRecommendedJobsQuery = (userId: number | undefined) => {
  return useQuery({
    queryKey: ["jobs", "recommended", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/JobMatching/recommended-jobs/${userId}`);
      const list = unwrapApiData<any[]>(data) || [];
      return Array.isArray(list) ? list.map(normalizeJob) : [];
    },
    enabled: !!userId,
  });
};
