import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, CheckCircle2, Upload, Users, ClipboardCheck, AlertCircle, Eye, Clock,
} from "lucide-react";
import { useProjects } from "@/hooks/use-projects";

const statusStyles: Record<string, string> = {
  "待验收": "bg-warning/15 text-warning border-warning/30",
  "待结题": "bg-warning/15 text-warning border-warning/30",
  "验收中": "bg-info/15 text-info border-info/30",
  "已通过": "bg-success/15 text-success border-success/30",
  "已完成": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
};

const CompletionAcceptance = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: allProjects, isLoading } = useProjects();

  // Filter for completion-stage projects
  const completionProjects = allProjects?.filter(p =>
    ["待结题", "待验收", "已完成", "已驳回"].includes(p.status) || p.current_node?.includes("验收") || p.current_node?.includes("结题")
  ) || [];

  const filtered = completionProjects.filter((p) => {
    const matchesSearch = p.name.includes(search) || p.project_code.includes(search) || p.leader.includes(search);
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pending = completionProjects.filter(p => ["待结题", "待验收"].includes(p.status)).length;
  const reviewing = completionProjects.filter(p => p.node_status === "审核中").length;
  const passed = completionProjects.filter(p => p.status === "已完成").length;
  const rejected = completionProjects.filter(p => p.status === "已驳回").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">结题验收</h1>
          <p className="text-sm text-muted-foreground mt-1">项目结题报告提交、专家组验收与材料归档</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "待验收项目", value: pending, icon: Clock, color: "text-warning" },
          { label: "验收进行中", value: reviewing, icon: Users, color: "text-info" },
          { label: "验收通过", value: passed, icon: CheckCircle2, color: "text-success" },
          { label: "验收驳回", value: rejected, icon: AlertCircle, color: "text-destructive" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {isLoading ? <Skeleton className="h-8 w-10" /> : <p className="text-2xl font-bold text-foreground">{stat.value}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="搜索项目名称、编号或负责人..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="验收状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="待结题">待验收</SelectItem>
                <SelectItem value="已完成">已通过</SelectItem>
                <SelectItem value="已驳回">已驳回</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-48 w-full" />)}</div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((p) => {
            const budgetPct = p.budget_total > 0 ? Math.round((p.budget_used / p.budget_total) * 100) : 0;
            return (
              <Card key={p.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-xs text-muted-foreground">{p.project_code}</span>
                        <Badge variant="outline" className={statusStyles[p.status] || ""}>{p.status}</Badge>
                      </div>
                      <h3 className="font-semibold text-foreground truncate">{p.name}</h3>
                    </div>
                    <div className="flex gap-2 shrink-0 ml-4">
                      <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-1" />查看详情</Button>
                      {["待结题", "待验收"].includes(p.status) && <Button size="sm"><ClipboardCheck className="w-4 h-4 mr-1" />开始验收</Button>}
                      {p.status === "已驳回" && <Button size="sm" variant="outline"><Upload className="w-4 h-4 mr-1" />重新提交</Button>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">负责人</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{p.leader}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">截止日期</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{p.end_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">验收专家组</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{p.expert_group || "未指派"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">成果形式</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{p.result_type || "待确定"}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>经费使用: {p.budget_used}万 / {p.budget_total}万</span>
                      <span>{budgetPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-info transition-all" style={{ width: `${budgetPct}%` }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">暂无匹配的项目</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompletionAcceptance;
