import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Project = {
  id: string;
  project_code: string;
  name: string;
  leader: string;
  project_type: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  budget_total: number;
  budget_used: number;
  description: string | null;
  objectives: string | null;
  technical_route: string | null;
  expected_results: string | null;
  current_node: string;
  node_status: string;
  progress: number;
  expert_group: string | null;
  result_type: string | null;
  has_outsource: boolean;
  project_source: string | null;
  budget_direct: number;
  budget_indirect: number;
  budget_direct_no_equipment: number;
  contract_no: string | null;
  contract_partner: string | null;
  contract_amount: number;
  created_at: string;
  updated_at: string;
};

export type Material = {
  id: string;
  project_id: string;
  name: string;
  file_type: string;
  stage: string;
  version: string;
  uploader: string;
  status: string;
  file_url: string | null;
  file_size: number | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceRecord = {
  id: string;
  project_id: string;
  record_type: string;
  category: string;
  amount: number;
  description: string | null;
  record_date: string;
  operator: string | null;
  voucher_no: string | null;
  created_at: string;
};

export type ExpertReview = {
  id: string;
  project_id: string;
  expert_name: string;
  review_type: string;
  opinion: string | null;
  conclusion: string;
  review_date: string;
  created_at: string;
};

// Projects
export const useProjects = (filters?: { status?: string; source?: string; search?: string }) => {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: async () => {
      let query = supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (filters?.status && filters.status !== "all") {
        query = query.eq("status", filters.status);
      }
      if (filters?.source && filters.source !== "all") {
        query = query.eq("project_source", filters.source);
      }
      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,project_code.ilike.%${filters.search}%,leader.ilike.%${filters.search}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as Project[];
    },
  });
};

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (project: Partial<Project>) => {
      const { data, error } = await supabase.from("projects").insert(project as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
};

export const useUpdateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<Project>) => {
      const { data, error } = await supabase.from("projects").update(updates as any).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
};

export const useDeleteProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
};

// Materials
export const useMaterials = (filters?: { projectId?: string; stage?: string; fileType?: string; search?: string }) => {
  return useQuery({
    queryKey: ["materials", filters],
    queryFn: async () => {
      let query = supabase.from("project_materials").select("*").order("created_at", { ascending: false });
      if (filters?.projectId) query = query.eq("project_id", filters.projectId);
      if (filters?.stage && filters.stage !== "all") query = query.eq("stage", filters.stage);
      if (filters?.fileType && filters.fileType !== "all") query = query.eq("file_type", filters.fileType);
      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as Material[];
    },
  });
};

export const useCreateMaterial = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (material: Partial<Material>) => {
      const { data, error } = await supabase.from("project_materials").insert(material as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materials"] }),
  });
};

export const useDeleteMaterial = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, fileUrl }: { id: string; fileUrl: string | null }) => {
      // Delete file from storage if exists
      if (fileUrl) {
        const path = fileUrl.split("/project-materials/")[1];
        if (path) {
          await supabase.storage.from("project-materials").remove([decodeURIComponent(path)]);
        }
      }
      const { error } = await supabase.from("project_materials").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materials"] }),
  });
};

// Finance
export const useFinanceRecords = (filters?: { projectId?: string; recordType?: string; search?: string }) => {
  return useQuery({
    queryKey: ["finance", filters],
    queryFn: async () => {
      let query = supabase.from("finance_records").select("*").order("record_date", { ascending: false });
      if (filters?.projectId) query = query.eq("project_id", filters.projectId);
      if (filters?.recordType && filters.recordType !== "all") query = query.eq("record_type", filters.recordType);
      if (filters?.search) {
        query = query.or(`category.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as FinanceRecord[];
    },
  });
};

export const useCreateFinanceRecord = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: Partial<FinanceRecord>) => {
      const { data, error } = await supabase.from("finance_records").insert(record as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance"] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
};

// Expert Reviews
export const useExpertReviews = (projectId?: string) => {
  return useQuery({
    queryKey: ["reviews", projectId],
    queryFn: async () => {
      let query = supabase.from("expert_reviews").select("*").order("created_at", { ascending: false });
      if (projectId) query = query.eq("project_id", projectId);
      const { data, error } = await query;
      if (error) throw error;
      return data as ExpertReview[];
    },
  });
};

export const useCreateExpertReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (review: Partial<ExpertReview>) => {
      const { data, error } = await supabase.from("expert_reviews").insert(review as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
};

export const useUpdateExpertReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<ExpertReview>) => {
      const { data, error } = await supabase.from("expert_reviews").update(updates as any).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
};

export const useDeleteExpertReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expert_reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
};
