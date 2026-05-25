import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-guard";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId, error } = await requireUser();
  if (error) return error;

  const links = await prisma.userLink.findMany({
    where: { userId },
    orderBy: { sort: "asc" },
    include: {
      category: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ data: links });
}

export async function POST(req: Request) {
  const { userId, error } = await requireUser();
  if (error) return error;

  const body = await req.json();
  const { title, url, description, icon, categoryId, sourceLinkId } = body;

  if (!title?.trim() || !url?.trim() || !categoryId) {
    return NextResponse.json({ error: "标题、URL 和分类不能为空" }, { status: 400 });
  }

  const category = await prisma.userCategory.findFirst({
    where: { id: categoryId, userId },
  });
  if (!category) {
    return NextResponse.json({ error: "分类不存在" }, { status: 400 });
  }

  const maxSort = await prisma.userLink.aggregate({
    where: { categoryId, userId },
    _max: { sort: true },
  });

  const link = await prisma.userLink.create({
    data: {
      title: title.trim(),
      url: url.trim(),
      description: description?.trim() || null,
      icon: icon || null,
      sort: (maxSort._max.sort ?? -1) + 1,
      categoryId,
      userId,
      sourceLinkId: sourceLinkId || null,
    },
  });

  return NextResponse.json({ data: link }, { status: 201 });
}
