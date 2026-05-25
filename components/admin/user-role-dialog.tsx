"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const roleLabel: Record<string, string> = {
  ADMIN: "管理员",
  USER: "普通用户",
};

interface UserRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: { id: string; name: string; email: string; role: string } | null;
  onSuccess: () => void;
}

export function UserRoleDialog({
  open,
  onOpenChange,
  user,
  onSuccess,
}: UserRoleDialogProps) {
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const currentUser = user;
  const currentRoleLabel = roleLabel[currentUser.role] ?? currentUser.role;
  const newRole = currentUser.role === "ADMIN" ? "USER" : "ADMIN";
  const newRoleLabel = roleLabel[newRole] ?? newRole;

  async function handleConfirm() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${currentUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "切换角色失败");
      }

      toast.success("角色已切换");
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "切换角色失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>切换用户角色</DialogTitle>
          <DialogDescription>
            用户：{user.name}（{user.email}）
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          确定要将 {user.name} 的角色从「{currentRoleLabel}
         」切换为「{newRoleLabel}」吗？
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            取消
          </DialogClose>
          <Button onClick={handleConfirm} disabled={loading}>
            {loading ? "切换中..." : "确认切换"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
