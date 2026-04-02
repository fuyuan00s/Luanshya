import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Upload, File } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCreateMaterial } from "@/hooks/use-projects";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";

const FILE_TYPES = ["申请书", "任务书", "中期报告", "结题报告", "验收报告", "预算表", "合同", "其他"];
const STAGES = ["立项", "执行", "中期", "结题", "验收", "归档"];

interface Props {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MaterialUploadDialog({ projectId, open, onOpenChange }: Props) {
  const { user } = useAuth();
  const createMaterial = useCreateMaterial();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState("申请书");
  const [stage, setStage] = useState("立项");
  const [version, setVersion] = useState("V1.0");
  const [remarks, setRemarks] = useState("");
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setFile(null);
    setFileType("申请书");
    setStage("立项");
    setVersion("V1.0");
    setRemarks("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!file) {
      toast({ title: "请选择文件", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      // Upload file to storage
      const filePath = `${projectId}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("project-materials")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get file URL
      const { data: urlData } = supabase.storage
        .from("project-materials")
        .getPublicUrl(filePath);

      // Create material record
      await createMaterial.mutateAsync({
        project_id: projectId,
        name: file.name,
        file_type: fileType,
        stage,
        version,
        uploader: user?.email || "未知",
        file_url: urlData.publicUrl,
        file_size: file.size,
        remarks: remarks.trim() || null,
      } as any);

      toast({ title: "材料上传成功" });
      resetForm();
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: "上传失败", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>上传项目材料</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="space-y-2">
            <Label>选择文件 <span className="text-destructive">*</span></Label>
            <div
              className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {file ? (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <File className="w-5 h-5 text-primary" />
                  <span className="text-foreground font-medium">{file.name}</span>
                  <span className="text-muted-foreground">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto" />
                  <p className="text-sm text-muted-foreground">点击选择文件或拖拽到此处</p>
                  <p className="text-xs text-muted-foreground">支持 PDF、Word、Excel 等格式，最大 20MB</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.jpg,.png"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>文件类型</Label>
              <Select value={fileType} onValueChange={setFileType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FILE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>所属阶段</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>版本号</Label>
            <Input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="如 V1.0" maxLength={20} />
          </div>
          <div className="space-y-2">
            <Label>备注</Label>
            <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="可选备注信息" maxLength={200} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSubmit} disabled={uploading || !file}>
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? "上传中..." : "上传材料"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
