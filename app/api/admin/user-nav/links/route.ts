import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { getSystemUserId } from "@/lib/system-user";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();
  const { title, url, description, icon, categoryId } = body;

  if (!title?.trim() || !url?.trim() || !categoryId) {
    return NextResponse.json({ error: "标题、链接和分类必填" }, { status: 400 });
  }

  const userId = await getSystemUserId();

  const category = await prisma.userCategory.findFirst({
    where: { id: categoryId, userId },
  });
  if (!category) {
    return NextResponse.json({ error: "分类不存在" }, { status: 400 });
  }

  const maxSort = await prisma.userLink.aggregate({
    where: { categoryId },
    _max: { sort: true },
  });

  const link = await prisma.userLink.create({
    data: {
      title: title.trim(),
      url: url.trim(),
      description: description?.trim() || null,
      icon: icon || null,
      isFixed: true,
      sort: (maxSort._max.sort ?? -1) + 1,
      categoryId,
      userId,
    },
  });

  return NextResponse.json({ data: link });
}
