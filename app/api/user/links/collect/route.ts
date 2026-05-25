import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-guard";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId, error } = await requireUser();
  if (error) return error;

  const body = await req.json();
  const { linkId, categoryId } = body;

  if (!linkId) {
    return NextResponse.json({ error: "缺少链接 ID" }, { status: 400 });
  }

  const sourceLink = await prisma.link.findUnique({ where: { id: linkId } });
  if (!sourceLink) {
    return NextResponse.json({ error: "公共链接不存在" }, { status: 404 });
  }

  let targetCategoryId = categoryId;

  if (!targetCategoryId) {
    let defaultCategory = await prisma.userCategory.findFirst({
      where: { userId },
      orderBy: { sort: "asc" },
    });
    if (!defaultCategory) {
      defaultCategory = await prisma.userCategory.create({
        data: { name: "我的收藏", userId },
      });
    }
    targetCategoryId = defaultCategory.id;
  } else {
    const cat = await prisma.userCategory.findFirst({
      where: { id: targetCategoryId, userId },
    });
    if (!cat) {
      return NextResponse.json({ error: "分类不存在" }, { status: 400 });
    }
  }

  const existing = await prisma.userLink.findFirst({
    where: { userId, url: sourceLink.url },
  });
  if (existing) {
    return NextResponse.json({ data: existing, duplicated: true });
  }

  const link = await prisma.userLink.create({
    data: {
      title: sourceLink.title,
      url: sourceLink.url,
      description: sourceLink.description,
      icon: sourceLink.icon,
      categoryId: targetCategoryId,
      userId,
      sourceLinkId: linkId,
    },
  });

  return NextResponse.json({ data: link }, { status: 201 });
}
