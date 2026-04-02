import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import type { Project } from "@/hooks/use-projects";

const PROJECT_TYPES = ["科技研发", "技术改造", "管理创新", "其他"];
const PROJECT_SOURCES = ["国家", "国资委", "集团", "企业"];

interface Props {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updates: Partial<Project>) => void;
  isSaving: boolean;
}

export default function ProjectEditDialog({ project, open, onOpenChange, onSave, isSaving }: Props) {
  const [form, setForm] = useState({
    name: "",
    project_code: "",
    leader: "",
    project_type: "",
    project_source: "",
    budget_total: "",
    budget_direct: "",
    budget_indirect: "",
    budget_direct_no_equipment: "",
    description: "",
    objectives: "",
    technical_route: "",
    expected_results: "",
    result_type: "",
    expert_group: "",
    has_outsource: false,
    contract_no: "",
    contract_partner: "",
    contract_amount: "",
  });
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  useEffect(() => {
    if (open && project) {
      setForm({
        name: project.name || "",
        project_code: project.project_code || "",
        leader: project.leader || "",
        project_type: project.project_type || "科技研发",
        project_source: project.project_source || "",
        budget_total: String(project.budget_total || 0),
        budget_direct: String(project.budget_direct || 0),
        budget_indirect: String(project.budget_indirect || 0),
        budget_direct_no_equipment: String(project.budget_direct_no_equipment || 0),
        description: project.description || "",
        objectives: project.objectives || "",
        technical_route: project.technical_route || "",
        expected_results: project.expected_results || "",
        result_type: project.result_type || "",
        expert_group: project.expert_group || "",
        has_outsource: project.has_outsource || false,
        contract_no: project.contract_no || "",
        contract_partner: project.contract_partner || "",
        contract_amount: String(project.contract_amount || 0),
      });
      setStartDate(project.start_date ? parseISO(project.start_date) : undefined);
      setEndDate(project.end_date ? parseISO(project.end_date) : undefined);
    }
  }, [open, project]);

  const handleChange = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.name.trim() || !form.project_code.trim() || !form.leader.trim()) return;
    onSave({
      name: form.name.trim(),
      project_code: form.project_code.trim(),
      leader: form.leader.trim(),
      project_type: form.project_type,
      project_source: form.project_source || null,
      budget_total: Number(form.budget_total) || 0,
      budget_direct: Number(form.budget_direct) || 0,
      budget_indirect: Number(form.budget_indirect) || 0,
      budget_direct_no_equipment: Number(form.budget_direct_no_equipment) || 0,
      description: form.description.trim() || null,
      objectives: form.objectives.trim() || null,
      technical_route: form.technical_route.trim() || null,
      expected_results: form.expected_results.trim() || null,
      result_type: form.result_type.trim() || null,
      expert_group: form.expert_group.trim() || null,
      has_outsource: form.has_outsource,
      start_date: startDate ? format(startDate, "yyyy-MM-dd") : null,
      end_date: endDate ? format(endDate, "yyyy-MM-dd") : null,
      contract_no: form.contract_no.trim() || null,
      contract_partner: form.contract_partner.trim() || null,
      contract_amount: Number(form.contract_amount) || 0,
    } as any);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>编辑项目信息</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>项目编号 <span className="text-destructive">*</span></Label>
              <Input value={form.project_code} onChange={(e) => handleChange("project_code", e.target.value)} maxLength={50} />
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
              <Input value={form.leader} onChange={(e) => handleChange("leader", e.target.value)} maxLength={50} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>项目名称 <span className="text-destructive">*</span></Label>
            <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} maxLength={200} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>预算总额（万元）</Label>
              <Input type="number" min={0} value={form.budget_total} onChange={(e) => handleChange("budget_total", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>直接经费（万元）</Label>
              <Input type="number" min={0} value={form.budget_direct} onChange={(e) => handleChange("budget_direct", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>间接经费（万元）</Label>
              <Input type="number" min={0} value={form.budget_indirect} onChange={(e) => handleChange("budget_indirect", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>去除设备费的直接经费（万元）</Label>
              <Input type="number" min={0} value={form.budget_direct_no_equipment} onChange={(e) => handleChange("budget_direct_no_equipment", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>合同编号</Label>
              <Input value={form.contract_no} onChange={(e) => handleChange("contract_no", e.target.value)} maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label>协作单位</Label>
              <Input value={form.contract_partner} onChange={(e) => handleChange("contract_partner", e.target.value)} maxLength={200} />
            </div>
            <div className="space-y-2">
              <Label>合同金额（万元）</Label>
              <Input type="number" min={0} value={form.contract_amount} onChange={(e) => handleChange("contract_amount", e.target.value)} />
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>成果形式</Label>
              <Input value={form.result_type} onChange={(e) => handleChange("result_type", e.target.value)} maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label>专家组</Label>
              <Input value={form.expert_group} onChange={(e) => handleChange("expert_group", e.target.value)} maxLength={200} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>项目描述</Label>
            <Textarea value={form.description} onChange={(e) => handleChange("description", e.target.value)} maxLength={1000} rows={3} />
          </div>
          <div className="space-y-2">
            <Label>研究目标</Label>
            <Textarea value={form.objectives} onChange={(e) => handleChange("objectives", e.target.value)} maxLength={1000} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>技术路线</Label>
            <Textarea value={form.technical_route} onChange={(e) => handleChange("technical_route", e.target.value)} maxLength={1000} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>预期成果</Label>
            <Textarea value={form.expected_results} onChange={(e) => handleChange("expected_results", e.target.value)} maxLength={1000} rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSubmit} disabled={isSaving}>
            {isSaving ? "保存中..." : "保存修改"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
