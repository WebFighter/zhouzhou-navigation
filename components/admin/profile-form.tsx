"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface UserData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  createdAt: Date;
}

export function ProfileForm({ user }: { user: UserData }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("用户名不能为空");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "更新失败");
        return;
      }
      toast.success("更新成功");
      router.refresh();
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="max-w-lg">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>邮箱</Label>
            <Input value={user.email} disabled className="bg-muted/50" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">用户名</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入用户名"
            />
          </div>
          <div className="space-y-2">
            <Label>角色</Label>
            <Input
              value={user.role === "ADMIN" ? "管理员" : "普通用户"}
              disabled
              className="bg-muted/50"
            />
          </div>
          <div className="space-y-2">
            <Label>注册时间</Label>
            <Input
              value={new Date(user.createdAt).toLocaleDateString("zh-CN")}
              disabled
              className="bg-muted/50"
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "保存中..." : "保存修改"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
