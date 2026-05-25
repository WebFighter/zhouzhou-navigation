import Link from "next/link";

interface Tag {
  id: string;
  name: string;
}

interface ToolCardProps {
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  tags: { tag: Tag }[];
}

const tagStyles: Record<string, string> = {
  "免费": "bg-emerald-500/8 text-emerald-700 ring-emerald-500/15",
  "付费": "bg-amber-500/8 text-amber-700 ring-amber-500/15",
  "开源": "bg-blue-500/8 text-blue-700 ring-blue-500/15",
  "热门": "bg-rose-500/8 text-rose-700 ring-rose-500/15",
  "国产": "bg-violet-500/8 text-violet-700 ring-violet-500/15",
  "英文": "bg-sky-500/8 text-sky-700 ring-sky-500/15",
};

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return "https://www.google.com/s2/favicons?domain=" + domain + "&sz=64";
  } catch {
    return "";
  }
}

function getDomainColor(title: string): string {
  const colors = [
    "from-indigo-500/15 to-violet-500/15 text-indigo-600",
    "from-rose-500/15 to-pink-500/15 text-rose-600",
    "from-emerald-500/15 to-teal-500/15 text-emerald-600",
    "from-amber-500/15 to-orange-500/15 text-amber-600",
    "from-sky-500/15 to-cyan-500/15 text-sky-600",
    "from-fuchsia-500/15 to-purple-500/15 text-fuchsia-600",
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function ToolCard({ title, url, description, icon, tags }: ToolCardProps) {
  const favicon = icon ? getFaviconUrl(url) : "";
  const colorClass = getDomainColor(title);

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={
        "group relative flex flex-col rounded-2xl border bg-card p-4 " +
        "transition-all duration-200 ease-out " +
        "hover:border-primary/15 hover:shadow-lg hover:shadow-primary/3 hover:-translate-y-0.5 " +
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      }
    >
      <div className="flex items-start gap-3.5">
        {/* Icon */}
        <div className={"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br shadow-sm " + colorClass}>
          {favicon ? (
            <img src={favicon} alt="" className="h-6 w-6 rounded" loading="lazy" />
          ) : (
            <span className="text-sm font-bold">{title[0]}</span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-150">
            {title}
          </h3>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground/80 line-clamp-2">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {tags.map(({ tag }) => (
            <span
              key={tag.id}
              className={
                "inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset " +
                (tagStyles[tag.name] ?? "bg-gray-500/8 text-gray-600 ring-gray-500/15")
              }
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
