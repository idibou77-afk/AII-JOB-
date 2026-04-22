import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

// ==========================================
// 1. Basic Profile (UserProfile)
// ==========================================
export const useProfileQuery = (userId: string | number | undefined) => {
  return useQuery({
    queryKey: ["userProfile", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data } = await api.get(`/Profile/by-user/${userId}`);
      return data.data || data; // handle Response wrapper
    },
    enabled: !!userId,
  });
};

export const useAddProfileMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post(`/Profile`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
};

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const { data } = await api.put(`/Profile/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
};

// ==========================================
// 2. Experience (UserExperience)
// ==========================================
export const useExperienceQuery = (userId: string | number | undefined) => {
  return useQuery({
    queryKey: ["userExperience", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserExperience/by-user/${userId}`);
      return data.data || data || [];
    },
    enabled: !!userId,
  });
};

export const useAddExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post("/UserExperience", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

export const useUpdateExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const { data } = await api.put(`/UserExperience/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

export const useDeleteExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete(`/UserExperience/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

// ==========================================
// 3. Education (UserEducation)
// ==========================================
export const useEducationQuery = (userId: string | number | undefined) => {
  return useQuery({
    queryKey: ["userEducation", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserEducation/by-user/${userId}`);
      return data.data || data || [];
    },
    enabled: !!userId,
  });
};

export const useAddEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post("/UserEducation", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

export const useUpdateEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const { data } = await api.put(`/UserEducation/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

export const useDeleteEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete(`/UserEducation/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

// ==========================================
// 4. Skills (UserSkill / ProfileSkill)
// ==========================================
export const useSkillsQuery = (userId: string | number | undefined) => {
  return useQuery({
    queryKey: ["userSkills", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserSkill/by-user/${userId}`);
      return data.data || data || [];
    },
    enabled: !!userId,
  });
};

export const useAddSkillMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { userId: number; skillId: number }) => {
      const { data } = await api.post("/UserSkill", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userSkills"] });
    },
  });
};

export const useDeleteSkillMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      skillId,
    }: {
      userId: number;
      skillId: number;
    }) => {
      const { data } = await api.delete(
        `/UserSkill/user/${userId}/skill/${skillId}`,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userSkills"] });
    },
  });
};

// ==========================================
// 5. Languages (ProfileLanguage / Language)
// ==========================================
export const useLanguagesQuery = () => {
  return useQuery({
    queryKey: ["languages"],
    queryFn: async () => {
      const { data } = await api.get("/Language");
      return data.data || data || [];
    },
  });
};

export const useProfileLanguagesQuery = (profileId: number | undefined) => {
  return useQuery({
    queryKey: ["profileLanguages", profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data } = await api.get(`/ProfileLanguage/by-profile/${profileId}`);
      return data.data || data || [];
    },
    enabled: !!profileId,
  });
};

export const useAddProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { profileId: number; languageId: number; level: string }) => {
      const { data } = await api.post("/ProfileLanguage", payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profileLanguages", variables.profileId] });
    },
  });
};

export const useUpdateProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const { data } = await api.put(`/ProfileLanguage/${id}`, payload);
      return data;
    },
    onSuccess: (_, variables) => {
      // Note: variables.payload.profileId should be passed for invalidation
      queryClient.invalidateQueries({ queryKey: ["profileLanguages"] });
    },
  });
};

export const useDeleteProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, profileId }: { id: number; profileId: number }) => {
      const { data } = await api.delete(`/ProfileLanguage/${id}`);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profileLanguages", variables.profileId] });
    },
  });
};

// ==========================================
// 6. Shared UI Uploads / Tools
// ==========================================
// (Already exists in usePost.ts, but can abstract here if needed)
