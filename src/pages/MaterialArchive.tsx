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
  Search, FolderArchive, Download, FileText, Folder, ChevronRight, Package, Eye, Filter,
} from "lucide-react";
import { useProjects, useMaterials } from "@/hooks/use-projects";

const MaterialArchive = () => {
  const [search, setSearch] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: allProjects, isLoading: loadingProjects } = useProjects();
  const { data: materials, isLoading: loadingMaterials } = useMaterials({
    projectId: selectedProjectId || undefined,
    stage: categoryFilter,
  });

  // Archived projects = completed ones
  const archivedProjects = allProjects?.filter(p => p.status === "已完成") || [];

  const filteredProjects = archivedProjects.filter(
    (p) => p.name.includes(search) || p.project_code.includes(search) || p.leader.includes(search)
  );

  // Get material counts per stage for a project
  const getMaterialCountByStage = (projectId: string, stage: string) => {
    return materials?.filter(m => m.project_id === projectId && m.stage === stage).length || 0;
  };

  const totalFiles = materials?.length || 0;

  const selectedProject = archivedProjects.find(p => p.id === selectedProjectId);
  const filteredFiles = materials?.filter(m => {
    if (selectedProjectId && m.project_id !== selectedProjectId) return false;
    return true;
  }) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">材料归档</h1>
          <p className="text-sm text-muted-foreground mt-1">已完成项目的全套材料归档、查阅与导出</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: "已归档项目", value: archivedProjects.length, icon: FolderArchive, color: "text-info" },
          { label: "归档文件总数", value: totalFiles, icon: FileText, color: "text-success" },
          { label: "立项材料", value: materials?.filter(m => m.stage === "立项").length || 0, icon: Folder, color: "text-warning" },
          { label: "结题材料", value: materials?.filter(m => m.stage === "结题").length || 0, icon: Package, color: "text-accent" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {loadingProjects || loadingMaterials ? <Skeleton className="h-8 w-10" /> : <p className="text-2xl font-bold text-foreground">{stat.value}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedProjectId ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <button onClick={() => setSelectedProjectId(null)} className="hover:text-foreground transition-colors">项目列表</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">{selectedProject?.name}</span>
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-3">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[160px]">
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="材料分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分类</SelectItem>
                    <SelectItem value="立项">立项材料</SelectItem>
                    <SelectItem value="过程">过程材料</SelectItem>
                    <SelectItem value="资金">资金材料</SelectItem>
                    <SelectItem value="结题">结题材料</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="ml-auto"><Download className="w-4 h-4 mr-2" />打包导出</Button>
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
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">文件名称</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">分类</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">版本</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">上传日期</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">上传人</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFiles.map((f) => (
                        <tr key={f.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-foreground flex items-center gap-2">
                            <FileText className="w-4 h-4 text-muted-foreground shrink-0" />{f.name}
                          </td>
                          <td className="px-5 py-3.5"><Badge variant="outline">{f.stage}</Badge></td>
                          <td className="px-5 py-3.5 text-muted-foreground">{f.version}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{f.uploader}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="sm"><Download className="w-4 h-4" /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredFiles.length === 0 && (
                    <div className="py-12 text-center text-muted-foreground">暂无材料</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <Card>
            <CardContent className="p-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="搜索项目名称、编号或负责人..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
            </CardContent>
          </Card>

          {loadingProjects ? (
            <div className="space-y-4">{[1,2].map(i => <Skeleton key={i} className="h-40 w-full" />)}</div>
          ) : (
            <div className="grid gap-4">
              {filteredProjects.map((p) => (
                <Card key={p.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedProjectId(p.id)}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono text-xs text-muted-foreground">{p.project_code}</span>
                          <Badge variant="outline" className="bg-success/15 text-success border-success/30">已归档</Badge>
                        </div>
                        <h3 className="font-semibold text-foreground">{p.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">负责人: {p.leader} · 完成日期: {p.end_date}</p>
                      </div>
                      <div className="flex gap-2 shrink-0 ml-4">
                        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); }}>
                          <Download className="w-4 h-4 mr-1" />导出
                        </Button>
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setSelectedProjectId(p.id); }}>
                          <Eye className="w-4 h-4 mr-1" />查看
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredProjects.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">暂无已归档的项目</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MaterialArchive;
