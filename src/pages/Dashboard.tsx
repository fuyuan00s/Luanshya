import {
  FolderPlus,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  FileText,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjects } from "@/hooks/use-projects";
import heroBanner from "@/assets/hero-banner.jpg";

const statusMap: Record<string, string> = {
  "评审中": "bg-warning/15 text-warning border-warning/30",
  "进行中": "bg-info/15 text-info border-info/30",
  "待结题": "bg-accent/15 text-accent border-accent/30",
  "待验收": "bg-accent/15 text-accent border-accent/30",
  "已完成": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
};

const Dashboard = () => {
  const { data: projects, isLoading } = useProjects();

  const inProgress = projects?.filter(p => ["进行中", "评审中"].includes(p.status)).length || 0;
  const pending = projects?.filter(p => ["评审中", "待验收", "待结题"].includes(p.status)).length || 0;
  const thisYear = projects?.filter(p => p.created_at?.startsWith("2026")).length || 0;
  const completed = projects?.filter(p => p.status === "已完成").length || 0;

  const stats = [
    { label: "在研项目", value: inProgress, icon: ClipboardList, color: "text-info" },
    { label: "待审批", value: pending, icon: Clock, color: "text-warning" },
    { label: "本年立项", value: thisYear, icon: FolderPlus, color: "text-success" },
    { label: "已结题", value: completed, icon: CheckCircle2, color: "text-muted-foreground" },
  ];

  const recentProjects = projects?.slice(0, 5) || [];

  const todoItems = projects
    ?.filter(p => ["待提交", "待审核", "审核中"].includes(p.node_status))
    .map(p => ({
      text: `${p.project_code} ${p.current_node}${p.node_status === "待提交" ? "待提交" : "待审核"}`,
      type: p.node_status === "待提交" ? "材料" : "审批",
      urgent: p.node_status === "待提交",
    }))
    .slice(0, 5) || [];

  const total = projects?.length || 1;
  const pctInProgress = Math.round(((projects?.filter(p => p.status === "进行中").length || 0) / total) * 100);
  const pctReview = Math.round(((projects?.filter(p => ["评审中", "待验收", "待结题"].includes(p.status)).length || 0) / total) * 100);
  const pctDone = Math.round((completed / total) * 100);
  const pctOther = 100 - pctInProgress - pctReview - pctDone;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <div className="relative rounded-lg overflow-hidden h-40">
        <img src={heroBanner} alt="中色卢安夏" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/70 flex items-center px-8">
          <div>
            <h1 className="text-2xl font-bold text-primary-foreground">科技项目管理平台</h1>
            <p className="text-primary-foreground/80 mt-1">中色卢安夏铜业有限公司 · 创新驱动发展</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {isLoading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-bold text-foreground">{stat.value}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">近期项目</CardTitle>
              <a href="/initiation" className="text-sm text-info flex items-center gap-1 hover:underline">
                查看全部 <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">项目编号</th>
                        <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">项目名称</th>
                        <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">负责人</th>
                        <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">阶段</th>
                        <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentProjects.map((p) => (
                        <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{p.project_code}</td>
                          <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                          <td className="px-5 py-3 text-muted-foreground">{p.leader}</td>
                          <td className="px-5 py-3 text-muted-foreground">{p.current_node}</td>
                          <td className="px-5 py-3">
                            <Badge variant="outline" className={statusMap[p.status] || ""}>{p.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Todo */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              待办事项
              <Badge className="ml-auto bg-destructive text-destructive-foreground">{todoItems.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              [1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)
            ) : todoItems.length > 0 ? (
              todoItems.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${item.urgent ? "bg-destructive" : "bg-warning"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-relaxed">{item.text}</p>
                    <Badge variant="outline" className="mt-1.5 text-xs">{item.type}</Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">暂无待办事项</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Bar */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-info" />
            <h3 className="text-sm font-semibold text-foreground">项目状态分布</h3>
          </div>
          <div className="flex gap-1 h-3 rounded-full overflow-hidden">
            <div className="bg-info" style={{ width: `${pctInProgress}%` }} />
            <div className="bg-warning" style={{ width: `${pctReview}%` }} />
            <div className="bg-success" style={{ width: `${pctDone}%` }} />
            <div className="bg-muted-foreground/30" style={{ width: `${pctOther}%` }} />
          </div>
          <div className="flex gap-6 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-info" />在研 {pctInProgress}%</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-warning" />评审中 {pctReview}%</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-success" />已完成 {pctDone}%</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-muted-foreground/30" />其他 {pctOther}%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
