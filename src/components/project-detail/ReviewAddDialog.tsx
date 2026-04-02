import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateExpertReview } from "@/hooks/use-projects";
import { toast } from "@/hooks/use-toast";

const REVIEW_TYPES = ["立项评审", "中期检查", "结题验收", "专项评审"];
const CONCLUSIONS = ["通过", "不通过", "待评审"];

interface Props {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ReviewAddDialog({ projectId, open, onOpenChange }: Props) {
  const [expertName, setExpertName] = useState("");
  const [reviewType, setReviewType] = useState("立项评审");
  const [conclusion, setConclusion] = useState("待评审");
  const [opinion, setOpinion] = useState("");
  const createReview = useCreateExpertReview();

  const handleSubmit = () => {
    if (!expertName.trim()) {
      toast({ title: "请填写专家姓名", variant: "destructive" });
      return;
    }
    createReview.mutate(
      {
        project_id: projectId,
        expert_name: expertName.trim(),
        review_type: reviewType,
        conclusion,
        opinion: opinion.trim() || null,
      },
      {
        onSuccess: () => {
          toast({ title: "评审意见已添加" });
          onOpenChange(false);
          setExpertName("");
          setOpinion("");
          setConclusion("待评审");
          setReviewType("立项评审");
        },
        onError: (err: any) => {
          toast({ title: "添加失败", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>添加评审意见</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>专家姓名 *</Label>
            <Input value={expertName} onChange={(e) => setExpertName(e.target.value)} placeholder="请输入专家姓名" />
          </div>
          <div className="space-y-2">
            <Label>评审类型</Label>
            <Select value={reviewType} onValueChange={setReviewType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {REVIEW_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>评审结论</Label>
            <Select value={conclusion} onValueChange={setConclusion}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CONCLUSIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>评审意见</Label>
            <Textarea value={opinion} onChange={(e) => setOpinion(e.target.value)} placeholder="请输入评审意见（选填）" rows={4} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSubmit} disabled={createReview.isPending}>
            {createReview.isPending ? "提交中..." : "提交"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
