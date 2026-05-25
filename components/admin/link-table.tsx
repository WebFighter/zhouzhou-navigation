"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LinkFormDialog } from "@/components/admin/link-form-dialog";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

interface LinkItem {
  id: string;
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  categoryId: string;
  sort: number;
  category: { id: string; name: string };
  tags: { tag: { id: string; name: string } }[];
}

interface LinkTableProps {
  links: LinkItem[];
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
}

export function LinkTable({ links, categories, tags }: LinkTableProps) {
  const router = useRouter();

  const [formOpen, setFormOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingLink, setDeletingLink] = useState<LinkItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleCreate = () => {
    setEditingLink(null);
    setFormOpen(true);
  };

  const handleEdit = (link: LinkItem) => {
    setEditingLink(link);
    setFormOpen(true);
  };

  const handleDelete = (link: LinkItem) => {
    setDeletingLink(link);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingLink) return;

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/links/${deletingLink.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "删除失败");
      }

      toast.success("链接已删除");
      setDeleteOpen(false);
      setDeletingLink(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleFormSuccess = () => {
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">链接列表</h2>
        <Button onClick={handleCreate}>新增链接</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>标题</TableHead>
            <TableHead>URL</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>标签</TableHead>
            <TableHead>排序</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {links.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="h-24 text-center text-muted-foreground"
              >
                暂无链接数据
              </TableCell>
            </TableRow>
          ) : (
            links.map((link) => (
              <TableRow key={link.id}>
                <TableCell className="font-medium">{link.title}</TableCell>
                <TableCell>
                  <span className="max-w-50 truncate block">
                    {link.url}
                  </span>
                </TableCell>
                <TableCell>{link.category.name}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {link.tags.map((t) => (
                      <Badge key={t.tag.id} variant="secondary">
                        {t.tag.name}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{link.sort}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleEdit(link)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(link)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <LinkFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        link={editingLink}
        categories={categories}
        tags={tags}
        onSuccess={handleFormSuccess}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="删除链接"
        description={`确定要删除链接「${deletingLink?.title}」吗？此操作不可撤销。`}
        onConfirm={confirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
