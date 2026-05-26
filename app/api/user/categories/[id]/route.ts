import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-guard";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId, role, error } = await requireUser();
  if (error) return error;

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.userCategory.findFirst({
    where: { id, userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }
  if (existing.isFixed && role !== "ADMIN") {
    return NextResponse.json({ error: "固定分类无法修改" }, { status: 403 });
  }

  const category = await prisma.userCategory.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.icon !== undefined && { icon: body.icon || null }),
      ...(body.sort !== undefined && { sort: body.sort }),
    },
  });

  return NextResponse.json({ data: category });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId, role, error } = await requireUser();
  if (error) return error;

  const { id } = await params;

  const existing = await prisma.userCategory.findFirst({
    where: { id, userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }
  if (existing.isFixed && role !== "ADMIN") {
    return NextResponse.json({ error: "固定分类无法删除" }, { status: 403 });
  }

  await prisma.userCategory.delete({ where: { id } });
  return NextResponse.json({ data: null });
}
