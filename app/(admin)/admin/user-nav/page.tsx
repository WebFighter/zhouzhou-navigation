"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, FolderTree, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

interface FixedCategory {
  id: string;
  name: string;
  icon: string | null;
  sort: number;
}

interface FixedLink {
  id: string;
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  sort: number;
  categoryId: string;
  category: { id: string; name: string };
}

export default function UserNavPage() {
  const [categories, setCategories] = useState<FixedCategory[]>([]);
  const [links, setLinks] = useState<FixedLink[]>([]);
  const [loading, setLoading] = useState(true);

  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<FixedCategory | null>(null);
  const [catForm, setCatForm] = useState({ name: "", icon: "" });
  const [catSaving, setCatSaving] = useState(false);

  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<FixedLink | null>(null);
  const [linkForm, setLinkForm] = useState({ title: "", url: "", description: "", icon: "", categoryId: "" });
  const [linkSaving, setLinkSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "category" | "link"; id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/user-nav");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data.categories);
        setLinks(data.data.links);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Category
  function openNewCat() {
    setEditingCat(null);
    setCatForm({ name: "", icon: "" });
    setCatDialogOpen(true);
  }
  function openEditCat(cat: FixedCategory) {
    setEditingCat(cat);
    setCatForm({ name: cat.name, icon: cat.icon ?? "" });
    setCatDialogOpen(true);
  }
  async function saveCat() {
    if (!catForm.name.trim()) return;
    setCatSaving(true);
    try {
      const res = await fetch(
        editingCat ? `/api/admin/user-nav/categories/${editingCat.id}` : "/api/admin/user-nav/categories",
        {
          method: editingCat ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(catForm),
        }
      );
      if (!res.ok) { const d = await res.json().catch(() => null); throw new Error(d?.error ?? "操作失败"); }
      toast.success(editingCat ? "分类已更新" : "分类已创建");
      setCatDialogOpen(false);
      loadData();
    } catch (err) { toast.error(err instanceof Error ? err.message : "操作失败"); }
    finally { setCatSaving(false); }
  }

  // Link
  function openNewLink() {
    setEditingLink(null);
    setLinkForm({ title: "", url: "", description: "", icon: "", categoryId: categories[0]?.id ?? "" });
    setLinkDialogOpen(true);
  }
  function openEditLink(link: FixedLink) {
    setEditingLink(link);
    setLinkForm({ title: link.title, url: link.url, description: link.description ?? "", icon: link.icon ?? "", categoryId: link.categoryId });
    setLinkDialogOpen(true);
  }
  async function saveLink() {
    if (!linkForm.title.trim() || !linkForm.url.trim() || !linkForm.categoryId) return;
    setLinkSaving(true);
    try {
      const res = await fetch(
        editingLink ? `/api/admin/user-nav/links/${editingLink.id}` : "/api/admin/user-nav/links",
        {
          method: editingLink ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(linkForm),
        }
      );
      if (!res.ok) { const d = await res.json().catch(() => null); throw new Error(d?.error ?? "操作失败"); }
      toast.success(editingLink ? "链接已更新" : "链接已创建");
      setLinkDialogOpen(false);
      loadData();
    } catch (err) { toast.error(err instanceof Error ? err.message : "操作失败"); }
    finally { setLinkSaving(false); }
  }

  // Delete
  function handleDelete(type: "category" | "link", id: string, name: string) {
    setDeleteTarget({ type, id, name });
    setDeleteOpen(true);
  }
  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const base = deleteTarget.type === "category" ? "categories" : "links";
      const res = await fetch(`/api/admin/user-nav/${base}/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) { const d = await res.json().catch(() => null); throw new Error(d?.error ?? "删除失败"); }
      toast.success("已删除");
      setDeleteOpen(false);
      setDeleteTarget(null);
      loadData();
    } catch (err) { toast.error(err instanceof Error ? err.message : "删除失败"); }
    finally { setDeleteLoading(false); }
  }

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">固定导航管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理所有用户可见的固定分类和链接</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> 加载中...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Categories */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FolderTree className="h-4 w-4" /> 固定分类
              </h2>
              <Button size="sm" onClick={openNewCat}>
                <Plus className="h-3.5 w-3.5 mr-1" /> 新增分类
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名称</TableHead>
                  <TableHead>图标</TableHead>
                  <TableHead>排序</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">暂无固定分类</TableCell>
                  </TableRow>
                ) : categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell className="text-muted-foreground">{cat.icon ?? "-"}</TableCell>
                    <TableCell>{cat.sort}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => openEditCat(cat)}><Pencil /></Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => handleDelete("category", cat.id, cat.name)}><Trash2 /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Links */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Link2 className="h-4 w-4" /> 固定链接
              </h2>
              <Button size="sm" onClick={openNewLink} disabled={categories.length === 0}>
                <Plus className="h-3.5 w-3.5 mr-1" /> 新增链接
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>标题</TableHead>
                  <TableHead>链接</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">暂无固定链接</TableCell>
                  </TableRow>
                ) : links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">{link.title}</TableCell>
                    <TableCell className="text-muted-foreground max-w-48 truncate">{link.url}</TableCell>
                    <TableCell>{link.category.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => openEditLink(link)}><Pencil /></Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => handleDelete("link", link.id, link.title)}><Trash2 /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Category Dialog */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? "编辑固定分类" : "新增固定分类"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">名称</label>
              <Input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="如：公司网站" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">图标（可选）</label>
              <Input value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} placeholder="图标名称" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCatDialogOpen(false)}>取消</Button>
              <Button onClick={saveCat} disabled={!catForm.name.trim() || catSaving}>{catSaving ? "保存中..." : "保存"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Link Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLink ? "编辑固定链接" : "新增固定链接"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">标题</label>
              <Input value={linkForm.title} onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })} placeholder="链接标题" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">链接</label>
              <Input value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })} placeholder="https://" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">描述（可选）</label>
              <Input value={linkForm.description} onChange={(e) => setLinkForm({ ...linkForm, description: e.target.value })} placeholder="链接描述" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">分类</label>
              <Select value={linkForm.categoryId} onValueChange={(v) => { if (v) setLinkForm({ ...linkForm, categoryId: v }); }}>
                <SelectTrigger><SelectValue placeholder="选择分类" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>取消</Button>
              <Button onClick={saveLink} disabled={!linkForm.title.trim() || !linkForm.url.trim() || !linkForm.categoryId || linkSaving}>{linkSaving ? "保存中..." : "保存"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="删除确认"
        description={`确定删除「${deleteTarget?.name ?? ""}」？所有用户将不再看到此内容。`}
        onConfirm={confirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
