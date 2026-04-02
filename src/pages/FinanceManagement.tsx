import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, Wallet, TrendingUp, AlertTriangle, Plus, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import { useProjects, useFinanceRecords } from "@/hooks/use-projects";

const typeStyles: Record<string, string> = {
  "到账": "bg-success/15 text-success border-success/30",
  "支出": "bg-info/15 text-info border-info/30",
};

const FinanceManagement = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: projects, isLoading: loadingProjects } = useProjects();
  const { data: records, isLoading: loadingRecords } = useFinanceRecords({
    recordType: typeFilter,
    search: search || undefined,
  });

  // Compute overview from real data
  const totalBudget = projects?.reduce((s, p) => s + Number(p.budget_total), 0) || 0;
  const totalSpent = projects?.reduce((s, p) => s + Number(p.budget_used), 0) || 0;
  const totalReceived = records?.filter(r => r.record_type === "到账").reduce((s, r) => s + Number(r.amount), 0) || 0;
  const totalExpense = records?.filter(r => r.record_type === "支出").reduce((s, r) => s + Number(r.amount), 0) || 0;
  const usagePercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  // Map project IDs to codes/names
  const projectMap = new Map(projects?.map(p => [p.id, p]) || []);

  // Budget execution per project (only those with budget)
  const budgetProjects = projects?.filter(p => p.budget_total > 0 && ["进行中", "评审中"].includes(p.status)) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">资金管理</h1>
          <p className="text-sm text-muted-foreground mt-1">经费到账、支出登记与预算执行统计</p>
        </div>
        <Button><Plus className="w-4 h-4 mr-2" />登记资金</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "预算总额", value: `${totalBudget}万`, icon: Wallet, color: "text-info" },
          { label: "已到账", value: `${totalReceived}万`, icon: ArrowDownRight, color: "text-success" },
          { label: "已支出", value: `${totalExpense}万`, icon: ArrowUpRight, color: "text-warning" },
          { label: "预算执行率", value: `${usagePercent}%`, icon: AlertTriangle, color: "text-destructive" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {loadingProjects ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-foreground">{stat.value}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-info" />
            <h3 className="text-sm font-semibold text-foreground">整体预算执行率</h3>
            <span className="text-sm text-muted-foreground ml-auto">{totalSpent}万 / {totalBudget}万 ({usagePercent}%)</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div className={`h-full rounded-full transition-all ${usagePercent > 90 ? "bg-destructive" : usagePercent > 70 ? "bg-warning" : "bg-info"}`} style={{ width: `${usagePercent}%` }} />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="records" className="space-y-4">
        <TabsList>
          <TabsTrigger value="records">资金流水</TabsTrigger>
          <TabsTrigger value="budget">预算执行</TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="搜索费用类别或描述..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="类型筛选" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="到账">到账</SelectItem>
                    <SelectItem value="支出">支出</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {loadingRecords ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">项目编号</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">项目名称</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">类型</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">费用类别</th>
                        <th className="text-right px-5 py-3 font-medium text-muted-foreground">金额(万元)</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">日期</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">经办人</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records?.map((r) => {
                        const proj = projectMap.get(r.project_id);
                        return (
                          <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                            <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{proj?.project_code || "-"}</td>
                            <td className="px-5 py-3.5 text-foreground max-w-[220px] truncate">{proj?.name || "-"}</td>
                            <td className="px-5 py-3.5"><Badge variant="outline" className={typeStyles[r.record_type] || ""}>{r.record_type}</Badge></td>
                            <td className="px-5 py-3.5 text-muted-foreground">{r.category}</td>
                            <td className="px-5 py-3.5 text-right font-medium">
                              <span className={r.record_type === "到账" ? "text-success" : "text-foreground"}>
                                {r.record_type === "到账" ? "+" : "-"}{r.amount}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-muted-foreground">{r.record_date}</td>
                            <td className="px-5 py-3.5 text-muted-foreground">{r.operator || "-"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {records?.length === 0 && (
                    <div className="py-12 text-center text-muted-foreground">暂无资金记录</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          {loadingProjects ? (
            [1,2].map(i => <Skeleton key={i} className="h-40 w-full" />)
          ) : (
            budgetProjects.map((bp) => {
              const pct = bp.budget_total > 0 ? Math.round((Number(bp.budget_used) / Number(bp.budget_total)) * 100) : 0;
              return (
                <Card key={bp.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">{bp.project_code}</p>
                        <CardTitle className="text-base mt-1">{bp.name}</CardTitle>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">执行率</p>
                        <p className={`text-lg font-bold ${pct > 90 ? "text-destructive" : pct > 70 ? "text-warning" : "text-info"}`}>{pct}%</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full ${pct > 90 ? "bg-destructive" : pct > 70 ? "bg-warning" : "bg-info"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{bp.budget_used}万 / {bp.budget_total}万</p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinanceManagement;
