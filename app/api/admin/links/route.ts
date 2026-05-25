import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const links = await prisma.link.findMany({
    orderBy: { sort: "asc" },
    include: {
      category: { select: { id: true, name: true } },
      tags: { include: { tag: { select: { id: true, name: true } } } },
    },
  });

  return NextResponse.json({ data: links });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const { title, url, description, icon, categoryId, tagIds, sort } = body;

    if (!title || !url || !categoryId) {
      return NextResponse.json(
        { error: "标题、URL 和分类为必填项" },
        { status: 400 }
      );
    }

    const link = await prisma.$transaction(async (tx) => {
      const newLink = await tx.link.create({
        data: {
          title,
          url,
          description: description || null,
          icon: icon || null,
          categoryId,
          userId: guard.userId,
          sort: sort ?? 0,
        },
      });

      if (tagIds?.length) {
        await tx.linkToTag.createMany({
          data: tagIds.map((tagId: string) => ({
            linkId: newLink.id,
            tagId,
          })),
        });
      }

      return newLink;
    });

    return NextResponse.json({ data: link }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
