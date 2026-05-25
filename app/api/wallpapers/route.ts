import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const page = Math.max(1, parseInt(req.nextUrl.searchParams.get("page") ?? "1"));
  const size = Math.min(50, Math.max(1, parseInt(req.nextUrl.searchParams.get("size") ?? "20")));

  const [wallpapers, total] = await Promise.all([
    prisma.wallpaper.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * size,
      take: size,
      select: {
        id: true,
        sourceId: true,
        title: true,
        imageUrl: true,
      },
    }),
    prisma.wallpaper.count(),
  ]);

  return NextResponse.json({
    data: wallpapers,
    total,
    page,
    size,
    totalPages: Math.ceil(total / size),
  });
}
