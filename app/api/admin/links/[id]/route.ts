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
    const { title, url, description, icon, categoryId, tagIds, sort } = body;

    const link = await prisma.$transaction(async (tx) => {
      // Update tags if provided
      if (tagIds !== undefined) {
        await tx.linkToTag.deleteMany({ where: { linkId: id } });
        if (tagIds.length) {
          await tx.linkToTag.createMany({
            data: tagIds.map((tagId: string) => ({ linkId: id, tagId })),
          });
        }
      }

      const data: Record<string, unknown> = {};
      if (title !== undefined) data.title = title;
      if (url !== undefined) data.url = url;
      if (description !== undefined) data.description = description || null;
      if (icon !== undefined) data.icon = icon || null;
      if (categoryId !== undefined) data.categoryId = categoryId;
      if (sort !== undefined) data.sort = sort;

      return tx.link.update({ where: { id }, data });
    });

    return NextResponse.json({ data: link });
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
    await prisma.$transaction(async (tx) => {
      await tx.linkToTag.deleteMany({ where: { linkId: id } });
      await tx.link.delete({ where: { id } });
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
