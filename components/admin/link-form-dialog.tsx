"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface LinkFormData {
  id: string;
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  categoryId: string;
  sort: number;
  tags: { tag: { id: string; name: string } }[];
}

interface LinkFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link?: LinkFormData | null;
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  onSuccess: () => void;
}

export function LinkFormDialog({
  open,
  onOpenChange,
  link,
  categories,
  tags,
  onSuccess,
}: LinkFormDialogProps) {
  const isEdit = !!link;

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [sort, setSort] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (link) {
        setTitle(link.title);
        setUrl(link.url);
        setDescription(link.description ?? "");
        setIcon(link.icon ?? "");
        setCategoryId(link.categoryId);
        setSelectedTagIds(link.tags.map((t) => t.tag.id));
        setSort(link.sort);
      } else {
        setTitle("");
        setUrl("");
        setDescription("");
        setIcon("");
        setCategoryId("");
        setSelectedTagIds([]);
        setSort(0);
      }
    }
  }, [open, link]);

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !url.trim() || !categoryId) {
      toast.error("请填写必填项");
      return;
    }

    setLoading(true);

    try {
      const body = {
        title: title.trim(),
        url: url.trim(),
        description: description.trim() || null,
        icon: icon.trim() || null,
        categoryId,
        sort,
        tagIds: selectedTagIds,
      };

      const res = await fetch(
        isEdit ? `/api/admin/links/${link!.id}` : "/api/admin/links",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "操作失败");
      }

      toast.success(isEdit ? "链接已更新" : "链接已创建");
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑链接" : "新增链接"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "修改链接的详细信息。" : "填写以下信息创建新链接。"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="link-title">
              标题 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="link-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入链接标题"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="link-url">
              URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="link-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="link-description">描述</Label>
            <Textarea
              id="link-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="链接描述（可选）"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="link-icon">图标</Label>
            <Input
              id="link-icon"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="图标 URL 或名称（可选）"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              分类 <span className="text-destructive">*</span>
            </Label>
            <Select value={categoryId} onValueChange={(val) => { if (val !== null) setCategoryId(val); }}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>标签</Label>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const selected = selectedTagIds.includes(tag.id);
                return (
                  <Badge
                    key={tag.id}
                    variant={selected ? "default" : "outline"}
                    className="cursor-pointer select-none"
                    onClick={() => toggleTag(tag.id)}
                  >
                    {tag.name}
                  </Badge>
                );
              })}
              {tags.length === 0 && (
                <span className="text-sm text-muted-foreground">
                  暂无可用标签
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="link-sort">排序</Label>
            <Input
              id="link-sort"
              type="number"
              value={sort}
              onChange={(e) => setSort(Number(e.target.value))}
              placeholder="0"
            />
          </div>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            取消
          </DialogClose>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "提交中..." : isEdit ? "保存修改" : "创建链接"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
