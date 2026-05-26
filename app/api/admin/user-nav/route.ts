import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { getSystemUserId } from "@/lib/system-user";
import { NextResponse } from "next/server";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const systemUserId = await getSystemUserId();

  const [categories, links] = await Promise.all([
    prisma.userCategory.findMany({
      where: { userId: systemUserId },
      orderBy: { sort: "asc" },
    }),
    prisma.userLink.findMany({
      where: { userId: systemUserId },
      orderBy: { sort: "asc" },
      include: { category: { select: { id: true, name: true } } },
    }),
  ]);

  return NextResponse.json({ data: { categories, links } });
}
