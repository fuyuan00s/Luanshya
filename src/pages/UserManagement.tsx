import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Shield, UserPlus, Trash2 } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

const ROLE_LABELS: Record<AppRole, string> = {
  admin: "管理员",
  project_leader: "项目负责人",
  expert: "评审专家",
  user: "普通用户",
};

const ROLE_COLORS: Record<AppRole, string> = {
  admin: "bg-destructive/10 text-destructive border-destructive/20",
  project_leader: "bg-primary/10 text-primary border-primary/20",
  expert: "bg-accent/80 text-accent-foreground",
  user: "bg-muted text-muted-foreground",
};

export default function UserManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<Record<string, AppRole>>({});

  const { data: profiles, isLoading: loadingProfiles } = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: roles, isLoading: loadingRoles } = useQuery({
    queryKey: ["user_roles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("*");
      if (error) throw error;
      return data;
    },
  });

  const addRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_roles"] });
      toast({ title: "角色已添加" });
    },
    onError: (err: any) => {
      toast({ title: "操作失败", description: err.message, variant: "destructive" });
    },
  });

  const removeRole = useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase.from("user_roles").delete().eq("id", roleId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_roles"] });
      toast({ title: "角色已移除" });
    },
    onError: (err: any) => {
      toast({ title: "操作失败", description: err.message, variant: "destructive" });
    },
  });

  const getUserRoles = (userId: string) =>
    roles?.filter((r) => r.user_id === userId) ?? [];

  const isLoading = loadingProfiles || loadingRoles;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-foreground">用户管理</h1>
          <p className="text-sm text-muted-foreground">管理用户角色与权限</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="border rounded-lg bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>用户</TableHead>
                <TableHead>当前角色</TableHead>
                <TableHead>分配角色</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles?.map((profile) => {
                const userRoles = getUserRoles(profile.user_id);
                return (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{profile.display_name || "未设置"}</p>
                        <p className="text-xs text-muted-foreground">{profile.user_id.slice(0, 8)}...</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {userRoles.length === 0 && (
                          <span className="text-sm text-muted-foreground">无角色</span>
                        )}
                        {userRoles.map((r) => (
                          <div key={r.id} className="flex items-center gap-1">
                            <Badge variant="outline" className={ROLE_COLORS[r.role]}>
                              {ROLE_LABELS[r.role]}
                            </Badge>
                            {profile.user_id !== user?.id && (
                              <button
                                onClick={() => removeRole.mutate(r.id)}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Select
                          value={selectedRole[profile.user_id] || ""}
                          onValueChange={(v) =>
                            setSelectedRole((prev) => ({ ...prev, [profile.user_id]: v as AppRole }))
                          }
                        >
                          <SelectTrigger className="w-32 h-8 text-xs">
                            <SelectValue placeholder="选择角色" />
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(ROLE_LABELS) as AppRole[])
                              .filter((role) => !userRoles.some((r) => r.role === role))
                              .map((role) => (
                                <SelectItem key={role} value={role}>
                                  {ROLE_LABELS[role]}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8"
                          disabled={!selectedRole[profile.user_id]}
                          onClick={() => {
                            addRole.mutate({
                              userId: profile.user_id,
                              role: selectedRole[profile.user_id],
                            });
                            setSelectedRole((prev) => {
                              const copy = { ...prev };
                              delete copy[profile.user_id];
                              return copy;
                            });
                          }}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
