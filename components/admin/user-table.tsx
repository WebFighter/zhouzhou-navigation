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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ShieldCheck, Shield, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { UserRoleDialog } from "@/components/admin/user-role-dialog";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  image: string | null;
  createdAt: Date | string;
  _count: { categories: number; links: number };
}

interface UserTableProps {
  users: UserItem[];
  currentUserId: string;
}

export function UserTable({ users, currentUserId }: UserTableProps) {
  const router = useRouter();

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [roleUser, setRoleUser] = useState<UserItem | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  function handleRoleToggle(user: UserItem) {
    setRoleUser(user);
    setRoleDialogOpen(true);
  }

  function handleDelete(user: UserItem) {
    setDeletingUser(user);
    setDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!deletingUser) return;

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${deletingUser.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "删除失败");
      }

      toast.success("用户已删除");
      setDeleteOpen(false);
      setDeletingUser(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeleteLoading(false);
    }
  }

  function getInitial(name: string): string {
    return name.charAt(0).toUpperCase();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">用户列表</h2>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>用户</TableHead>
            <TableHead>角色</TableHead>
            <TableHead>数据</TableHead>
            <TableHead>注册时间</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-24 text-center text-muted-foreground"
              >
                暂无用户数据。
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => {
              const isCurrentUser = user.id === currentUserId;

              return (
                <TableRow key={user.id}>
                  {/* 用户 */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar size="sm">
                        <AvatarFallback>
                          {getInitial(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{user.name}</span>
                          {isCurrentUser && (
                            <Badge variant="outline" className="text-xs">
                              当前用户
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  {/* 角色 */}
                  <TableCell>
                    <Badge
                      variant={user.role === "ADMIN" ? "default" : "secondary"}
                    >
                      {user.role === "ADMIN" ? "管理员" : "普通用户"}
                    </Badge>
                  </TableCell>

                  {/* 数据 */}
                  <TableCell>
                    <span className="text-sm">
                      {user._count.categories} 分类 / {user._count.links}{" "}
                      链接
                    </span>
                  </TableCell>

                  {/* 注册时间 */}
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </TableCell>

                  {/* 操作 */}
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleRoleToggle(user)}
                        title={
                          user.role === "ADMIN"
                            ? "切换为普通用户"
                            : "切换为管理员"
                        }
                      >
                        {user.role === "ADMIN" ? (
                          <ShieldCheck />
                        ) : (
                          <Shield />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(user)}
                        disabled={isCurrentUser}
                        title={
                          isCurrentUser ? "不能删除当前用户" : "删除用户"
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {/* 角色切换弹窗 */}
      <UserRoleDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        user={
          roleUser
            ? {
                id: roleUser.id,
                name: roleUser.name,
                email: roleUser.email,
                role: roleUser.role,
              }
            : null
        }
        onSuccess={() => router.refresh()}
      />

      {/* 删除确认弹窗 */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="删除用户"
        description={`删除用户「${deletingUser?.name ?? ""}」及其所有数据，此操作不可恢复。`}
        onConfirm={confirmDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
