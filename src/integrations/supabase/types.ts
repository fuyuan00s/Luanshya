export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      expert_reviews: {
        Row: {
          conclusion: string
          created_at: string
          expert_name: string
          id: string
          opinion: string | null
          project_id: string
          review_date: string | null
          review_type: string
        }
        Insert: {
          conclusion?: string
          created_at?: string
          expert_name: string
          id?: string
          opinion?: string | null
          project_id: string
          review_date?: string | null
          review_type?: string
        }
        Update: {
          conclusion?: string
          created_at?: string
          expert_name?: string
          id?: string
          opinion?: string | null
          project_id?: string
          review_date?: string | null
          review_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "expert_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_records: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          id: string
          operator: string | null
          project_id: string
          record_date: string
          record_type: string
          voucher_no: string | null
        }
        Insert: {
          amount: number
          category: string
          created_at?: string
          description?: string | null
          id?: string
          operator?: string | null
          project_id: string
          record_date?: string
          record_type: string
          voucher_no?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          operator?: string | null
          project_id?: string
          record_date?: string
          record_type?: string
          voucher_no?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_records_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_materials: {
        Row: {
          created_at: string
          file_size: number | null
          file_type: string
          file_url: string | null
          id: string
          name: string
          project_id: string
          remarks: string | null
          stage: string
          status: string | null
          updated_at: string
          uploader: string
          version: string | null
        }
        Insert: {
          created_at?: string
          file_size?: number | null
          file_type: string
          file_url?: string | null
          id?: string
          name: string
          project_id: string
          remarks?: string | null
          stage?: string
          status?: string | null
          updated_at?: string
          uploader: string
          version?: string | null
        }
        Update: {
          created_at?: string
          file_size?: number | null
          file_type?: string
          file_url?: string | null
          id?: string
          name?: string
          project_id?: string
          remarks?: string | null
          stage?: string
          status?: string | null
          updated_at?: string
          uploader?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_materials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget_direct: number | null
          budget_direct_no_equipment: number | null
          budget_indirect: number | null
          budget_total: number | null
          budget_used: number | null
          contract_amount: number | null
          contract_no: string | null
          contract_partner: string | null
          created_at: string
          current_node: string | null
          description: string | null
          end_date: string | null
          expected_results: string | null
          expert_group: string | null
          has_outsource: boolean | null
          id: string
          leader: string
          name: string
          node_status: string | null
          objectives: string | null
          progress: number | null
          project_code: string
          project_source: string | null
          project_type: string | null
          result_type: string | null
          start_date: string | null
          status: string
          technical_route: string | null
          updated_at: string
        }
        Insert: {
          budget_direct?: number | null
          budget_direct_no_equipment?: number | null
          budget_indirect?: number | null
          budget_total?: number | null
          budget_used?: number | null
          contract_amount?: number | null
          contract_no?: string | null
          contract_partner?: string | null
          created_at?: string
          current_node?: string | null
          description?: string | null
          end_date?: string | null
          expected_results?: string | null
          expert_group?: string | null
          has_outsource?: boolean | null
          id?: string
          leader: string
          name: string
          node_status?: string | null
          objectives?: string | null
          progress?: number | null
          project_code: string
          project_source?: string | null
          project_type?: string | null
          result_type?: string | null
          start_date?: string | null
          status?: string
          technical_route?: string | null
          updated_at?: string
        }
        Update: {
          budget_direct?: number | null
          budget_direct_no_equipment?: number | null
          budget_indirect?: number | null
          budget_total?: number | null
          budget_used?: number | null
          contract_amount?: number | null
          contract_no?: string | null
          contract_partner?: string | null
          created_at?: string
          current_node?: string | null
          description?: string | null
          end_date?: string | null
          expected_results?: string | null
          expert_group?: string | null
          has_outsource?: boolean | null
          id?: string
          leader?: string
          name?: string
          node_status?: string | null
          objectives?: string | null
          progress?: number | null
          project_code?: string
          project_source?: string | null
          project_type?: string | null
          result_type?: string | null
          start_date?: string | null
          status?: string
          technical_route?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "project_leader" | "expert" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "project_leader", "expert", "user"],
    },
  },
} as const
