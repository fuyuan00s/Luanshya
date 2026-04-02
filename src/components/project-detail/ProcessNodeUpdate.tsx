import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const PROCESS_NODES = [
  "项目创建", "立项评审", "任务书签订", "中期检查", "结题验收", "成果归档",
];

const NODE_STATUSES = ["待提交", "审核中", "已通过", "已驳回", "已完成"];

const STATUS_OPTIONS = ["草稿", "评审中", "进行中", "待结题", "待验收", "已完成", "已驳回"];

interface Props {
  currentNode: string;
  nodeStatus: string;
  projectStatus: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updates: { current_node: string; node_status: string; status: string }) => void;
  isSaving: boolean;
}

export default function ProcessNodeUpdate({ currentNode, nodeStatus, projectStatus, open, onOpenChange, onSave, isSaving }: Props) {
  const [node, setNode] = useState(currentNode);
  const [status, setStatus] = useState(nodeStatus);
  const [projStatus, setProjStatus] = useState(projectStatus);

  const handleOpen = (isOpen: boolean) => {
    if (isOpen) {
      setNode(currentNode);
      setStatus(nodeStatus);
      setProjStatus(projectStatus);
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>更新流程节点</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="space-y-2">
            <Label>当前节点</Label>
            <Select value={node} onValueChange={setNode}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PROCESS_NODES.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>节点状态</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {NODE_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>项目状态</Label>
            <Select value={projStatus} onValueChange={setProjStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={() => onSave({ current_node: node, node_status: status, status: projStatus })} disabled={isSaving}>
            {isSaving ? "更新中..." : "确认更新"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
