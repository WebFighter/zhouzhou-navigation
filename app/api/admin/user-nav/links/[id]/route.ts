import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.userLink.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "链接不存在" }, { status: 404 });
  }

  if (body.categoryId) {
    const cat = await prisma.userCategory.findUnique({
      where: { id: body.categoryId },
    });
    if (!cat) {
      return NextResponse.json({ error: "分类不存在" }, { status: 400 });
    }
  }

  const link = await prisma.userLink.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title.trim() }),
      ...(body.url !== undefined && { url: body.url.trim() }),
      ...(body.description !== undefined && { description: body.description?.trim() || null }),
      ...(body.icon !== undefined && { icon: body.icon || null }),
      ...(body.categoryId !== undefined && { categoryId: body.categoryId }),
      ...(body.sort !== undefined && { sort: body.sort }),
      ...(body.isFixed !== undefined && { isFixed: body.isFixed }),
    },
  });

  return NextResponse.json({ data: link });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  const existing = await prisma.userLink.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "链接不存在" }, { status: 404 });
  }

  await prisma.userLink.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
