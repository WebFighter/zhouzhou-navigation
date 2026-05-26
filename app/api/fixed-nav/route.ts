import { prisma } from "@/lib/prisma";
import { getSystemUserId } from "@/lib/system-user";
import { NextResponse } from "next/server";

export async function GET() {
  const systemUserId = await getSystemUserId();

  const [categories, links] = await Promise.all([
    prisma.userCategory.findMany({
      where: { userId: systemUserId },
      orderBy: { sort: "asc" },
    }),
    prisma.userLink.findMany({
      where: { userId: systemUserId },
      orderBy: { sort: "asc" },
    }),
  ]);

  return NextResponse.json({ data: { categories, links } });
}
