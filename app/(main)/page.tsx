import { prisma } from "@/lib/prisma";
import { ToolCard } from "@/components/navigation/tool-card";
import {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette, type LucideIcon
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette,
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    include: {
      links: {
        orderBy: { sort: "asc" },
        include: {
          tags: { include: { tag: true } },
        },
      },
    },
  });

  const filtered = q
    ? categories
        .map((cat) => ({
          ...cat,
          links: cat.links.filter(
            (link) =>
              link.title.toLowerCase().includes(q.toLowerCase()) ||
              (link.description?.toLowerCase() ?? "").includes(q.toLowerCase())
          ),
        }))
        .filter((cat) => cat.links.length > 0)
    : categories;

  return (
    <div className="mx-auto max-w-350 space-y-8 py-6">
      {q && (
        <div className="text-sm text-muted-foreground">
          搜索 &quot;{q}&quot; 的结果，共找到{" "}
          {filtered.reduce((sum, cat) => sum + cat.links.length, 0)} 个工具
        </div>
      )}

      {filtered.length === 0 && q && (
        <div className="py-20 text-center text-muted-foreground">
          没有找到匹配 &quot;{q}&quot; 的工具
        </div>
      )}

      {filtered.map((category) => {
        const Icon = iconMap[category.icon ?? ""] ?? Zap;
        const anchorId = `category-${category.id}`;

        return (
          <section key={category.id} id={anchorId} className="scroll-mt-16">
            <div className="mb-4 flex items-center gap-2">
              <Icon className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                {category.name}
              </h2>
              <span className="text-xs text-muted-foreground">
                ({category.links.length})
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {category.links.map((link) => (
                <ToolCard
                  key={link.id}
                  title={link.title}
                  url={link.url}
                  description={link.description}
                  icon={link.icon}
                  tags={link.tags}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
