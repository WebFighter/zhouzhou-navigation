"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette, Heart, Star, Sun,
  Moon, Cloud, Coffee, Globe, Rocket, Sparkles, Palette as Paint,
  Shield, Sword, Gamepad2, Laptop, Smartphone, Headphones,
  Camera, Film, Mic, BookOpenText, GraduationCap, Briefcase,
  type LucideIcon,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface UserCategory {
  id: string;
  name: string;
  icon: string | null;
  sort: number;
  isFixed: boolean;
}

interface UserCategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: UserCategory | null;
  onSuccess: () => void;
}

const ICON_OPTIONS: { name: string; icon: LucideIcon; label: string }[] = [
  { name: "Zap", icon: Zap, label: "闪电" },
  { name: "Flame", icon: Flame, label: "火焰" },
  { name: "Heart", icon: Heart, label: "爱心" },
  { name: "Star", icon: Star, label: "星星" },
  { name: "Sun", icon: Sun, label: "太阳" },
  { name: "Moon", icon: Moon, label: "月亮" },
  { name: "Cloud", icon: Cloud, label: "云" },
  { name: "Coffee", icon: Coffee, label: "咖啡" },
  { name: "Globe", icon: Globe, label: "地球" },
  { name: "Rocket", icon: Rocket, label: "火箭" },
  { name: "Sparkles", icon: Sparkles, label: "火花" },
  { name: "Search", icon: Search, label: "搜索" },
  { name: "Bot", icon: Bot, label: "机器人" },
  { name: "Code", icon: Code, label: "代码" },
  { name: "BookOpen", icon: BookOpen, label: "书本" },
  { name: "GraduationCap", icon: GraduationCap, label: "学士帽" },
  { name: "Briefcase", icon: Briefcase, label: "公文包" },
  { name: "Shield", icon: Shield, label: "盾牌" },
  { name: "Sword", icon: Sword, label: "剑" },
  { name: "Gamepad2", icon: Gamepad2, label: "游戏" },
  { name: "Laptop", icon: Laptop, label: "笔记本" },
  { name: "Smartphone", icon: Smartphone, label: "手机" },
  { name: "Headphones", icon: Headphones, label: "耳机" },
  { name: "Camera", icon: Camera, label: "相机" },
  { name: "Film", icon: Film, label: "电影" },
  { name: "Mic", icon: Mic, label: "麦克风" },
  { name: "Music", icon: Music, label: "音乐" },
  { name: "PenTool", icon: PenTool, label: "画笔" },
  { name: "Palette", icon: Palette, label: "调色板" },
  { name: "MessageSquare", icon: MessageSquare, label: "消息" },
  { name: "Image", icon: Image, label: "图片" },
  { name: "Video", icon: Video, label: "视频" },
];

export function UserCategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSuccess,
}: UserCategoryFormDialogProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEdit = !!category;

  useEffect(() => {
    if (open) {
      setName(category?.name ?? "");
      setIcon(category?.icon ?? "");
    }
  }, [open, category]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const url = isEdit
        ? `/api/user/categories/${category.id}`
        : "/api/user/categories";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), icon: icon || null }),
      });
      if (res.ok) {
        toast.success(isEdit ? "分类已更新" : "分类已创建");
        onOpenChange(false);
        onSuccess();
      } else {
        const data = await res.json();
        toast.error(data.error || "操作失败");
      }
    } catch {
      toast.error("操作失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑分类" : "新建分类"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">名称</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="分类名称"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">图标</label>
            <div className="grid grid-cols-8 gap-1.5 max-h-40 overflow-y-auto p-1">
              {ICON_OPTIONS.map(({ name: iconName, icon: IconComp, label }) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(icon === iconName ? "" : iconName)}
                  title={label}
                  className={
                    "flex h-9 w-9 items-center justify-center rounded-lg transition-all " +
                    (icon === iconName
                      ? "bg-primary/15 text-primary ring-2 ring-primary/30"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground")
                  }
                >
                  <IconComp className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" size="sm" disabled={submitting || !name.trim()}>
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
              {isEdit ? "保存" : "创建"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
