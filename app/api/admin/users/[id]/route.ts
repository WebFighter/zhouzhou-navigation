import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const { id } = await params;
    const body = await req.json();

    // Prevent self-demotion
    if (id === guard.userId && body.role !== "ADMIN") {
      return NextResponse.json({ error: "不能取消自己的管理员权限" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(body.role && { role: body.role }),
        ...(body.name && { name: body.name }),
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return NextResponse.json({ data: user });
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const { id } = await params;

    if (id === guard.userId) {
      return NextResponse.json({ error: "不能删除自己的账号" }, { status: 400 });
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
