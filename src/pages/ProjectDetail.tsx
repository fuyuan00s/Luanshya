import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useProjects, useUpdateProject, useDeleteProject, useMaterials, useDeleteMaterial, useExpertReviews, useCreateExpertReview, useDeleteExpertReview, type ExpertReview } from "@/hooks/use-projects";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, Calendar, User, Wallet, FileText, FlaskConical,
  ClipboardList, CheckCircle2, Clock, Target, Building2, FileSignature, Pencil, Trash2, Upload, Download,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ProjectEditDialog from "@/components/project-detail/ProjectEditDialog";
import ProcessNodeUpdate from "@/components/project-detail/ProcessNodeUpdate";
import MaterialUploadDialog from "@/components/project-detail/MaterialUploadDialog";
import ReviewAddDialog from "@/components/project-detail/ReviewAddDialog";
import ReviewEditDialog from "@/components/project-detail/ReviewEditDialog";
import { useIsAdmin, useUserRole } from "@/hooks/use-user-role";

const statusStyles: Record<string, string> = {
  "草稿": "bg-muted text-muted-foreground",
  "评审中": "bg-warning/15 text-warning border-warning/30",
  "进行中": "bg-info/15 text-info border-info/30",
  "待结题": "bg-accent/15 text-accent border-accent/30",
  "待验收": "bg-accent/15 text-accent border-accent/30",
  "已完成": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
};

const PROCESS_NODES = [
  "项目创建", "立项评审", "任务书签订", "中期检查", "结题验收", "成果归档",
];

