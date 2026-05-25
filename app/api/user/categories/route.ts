import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-guard";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId, error } = await requireUser();
  if (error) return error;

  const categories = await prisma.userCategory.findMany({
    where: { userId },
    orderBy: { sort: "asc" },
    include: { _count: { select: { links: true } } },
  });

  return NextResponse.json({ data: categories });
}

export async function POST(req: Request) {
  const { userId, error } = await requireUser();
  if (error) return error;

  const body = await req.json();
  const { name, icon } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const maxSort = await prisma.userCategory.aggregate({
    where: { userId },
    _max: { sort: true },
  });

  const category = await prisma.userCategory.create({
    data: {
      name: name.trim(),
      icon: icon || null,
      sort: (maxSort._max.sort ?? -1) + 1,
      userId,
    },
  });

  return NextResponse.json({ data: category }, { status: 201 });
}
