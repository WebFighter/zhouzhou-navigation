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

const tagColors: Record<string, string> = {
  "免费": "bg-green-50 text-green-600",
  "付费": "bg-amber-50 text-amber-600",
  "开源": "bg-blue-50 text-blue-600",
  "热门": "bg-red-50 text-red-600",
  "国产": "bg-purple-50 text-purple-600",
  "英文": "bg-sky-50 text-sky-600",
};

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return "https://www.google.com/s2/favicons?domain=" + domain + "&sz=64";
  } catch {
    return "";
  }
}

export function ToolCard({ title, url, description, icon, tags }: ToolCardProps) {
  const favicon = icon ? getFaviconUrl(url) : "";

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-xl border bg-white p-4 transition-all duration-200 hover:shadow-md hover:border-primary/20 hover:-translate-y-0.5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/50 overflow-hidden">
          {favicon ? (
            <img src={favicon} alt={title} className="h-6 w-6" loading="lazy" />
          ) : (
            <span className="text-sm font-bold text-muted-foreground">{title[0]}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map(({ tag }) => (
            <span
              key={tag.id}
              className={
                "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-medium " +
                (tagColors[tag.name] ?? "bg-gray-50 text-gray-600")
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
