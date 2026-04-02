import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Plus, Search, Filter, CalendarIcon, Building2 } from "lucide-react";
import { useProjects, useCreateProject } from "@/hooks/use-projects";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  "草稿": "bg-muted text-muted-foreground",
  "评审中": "bg-warning/15 text-warning border-warning/30",
  "进行中": "bg-info/15 text-info border-info/30",
  "待结题": "bg-accent/15 text-accent border-accent/30",
  "待验收": "bg-accent/15 text-accent border-accent/30",
  "已完成": "bg-success/15 text-success border-success/30",
  "已驳回": "bg-destructive/15 text-destructive border-destructive/30",
};

const PROJECT_TYPES = ["科技研发", "技术改造", "管理创新", "其他"];
const PROJECT_SOURCES = ["国家", "国资委", "集团", "企业"];

const initialForm = {
  name: "",
  project_code: "",
  leader: "",
  project_type: "科技研发",
  project_source: "",
  budget_total: "",
  budget_direct: "",
  budget_indirect: "",
  budget_direct_no_equipment: "",
  description: "",
  objectives: "",
  expected_results: "",
  contract_no: "",
  contract_partner: "",
  contract_amount: "",
};

const ProjectList = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const { data: projects, isLoading } = useProjects({
    status: statusFilter,
    source: sourceFilter,
    search: search || undefined,
  });

  const createProject = useCreateProject();

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.name.trim() || !form.project_code.trim() || !form.leader.trim()) {
      toast({ title: "请填写必填字段", description: "项目名称、编号和负责人为必填项", variant: "destructive" });
      return;
    }
    createProject.mutate(
      {
        name: form.name.trim(),
        project_code: form.project_code.trim(),
        leader: form.leader.trim(),
        project_type: form.project_type,
        project_source: form.project_source || null,
        budget_total: form.budget_total ? Number(form.budget_total) : 0,
        budget_direct: form.budget_direct ? Number(form.budget_direct) : 0,
        budget_indirect: form.budget_indirect ? Number(form.budget_indirect) : 0,
        budget_direct_no_equipment: form.budget_direct_no_equipment ? Number(form.budget_direct_no_equipment) : 0,
        description: form.description.trim() || null,
        objectives: form.objectives.trim() || null,
        expected_results: form.expected_results.trim() || null,
        start_date: startDate ? format(startDate, "yyyy-MM-dd") : null,
        end_date: endDate ? format(endDate, "yyyy-MM-dd") : null,
        contract_no: form.contract_no.trim() || null,
        contract_partner: form.contract_partner.trim() || null,
        contract_amount: form.contract_amount ? Number(form.contract_amount) : 0,
      } as any,
      {
        onSuccess: () => {
          toast({ title: "项目创建成功" });
          setOpen(false);
          setForm(initialForm);
          setStartDate(undefined);
          setEndDate(undefined);
        },
        onError: (err: any) => {
          toast({ title: "创建失败", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">项目列表</h1>
          <p className="text-sm text-muted-foreground mt-1">管理所有科技项目的立项、执行与验收</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />新建项目
        </Button>
      </div>

      {/* Search / Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="搜索项目名称、编号或负责人..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="评审中">评审中</SelectItem>
                <SelectItem value="进行中">进行中</SelectItem>
                <SelectItem value="待结题">待结题</SelectItem>
                <SelectItem value="已完成">已完成</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[140px]">
                <Building2 className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="来源筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部来源</SelectItem>
                {PROJECT_SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">项目编号</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">项目名称</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">来源</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">类型</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">负责人</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">预算</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">起止时间</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">阶段</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {projects?.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => navigate(`/project/${p.id}`)}>
                      <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{p.project_code}</td>
                      <td className="px-5 py-3.5 font-medium text-foreground max-w-[280px] truncate">{p.name}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{p.project_source || "—"}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{p.project_type}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{p.leader}</td>
                      <td className="px-5 py-3.5 text-foreground">{p.budget_total}万</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                        {p.start_date} ~ {p.end_date}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">{p.current_node}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="outline" className={statusStyles[p.status] || ""}>{p.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {projects?.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">暂无匹配的项目</div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Project Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建项目</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>项目编号 <span className="text-destructive">*</span></Label>
                <Input placeholder="如 KJ-2026-001" value={form.project_code} onChange={(e) => handleChange("project_code", e.target.value)} maxLength={50} />
              </div>
              <div className="space-y-2">
                <Label>项目类型</Label>
                <Select value={form.project_type} onValueChange={(v) => handleChange("project_type", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>项目来源</Label>
                <Select value={form.project_source} onValueChange={(v) => handleChange("project_source", v)}>
                  <SelectTrigger><SelectValue placeholder="选择项目来源" /></SelectTrigger>
                  <SelectContent>
                    {PROJECT_SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>负责人 <span className="text-destructive">*</span></Label>
                <Input placeholder="项目负责人姓名" value={form.leader} onChange={(e) => handleChange("leader", e.target.value)} maxLength={50} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>项目名称 <span className="text-destructive">*</span></Label>
              <Input placeholder="请输入项目名称" value={form.name} onChange={(e) => handleChange("name", e.target.value)} maxLength={200} />
            </div>
            {/* 经费预算 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>预算总额（万元）</Label>
                <Input type="number" placeholder="0" min={0} value={form.budget_total} onChange={(e) => handleChange("budget_total", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>直接经费（万元）</Label>
                <Input type="number" placeholder="0" min={0} value={form.budget_direct} onChange={(e) => handleChange("budget_direct", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>间接经费（万元）</Label>
                <Input type="number" placeholder="0" min={0} value={form.budget_indirect} onChange={(e) => handleChange("budget_indirect", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>去除设备费的直接经费（万元）</Label>
                <Input type="number" placeholder="0" min={0} value={form.budget_direct_no_equipment} onChange={(e) => handleChange("budget_direct_no_equipment", e.target.value)} />
              </div>
            </div>
            {/* 合同信息 */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>合同编号</Label>
                <Input placeholder="合同编号" value={form.contract_no} onChange={(e) => handleChange("contract_no", e.target.value)} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>协作单位</Label>
                <Input placeholder="协作单位名称" value={form.contract_partner} onChange={(e) => handleChange("contract_partner", e.target.value)} maxLength={200} />
              </div>
              <div className="space-y-2">
                <Label>合同金额（万元）</Label>
                <Input type="number" placeholder="0" min={0} value={form.contract_amount} onChange={(e) => handleChange("contract_amount", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始日期</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "yyyy-MM-dd") : "选择日期"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>结束日期</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "yyyy-MM-dd") : "选择日期"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-2">
              <Label>项目描述</Label>
              <Textarea placeholder="简要描述项目背景和内容" value={form.description} onChange={(e) => handleChange("description", e.target.value)} maxLength={1000} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>研究目标</Label>
              <Textarea placeholder="项目预期达到的目标" value={form.objectives} onChange={(e) => handleChange("objectives", e.target.value)} maxLength={1000} rows={2} />
            </div>
            <div className="space-y-2">
              <Label>预期成果</Label>
              <Textarea placeholder="预期产出的成果形式" value={form.expected_results} onChange={(e) => handleChange("expected_results", e.target.value)} maxLength={1000} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={handleSubmit} disabled={createProject.isPending}>
              {createProject.isPending ? "创建中..." : "创建项目"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectList;
