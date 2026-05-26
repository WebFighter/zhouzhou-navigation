import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { getSystemUserId } from "@/lib/system-user";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();
  const { name, icon } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "名称必填" }, { status: 400 });
  }

  const userId = await getSystemUserId();

  const maxSort = await prisma.userCategory.aggregate({
    where: { userId },
    _max: { sort: true },
  });

  const category = await prisma.userCategory.create({
    data: {
      name: name.trim(),
      icon: icon || null,
      isFixed: true,
      sort: (maxSort._max.sort ?? -1) + 1,
      userId,
    },
  });

  return NextResponse.json({ data: category });
}
