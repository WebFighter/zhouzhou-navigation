import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette, type LucideIcon
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette,
};

export async function Sidebar() {
  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    include: { _count: { select: { links: true } } },
  });

  return (
    <aside className="hidden w-56 shrink-0 border-r lg:block">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col overflow-y-auto">
        <nav className="flex flex-col gap-0.5 p-3">
          {categories.map((category) => {
            const Icon = iconMap[category.icon ?? ""] ?? Zap;
            const anchorId = `category-${category.id}`;
            return (
              <Link
                key={category.id}
                href={`#${anchorId}`}
                className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground/60 group-hover:text-foreground" />
                <span className="truncate">{category.name}</span>
                <span className="ml-auto text-xs text-muted-foreground/50 tabular-nums">
                  {category._count.links}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
