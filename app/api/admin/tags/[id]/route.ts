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

    if (!body.name) {
      return NextResponse.json({ error: "标签名称不能为空" }, { status: 400 });
    }

    const existing = await prisma.tag.findFirst({
      where: { name: body.name, NOT: { id } },
    });
    if (existing) {
      return NextResponse.json({ error: "标签已存在" }, { status: 409 });
    }

    const tag = await prisma.tag.update({
      where: { id },
      data: { name: body.name },
    });

    return NextResponse.json({ data: tag });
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
    await prisma.tag.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
