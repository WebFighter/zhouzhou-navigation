"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

import { TagFormDialog } from "@/components/admin/tag-form-dialog";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

interface TagItem {
  id: string;
  name: string;
  _count: { links: number };
}

interface TagTableProps {
  tags: TagItem[];
}

export function TagTable({ tags }: TagTableProps) {
  const router = useRouter();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingTag, setDeletingTag] = useState<TagItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  function handleCreate() {
    setEditingTag(null);
    setFormOpen(true);
  }

  function handleEdit(tag: TagItem) {
    setEditingTag({ id: tag.id, name: tag.name });
    setFormOpen(true);
  }

  function handleDelete(tag: TagItem) {
    setDeletingTag(tag);
    setDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!deletingTag) return;

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/tags/${deletingTag.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "删除失败");
      }

      toast.success("标签已删除");
      setDeleteOpen(false);
      setDeletingTag(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeleteLoading(false);
    }
  }

  function handleFormSuccess() {
    setEditingTag(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">标签列表</h2>
        <Button size="sm" onClick={handleCreate}>
          <Plus />
          新增标签
        </Button>
      </div>

      {/* 标签表格 */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead className="text-center">链接数</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tags.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                暂无标签，点击上方按钮新增。
              </TableCell>
            </TableRow>
          ) : (
            tags.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell className="font-medium">
                  <Badge variant="secondary">{tag.name}</Badge>
                </TableCell>
                <TableCell className="text-center">
                  {tag._count.links}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleEdit(tag)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(tag)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* 新增/编辑弹窗 */}
      <TagFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        tag={editingTag}
        onSuccess={handleFormSuccess}
      />

      {/* 删除确认弹窗 */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="删除标签"
        description={`确定要删除标签「${deletingTag?.name ?? ""}」吗？${
          deletingTag && deletingTag._count.links > 0
            ? `该标签下有 ${deletingTag._count.links} 个关联链接，删除后将解除关联。`
            : ""
        }`}
        onConfirm={confirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