const materialStatusStyles: Record<string, string> = {
  "待审核": "bg-warning/15 text-warning border-warning/30",
  "已通过": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
};

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [nodeOpen, setNodeOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const { data: projects, isLoading: loadingProject } = useProjects();
  const project = projects?.find((p) => p.id === id);

  const { data: materials, isLoading: loadingMaterials } = useMaterials({ projectId: id });
  const { data: reviews, isLoading: loadingReviews } = useExpertReviews(id);
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const deleteMaterial = useDeleteMaterial();
  const isAdmin = useIsAdmin();
  const { data: roles } = useUserRole();
  const canAddReview = isAdmin || (roles?.includes("expert") ?? false);
  const [deletingMaterialId, setDeletingMaterialId] = useState<string | null>(null);
  const [editingReview, setEditingReview] = useState<ExpertReview | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const deleteReview = useDeleteExpertReview();

  const handleDownload = async (fileUrl: string | null, fileName: string) => {
    if (!fileUrl) {
      toast({ title: "下载失败", description: "文件地址不存在", variant: "destructive" });
      return;
    }
    const path = fileUrl.split("/project-materials/")[1];
    if (!path) return;
    const { data, error } = await supabase.storage.from("project-materials").createSignedUrl(decodeURIComponent(path), 300);
    if (error || !data?.signedUrl) {
      toast({ title: "下载失败", description: error?.message || "无法生成下载链接", variant: "destructive" });
      return;
    }
    const a = document.createElement("a");
    a.href = data.signedUrl;
    a.download = fileName;
    a.click();
  };

  if (loadingProject) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-muted-foreground">项目不存在或无权访问</p>
        <Button variant="outline" onClick={() => navigate("/initiation")}>
          <ArrowLeft className="w-4 h-4 mr-2" />返回列表
        </Button>
      </div>
    );
  }

  const currentNodeIndex = PROCESS_NODES.indexOf(project.current_node || "项目创建");
  const budgetPercent = project.budget_total > 0
    ? Math.round((project.budget_used / project.budget_total) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" className="mt-0.5 shrink-0" onClick={() => navigate("/initiation")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-foreground">{project.name}</h1>
              <Badge variant="outline" className={statusStyles[project.status] || ""}>{project.status}</Badge>
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="w-4 h-4 mr-2" />编辑项目
              </Button>
              {isAdmin && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4 mr-2" />删除项目
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>确认删除项目？</AlertDialogTitle>
                      <AlertDialogDescription>
                        此操作将永久删除项目「{project.name}」及其所有关联数据，无法恢复。请确认是否继续。
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => {
                          deleteProject.mutate(project.id, {
                            onSuccess: () => {
                              toast({ title: "项目已删除" });
                              navigate("/initiation");
                            },
                            onError: (err: any) => {
                              toast({ title: "删除失败", description: err.message, variant: "destructive" });
                            },
                          });
                        }}
                      >
                        {deleteProject.isPending ? "删除中..." : "确认删除"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1 font-mono">{project.project_code}</p>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <User className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">负责人</p>
              <p className="font-medium text-foreground truncate">{project.leader}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FlaskConical className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">项目类型</p>
              <p className="font-medium text-foreground truncate">{project.project_type || "—"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Building2 className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">项目来源</p>
              <p className="font-medium text-foreground truncate">{project.project_source || "—"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">起止时间</p>
              <p className="text-sm text-foreground truncate">{project.start_date || "—"} ~ {project.end_date || "—"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Wallet className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">预算执行</p>
              <p className="font-medium text-foreground">{project.budget_used}万 / {project.budget_total}万</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">预算使用进度</span>
            <span className="font-medium text-foreground">{budgetPercent}%</span>
          </div>
          <Progress value={budgetPercent} className="h-2" />
          <div className="grid grid-cols-3 gap-4 text-sm pt-1">
            <div>
              <span className="text-muted-foreground">直接经费：</span>
              <span className="text-foreground font-medium">{project.budget_direct ?? 0}万</span>
            </div>
            <div>
              <span className="text-muted-foreground">间接经费：</span>
              <span className="text-foreground font-medium">{project.budget_indirect ?? 0}万</span>
            </div>
            <div>
              <span className="text-muted-foreground">去设备直接经费：</span>
              <span className="text-foreground font-medium">{project.budget_direct_no_equipment ?? 0}万</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Process Nodes */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary" />流程进度
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setNodeOpen(true)}>
            <Pencil className="w-4 h-4 mr-2" />更新节点
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {PROCESS_NODES.map((node, i) => {
              const isDone = i < currentNodeIndex;
              const isCurrent = i === currentNodeIndex;
              return (
                <div key={node} className="flex items-center shrink-0">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ${
                    isDone
                      ? "bg-success/10 text-success"
                      : isCurrent
                        ? "bg-primary/10 text-primary font-medium ring-1 ring-primary/30"
                        : "bg-muted text-muted-foreground"
                  }`}>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : isCurrent ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-current opacity-40" />
                    )}
                    {node}
                  </div>
                  {i < PROCESS_NODES.length - 1 && (
                    <div className={`w-6 h-0.5 mx-1 ${isDone ? "bg-success/40" : "bg-border"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tabs: Details / Materials / Reviews */}
      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">项目详情</TabsTrigger>
          <TabsTrigger value="materials">材料列表 ({materials?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="reviews">评审记录 ({reviews?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-4">
          <Card>
            <CardContent className="p-5 space-y-5">
              {[
                { label: "项目描述", value: project.description, icon: FileText },
                { label: "研究目标", value: project.objectives, icon: Target },
                { label: "技术路线", value: project.technical_route, icon: FlaskConical },
                { label: "预期成果", value: project.expected_results, icon: CheckCircle2 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label}>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">{label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-6 whitespace-pre-wrap">{value || "暂无内容"}</p>
                  <Separator className="mt-4" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">是否外协：</span>
                  <span className="text-foreground">{project.has_outsource ? "是" : "否"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">专家组：</span>
                  <span className="text-foreground">{project.expert_group || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">成果形式：</span>
                  <span className="text-foreground">{project.result_type || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">当前节点状态：</span>
                  <span className="text-foreground">{project.node_status || "—"}</span>
                </div>
              </div>
              {/* 合同信息 */}
              <Separator className="mt-2" />
              <div className="flex items-center gap-2 mb-1">
                <FileSignature className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">合同信息</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm pl-6">
                <div>
                  <span className="text-muted-foreground">合同编号：</span>
                  <span className="text-foreground">{project.contract_no || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">协作单位：</span>
                  <span className="text-foreground">{project.contract_partner || "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">合同金额：</span>
                  <span className="text-foreground">{project.contract_amount ?? 0}万</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="materials" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">材料列表</CardTitle>
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="w-4 h-4 mr-2" />上传材料
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {loadingMaterials ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                </div>
              ) : materials && materials.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">文件名</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">类型</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">阶段</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">版本</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">上传人</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">状态</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">更新时间</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materials.map((m) => (
                        <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-5 py-3 font-medium text-foreground">{m.name}</td>
                          <td className="px-5 py-3 text-muted-foreground">{m.file_type}</td>
                          <td className="px-5 py-3 text-muted-foreground">{m.stage}</td>
                          <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{m.version}</td>
                          <td className="px-5 py-3 text-muted-foreground">{m.uploader}</td>
                          <td className="px-5 py-3">
                            <Badge variant="outline" className={materialStatusStyles[m.status] || ""}>{m.status}</Badge>
                          </td>
                          <td className="px-5 py-3 text-xs text-muted-foreground">{m.updated_at?.slice(0, 10)}</td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDownload(m.file_url, m.name)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              {isAdmin && (
                                <AlertDialog open={deletingMaterialId === m.id} onOpenChange={(open) => setDeletingMaterialId(open ? m.id : null)}>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>确认删除材料？</AlertDialogTitle>
                                      <AlertDialogDescription>将永久删除「{m.name}」及存储文件，无法恢复。</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>取消</AlertDialogCancel>
                                      <AlertDialogAction
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        onClick={() => {
                                          deleteMaterial.mutate({ id: m.id, fileUrl: m.file_url }, {
                                            onSuccess: () => { toast({ title: "材料已删除" }); setDeletingMaterialId(null); },
                                            onError: (err: any) => { toast({ title: "删除失败", description: err.message, variant: "destructive" }); },
                                          });
                                        }}
                                      >确认删除</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">暂无材料</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">评审记录</CardTitle>
              {canAddReview && (
                <Button size="sm" onClick={() => setReviewOpen(true)}>
                  <FileText className="w-4 h-4 mr-2" />添加评审
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {loadingReviews ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                </div>
              ) : reviews && reviews.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">评审类型</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">专家</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">结论</th>
                        <th className="text-left px-5 py-3 font-medium text-muted-foreground">意见</th>
                         <th className="text-left px-5 py-3 font-medium text-muted-foreground">日期</th>
                        {(canAddReview || isAdmin) && (
                          <th className="text-left px-5 py-3 font-medium text-muted-foreground">操作</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((r) => (
                        <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-5 py-3 text-foreground">{r.review_type}</td>
                          <td className="px-5 py-3 text-muted-foreground">{r.expert_name}</td>
                          <td className="px-5 py-3">
                            <Badge variant="outline" className={
                              r.conclusion === "通过" ? "bg-success/15 text-success border-success/30" :
                              r.conclusion === "不通过" ? "bg-destructive/15 text-destructive border-destructive/30" :
                              "bg-muted text-muted-foreground"
                            }>{r.conclusion}</Badge>
                          </td>
                          <td className="px-5 py-3 text-muted-foreground max-w-[300px] truncate">{r.opinion || "—"}</td>
                          <td className="px-5 py-3 text-xs text-muted-foreground">{r.review_date?.slice(0, 10)}</td>
                          {(canAddReview || isAdmin) && (
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-1">
                                {canAddReview && (
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingReview(r as ExpertReview)}>
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                )}
                                {isAdmin && (
                                  <AlertDialog open={deletingReviewId === r.id} onOpenChange={(open) => setDeletingReviewId(open ? r.id : null)}>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>确认删除评审记录？</AlertDialogTitle>
                                        <AlertDialogDescription>将永久删除该评审记录，无法恢复。</AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>取消</AlertDialogCancel>
                                        <AlertDialogAction
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                          onClick={() => {
                                            deleteReview.mutate(r.id, {
                                              onSuccess: () => { toast({ title: "评审记录已删除" }); setDeletingReviewId(null); },
                                              onError: (err: any) => { toast({ title: "删除失败", description: err.message, variant: "destructive" }); },
                                            });
                                          }}
                                        >确认删除</AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">暂无评审记录</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialogs */}
      <ProjectEditDialog
        project={project}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={(updates) => {
          updateProject.mutate(
            { id: project.id, ...updates } as any,
            {
              onSuccess: () => {
                toast({ title: "项目信息已更新" });
                setEditOpen(false);
              },
              onError: (err: any) => {
                toast({ title: "更新失败", description: err.message, variant: "destructive" });
              },
            }
          );
        }}
        isSaving={updateProject.isPending}
      />
      <ProcessNodeUpdate
        currentNode={project.current_node || "项目创建"}
        nodeStatus={project.node_status || "待提交"}
        projectStatus={project.status}
        open={nodeOpen}
        onOpenChange={setNodeOpen}
        onSave={(updates) => {
          updateProject.mutate(
            { id: project.id, ...updates } as any,
            {
              onSuccess: () => {
                toast({ title: "流程节点已更新" });
                setNodeOpen(false);
              },
              onError: (err: any) => {
                toast({ title: "更新失败", description: err.message, variant: "destructive" });
              },
            }
          );
        }}
        isSaving={updateProject.isPending}
      />
      <MaterialUploadDialog
        projectId={project.id}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
      />
      <ReviewAddDialog
        projectId={project.id}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
      />
      <ReviewEditDialog
        review={editingReview}
        open={!!editingReview}
        onOpenChange={(open) => { if (!open) setEditingReview(null); }}
      />
    </div>
  );
}
