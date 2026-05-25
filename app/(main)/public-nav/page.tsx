import { prisma } from "@/lib/prisma";
import { ToolCardCollectible } from "@/components/navigation/tool-card-collectible";
import { ScrollToCategory } from "@/components/navigation/scroll-to-category";
import {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette, type LucideIcon, SearchX
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette,
};

const categoryGradients: Record<string, string> = {
  Flame: "from-orange-500 to-red-500",
  MessageSquare: "from-blue-500 to-indigo-500",
  PenTool: "from-pink-500 to-rose-500",
  Image: "from-violet-500 to-purple-500",
  Video: "from-red-500 to-orange-500",
  Music: "from-emerald-500 to-teal-500",
  Code: "from-slate-600 to-slate-800",
  Search: "from-cyan-500 to-blue-500",
  Bot: "from-indigo-500 to-violet-500",
  Zap: "from-amber-500 to-yellow-500",
  BookOpen: "from-teal-500 to-emerald-500",
  Palette: "from-fuchsia-500 to-pink-500",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q, cat } = await searchParams;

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
              (link.description?.toLowerCase() ?? "").includes(q.toLowerCase()) ||
              link.tags.some((t) => t.tag.name.includes(q))
          ),
        }))
        .filter((cat) => cat.links.length > 0)
    : categories;

  const totalResults = filtered.reduce((sum, cat) => sum + cat.links.length, 0);

  return (
    <div className="py-6 lg:py-8">
      <ScrollToCategory />
      {/* Search result banner */}
      {q && (
        <div className="mb-8 flex items-center gap-3 rounded-xl bg-primary/5 border border-primary/10 px-5 py-3.5">
          <Search className="h-4 w-4 text-primary shrink-0" />
          <p className="text-sm text-foreground">
            搜索 <span className="font-semibold text-primary">&quot;{q}&quot;</span> 的结果，共找到{" "}
            <span className="font-semibold">{totalResults}</span> 个工具
          </p>
        </div>
      )}

      {/* Empty state */}
      {filtered.length === 0 && q && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <SearchX className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="mt-5 text-base font-semibold text-foreground">没有找到匹配的工具</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            试试换个关键词，或浏览左侧分类
          </p>
        </div>
      )}

      {/* Category sections */}
      {filtered.map((category) => {
        const Icon = iconMap[category.icon ?? ""] ?? Zap;
        const gradient = categoryGradients[category.icon ?? ""] ?? "from-primary to-primary";
        const anchorId = "category-" + category.id;

        return (
          <section key={category.id} id={anchorId} className="scroll-mt-20 mb-10 last:mb-0">
            {/* Section header */}
            <div className="mb-5 flex items-center gap-3">
              <div className={"flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br shadow-sm text-white " + gradient}>
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-[15px] font-semibold text-foreground tracking-tight">
                {category.name}
              </h2>
              <div className="h-px flex-1 bg-linear-to-r from-border to-transparent" />
              <span className="text-xs font-medium text-muted-foreground/60 tabular-nums">
                {category.links.length} 项
              </span>
            </div>

            {/* Cards grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {category.links.map((link) => (
                <ToolCardCollectible
                  key={link.id}
                  linkId={link.id}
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
