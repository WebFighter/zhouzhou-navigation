import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    include: { _count: { select: { links: true } } },
  });

  return NextResponse.json({ data: categories });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const { name, icon, sort } = body;

    if (!name) {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: { name, icon: icon || null, sort: sort ?? 0, userId: guard.userId },
    });

    return NextResponse.json({ data: category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
