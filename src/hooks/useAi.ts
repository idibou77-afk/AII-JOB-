import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import { unwrapApiData } from "../lib/api-helpers";

export interface AiCvAnalysisRequest {
  userId?: number | null;
  cvText?: string | null;
  cvFileUrl?: string | null;
  applyToProfile?: boolean;
  syncSkills?: boolean;
}

export interface AiDraftCoverLetterRequest {
  userId: number;
  jobId: number;
  tone?: string;
  extraContext?: string;
}

export interface AiDraftMessageRequest {
  userId: number;
  jobId?: number | null;
  recipientName?: string | null;
  purpose?: string | null;
  tone?: string | null;
  extraContext?: string | null;
}

export interface AiImproveJobRequest {
  jobId?: number | null;
  title?: string | null;
  description?: string | null;
  location?: string | null;
  experienceRequired?: number;
  applyToJob?: boolean;
}

export const useAiAskMutation = () => {
  return useMutation({
    mutationFn: async (prompt: string) => {
      const { data } = await api.post("/Ai/ask", { prompt });
      return unwrapApiData(data);
    },
  });
};

export const useAiAnalyzeCvMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiCvAnalysisRequest) => {
      const { data } = await api.post("/Ai/analyze-cv", payload);
      return unwrapApiData(data);
    },
  });
};

export const useAiSkillGapQuery = (userId: number | undefined, jobId: number | undefined) => {
  return useQuery({
    queryKey: ["ai", "skill-gap", userId, jobId],
    queryFn: async () => {
      if (!userId || !jobId) return null;
      const { data } = await api.get(`/Ai/skill-gap/${userId}/${jobId}`);
      return unwrapApiData(data);
    },
    enabled: !!userId && !!jobId,
  });
};

export const useAiImproveJobMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiImproveJobRequest) => {
      const { data } = await api.post("/Ai/improve-job", payload);
      return unwrapApiData(data);
    },
  });
};

export const useAiDraftCoverLetterMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiDraftCoverLetterRequest) => {
      const { data } = await api.post("/Ai/draft-cover-letter", payload);
      return unwrapApiData(data);
    },
  });
};

export const useAiDraftMessageMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiDraftMessageRequest) => {
      const { data } = await api.post("/Ai/draft-message", payload);
      return unwrapApiData(data);
    },
  });
};
