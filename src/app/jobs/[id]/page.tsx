"use client";

import Link from "next/link";
import { use } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/src/lib/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import { parseApiError, unwrapApiData } from "@/src/lib/api-helpers";

const normalizeJob = (job: any) => ({
  id: Number(job?.id ?? job?.Id ?? 0),
  title: job?.title ?? job?.Title ?? "Untitled role",
  description: job?.description ?? job?.Description ?? "",
  location: job?.location ?? job?.Location ?? null,
  companyName: job?.companyName ?? job?.CompanyName ?? null,
  organizationName: job?.organizationName ?? job?.OrganizationName ?? null,
  employmentType: job?.employmentType ?? job?.EmploymentType ?? null,
  experienceLevel: job?.experienceLevel ?? job?.ExperienceLevel ?? null,
});

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const jobId = Number(id);
  const userId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();

  const jobQuery = useQuery({
    queryKey: ["job", jobId],
    queryFn: async () => {
      const { data } = await api.get(`/Job/${jobId}`);
      return normalizeJob(unwrapApiData(data));
    },
    enabled: !!jobId,
  });

  const myApplicationsQuery = useQuery({
    queryKey: ["job", "my-applications", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/JobApplication/by-user/${userId}`);
      const list = unwrapApiData<any[]>(data) || [];
      return Array.isArray(list) ? list : [];
    },
    enabled: !!userId,
  });

  const matchingQuery = useQuery({
    queryKey: ["job", "match", userId, jobId],
    queryFn: async () => {
      if (!userId || !jobId) return null;
      const { data } = await api.get(`/JobMatching/match-explanation/${userId}/${jobId}`);
      return unwrapApiData<any>(data);
    },
    enabled: !!userId && !!jobId,
  });

  const myApplication = (myApplicationsQuery.data || []).find(
    (app: any) => Number(app?.jobId ?? app?.JobId) === jobId,
  );

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Please sign in to apply.");
      await api.post("/JobApplication", { userId: Number(userId), jobId });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["job", "my-applications"] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const appId = Number(myApplication?.id ?? myApplication?.Id);
      if (!appId) throw new Error("Application not found.");
      await api.delete(`/JobApplication/${appId}`);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["job", "my-applications"] });
    },
  });

  const job = jobQuery.data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Job Header */}
      <Card className="aj-card">
        <CardContent className="pt-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-emerald-800">{job?.title || "Loading..."}</h1>
              <p className="text-lg text-gray-600 mt-2">
                {job?.organizationName || job?.companyName || "Unknown company"}
                {job?.location ? ` • ${job.location}` : ""}
              </p>
              <div className="flex gap-4 text-sm text-gray-500 mt-4">
                <span>{job?.employmentType || "Employment type not set"}</span>
                <span>{job?.experienceLevel || "Experience level not set"}</span>
              </div>
            </div>
            <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-400">
              AI
            </div>
          </div>

          <div className="mt-8 flex gap-3">
             {!myApplication ? (
               <Button
                 className="bg-emerald-600 hover:bg-emerald-700 font-bold px-8"
                 onClick={() => applyMutation.mutate()}
                 disabled={applyMutation.isPending || !userId}
               >
                 {applyMutation.isPending ? "Applying..." : "Apply now"}
               </Button>
             ) : (
               <Button
                 variant="outline"
                 onClick={() => cancelMutation.mutate()}
                 disabled={cancelMutation.isPending}
               >
                 {cancelMutation.isPending ? "Canceling..." : "Cancel application"}
               </Button>
             )}
             <Link href="/jobs"><Button variant="outline">Back to jobs</Button></Link>
          </div>
          {(applyMutation.isError || cancelMutation.isError) && (
            <p className="text-sm text-red-600 mt-3">
              {parseApiError(applyMutation.error || cancelMutation.error, "Operation failed")}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Job Description */}
        <div className="md:col-span-2 space-y-6">
           <Card className="aj-card">
             <CardHeader>
               <CardTitle>Job description</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4 text-gray-700">
               {jobQuery.isLoading ? (
                 <p>Loading...</p>
               ) : job?.description ? (
                 <p className="whitespace-pre-wrap">{job.description}</p>
               ) : (
                 <p>No description provided.</p>
               )}
             </CardContent>
           </Card>
        </div>

        {/* Sidebar Info (Matching / Skills) */}
        <div className="space-y-6">
           <Card className="border-emerald-200 bg-emerald-50">
             <CardHeader className="pb-2">
               <CardTitle className="text-emerald-800 text-lg">AI Match</CardTitle>
             </CardHeader>
             <CardContent>
               <div className="text-3xl font-bold text-emerald-600 flex items-center gap-2">
                 {matchingQuery.data?.score
                   ? `${Math.round(Number(matchingQuery.data.score) * 100)}%`
                   : "N/A"}
               </div>
               <p className="text-sm text-gray-700 mt-2">
                 {matchingQuery.data?.explanation || "Sign in to view AI match insights for this role."}
               </p>
               <Link href={`/ai`}>
                 <Button variant="outline" className="w-full mt-4 text-emerald-700 border-emerald-600 bg-white">Open AI tools</Button>
               </Link>
             </CardContent>
           </Card>

           <Card className="aj-card">
             <CardHeader>
               <CardTitle className="text-lg">Required skills</CardTitle>
             </CardHeader>
             <CardContent className="flex flex-wrap gap-2">
               <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">{job?.experienceLevel || "General"}</span>
               <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">{job?.employmentType || "Role"}</span>
               <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded text-sm font-medium">{job?.location || "Remote"}</span>
             </CardContent>
           </Card>
        </div>

      </div>

    </div>
  );
}
