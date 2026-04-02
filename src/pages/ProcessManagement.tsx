import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, Upload, FileText, Clock, CheckCircle2, ClipboardList, Eye,
} from "lucide-react";
import { useProjects, useMaterials } from "@/hooks/use-projects";

const nodeStatusStyles: Record<string, string> = {
  "待提交": "bg-warning/15 text-warning border-warning/30",
  "审核中": "bg-info/15 text-info border-info/30",
  "进行中": "bg-info/15 text-info border-info/30",
  "已提交": "bg-success/15 text-success border-success/30",
  "已通过": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
  "待审核": "bg-warning/15 text-warning border-warning/30",
  "已审核": "bg-success/15 text-success border-success/30",
};

const ProcessManagement = () => {
  const [search, setSearch] = useState("");
  const [materialSearch, setMaterialSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: allProjects, isLoading: loadingProjects } = useProjects();
  const { data: materials, isLoading: loadingMaterials } = useMaterials({
    fileType: typeFilter,
    search: materialSearch || undefined,
  });

  // Only show in-progress projects
  const processProjects = allProjects?.filter(p =>
    ["进行中", "评审中", "待结题", "待验收"].includes(p.status)
  ) || [];

  const filteredProjects = processProjects.filter(
    (p) => p.name.includes(search) || p.project_code.includes(search) || p.leader.includes(search)
  );

  const pendingSubmit = processProjects.filter(p => p.node_status === "待提交").length;
  const reviewing = processProjects.filter(p => p.node_status === "审核中").length;
  const completedNodes = allProjects?.filter(p => p.node_status === "已通过").length || 0;

  // Get material counts per project
  const getMaterialCount = (projectId: string) => {
    return materials?.filter(m => m.project_id === projectId).length || 0;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">过程管理</h1>
          <p className="text-sm text-muted-foreground mt-1">项目执行过程中的进度跟踪、材料上传与节点审核</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "在执行项目", value: processProjects.length, icon: ClipboardList, color: "text-info" },
          { label: "待提交材料", value: pendingSubmit, icon: Upload, color: "text-warning" },
          { label: "审核中节点", value: reviewing, icon: Clock, color: "text-accent" },
          { label: "已完成节点", value: completedNodes, icon: CheckCircle2, color: "text-success" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {loadingProjects ? <Skeleton className="h-8 w-10" /> : <p className="text-2xl font-bold text-foreground">{stat.value}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="projects" className="space-y-4">
        <TabsList>
          <TabsTrigger value="projects">项目进度</TabsTrigger>
          <TabsTrigger value="materials">过程材料</TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="搜索项目名称、编号或负责人..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
            </CardContent>
          </Card>

          {loadingProjects ? (
            <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full" />)}</div>
          ) : (
            <div className="grid gap-4">
              {filteredProjects.map((p) => (
                <Card key={p.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono text-xs text-muted-foreground">{p.project_code}</span>
                          <Badge variant="outline" className={nodeStatusStyles[p.node_status] || ""}>{p.node_status}</Badge>
                        </div>
                        <h3 className="font-semibold text-foreground truncate">{p.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">负责人: {p.leader} · 当前节点: {p.current_node}</p>
                      </div>
                      <div className="flex gap-2 shrink-0 ml-4">
                        <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-1" />查看</Button>
                        <Button size="sm"><Upload className="w-4 h-4 mr-1" />上传材料</Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>项目进度</span>
                        <span>{p.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-info transition-all" style={{ width: `${p.progress}%` }} />
                      </div>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><FileText className="w-3 h-3" />材料 {getMaterialCount(p.id)} 份</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />截止 {p.end_date}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredProjects.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">暂无在执行的项目</div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="materials" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="搜索材料名称..." value={materialSearch} onChange={(e) => setMaterialSearch(e.target.value)} className="pl-9" />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="材料类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="进展报告">进展报告</SelectItem>
                    <SelectItem value="实验数据">实验数据</SelectItem>
                    <SelectItem value="技术方案">技术方案</SelectItem>
                    <SelectItem value="技术文档">技术文档</SelectItem>
                    <SelectItem value="测试记录">测试记录</SelectItem>
                  </SelectContent>
                </Select>
                <Button><Upload className="w-4 h-4 mr-2" />上传材料</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {loadingMaterials ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">材料名称</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">类型</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">阶段</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">版本</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">上传人</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">上传日期</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materials?.map((m) => (
                        <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer">
                          <td className="px-5 py-3.5 font-medium text-foreground flex items-center gap-2">
                            <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                            {m.name}
                          </td>
                          <td className="px-5 py-3.5 text-muted-foreground">{m.file_type}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{m.stage}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{m.version}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{m.uploader}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{new Date(m.created_at).toLocaleDateString()}</td>
                          <td className="px-5 py-3.5">
                            <Badge variant="outline" className={nodeStatusStyles[m.status] || ""}>{m.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {materials?.length === 0 && (
                    <div className="py-12 text-center text-muted-foreground">暂无匹配的材料</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProcessManagement;
