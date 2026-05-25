"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FolderPlus, Plus, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  icon: string | null;
  _count?: { links: number };
}

interface CollectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link: {
    id: string;
    title: string;
    url: string;
    description?: string | null;
    icon?: string | null;
  };
  onSuccess?: () => void;
}

export function CollectDialog({
  open,
  onOpenChange,
  link,
  onSuccess,
}: CollectDialogProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchCategories();
      setSelectedId(null);
      setShowNewCategory(false);
      setNewCategoryName("");
    }
  }, [open, fetchCategories]);

  async function handleCreateCategory() {
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch("/api/user/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setCategories((prev) => [...prev, data.data]);
        setSelectedId(data.data.id);
        setShowNewCategory(false);
        setNewCategoryName("");
        toast.success("分类已创建");
      }
    } catch {
      toast.error("创建分类失败");
    }
  }

  async function handleCollect() {
    if (!selectedId) return;
    setCollecting(true);
    try {
      const res = await fetch("/api/user/links/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkId: link.id, categoryId: selectedId }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.duplicated) {
          toast.info("该链接已在你的导航中");
        } else {
          toast.success("已收藏到我的导航");
        }
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(data.error || "收藏失败");
      }
    } catch {
      toast.error("收藏失败");
    } finally {
      setCollecting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderPlus className="h-4 w-4 text-primary" />
            收藏到我的导航
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-medium truncate">{link.title}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {link.url}
            </p>
          </div>

          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            选择分类
          </p>

          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedId(cat.id)}
                  className={
                    "w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors " +
                    (selectedId === cat.id
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "hover:bg-accent border border-transparent")
                  }
                >
                  <span className="flex-1 text-left font-medium">{cat.name}</span>
                  {selectedId === cat.id && <Check className="h-4 w-4" />}
                </button>
              ))}

              {!showNewCategory && (
                <button
                  onClick={() => setShowNewCategory(true)}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  新建分类
                </button>
              )}

              {showNewCategory && (
                <div className="flex gap-2 p-2">
                  <Input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="分类名称"
                    className="h-8 text-sm"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateCategory();
                    }}
                  />
                  <Button size="sm" onClick={handleCreateCategory} className="shrink-0">
                    创建
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button
            size="sm"
            onClick={handleCollect}
            disabled={!selectedId || collecting}
          >
            {collecting && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            收藏
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
