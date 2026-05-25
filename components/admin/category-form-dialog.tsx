"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CategoryFormValues {
  name: string;
  icon: string;
  sort: number;
}

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: { id: string; name: string; icon: string | null; sort: number } | null;
  onSuccess: () => void;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSuccess,
}: CategoryFormDialogProps) {
  const isEdit = !!category;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CategoryFormValues>({
    name: "",
    icon: "",
    sort: 0,
  });

  useEffect(() => {
    if (open) {
      if (category) {
        setForm({
          name: category.name,
          icon: category.icon ?? "",
          sort: category.sort,
        });
      } else {
        setForm({ name: "", icon: "", sort: 0 });
      }
    }
  }, [open, category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("请输入分类名称");
      return;
    }

    setLoading(true);
    try {
      const body = {
        name: form.name.trim(),
        icon: form.icon.trim() || null,
        sort: form.sort,
      };

      const url = isEdit
        ? `/api/admin/categories/${category!.id}`
        : "/api/admin/categories";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "操作失败");
      }

      toast.success(isEdit ? "分类已更新" : "分类已创建");
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑分类" : "新增分类"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="category-name">分类名称</Label>
            <Input
              id="category-name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="请输入分类名称"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category-icon">图标名称</Label>
            <Input
              id="category-icon"
              value={form.icon}
              onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
              placeholder="如 Bot、Code、Zap"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category-sort">排序</Label>
            <Input
              id="category-sort"
              type="number"
              value={form.sort}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sort: parseInt(e.target.value, 10) || 0 }))
              }
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              取消
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "提交中..." : isEdit ? "保存" : "创建"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
