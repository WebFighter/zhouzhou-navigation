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
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-15 flex h-[calc(100vh-3.75rem)] flex-col">
        <div className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin">
          <div className="mb-3 px-3">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50">
              工具分类
            </span>
          </div>
          <nav className="flex flex-col gap-0.5">
            {categories.map((category) => {
              const Icon = iconMap[category.icon ?? ""] ?? Zap;
              const anchorId = "category-" + category.id;
              return (
                <Link
                  key={category.id}
                  href={"/public-nav?cat=" + category.id}
                  className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted/60 text-muted-foreground/70 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate font-medium">{category.name}</span>
                  <span className="ml-auto text-[11px] tabular-nums text-muted-foreground/40 font-medium">
                    {category._count.links}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}
