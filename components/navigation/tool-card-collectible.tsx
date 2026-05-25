"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { ToolCard } from "./tool-card";
import { CollectDialog } from "./collect-dialog";
import { BookmarkPlus } from "lucide-react";

interface ToolCardCollectibleProps {
  linkId: string;
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  tags: { tag: { id: string; name: string } }[];
}

export function ToolCardCollectible({
  linkId,
  title,
  url,
  description,
  icon,
  tags,
}: ToolCardCollectibleProps) {
  const { data: session } = useSession();
  const [collectOpen, setCollectOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (!session) return;
      e.preventDefault();
      setMenuPos({ x: e.clientX, y: e.clientY });
    },
    [session]
  );

  useEffect(() => {
    if (!menuPos) return;
    function handleClick() {
      setMenuPos(null);
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [menuPos]);

  if (!session) {
    return (
      <ToolCard
        title={title}
        url={url}
        description={description}
        icon={icon}
        tags={tags}
      />
    );
  }

  return (
    <div className="relative" onContextMenu={handleContextMenu}>
      <ToolCard
        title={title}
        url={url}
        description={description}
        icon={icon}
        tags={tags}
      />

      {/* Floating collect button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setCollectOpen(true);
        }}
        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-background/80 backdrop-blur-sm border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 hover:text-primary"
        title="收藏到我的导航"
      >
        <BookmarkPlus className="h-3.5 w-3.5" />
      </button>

      {/* Right-click context menu */}
      {menuPos && (
        <div
          ref={menuRef}
          className="fixed z-[100] min-w-40 rounded-lg border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{ left: menuPos.x, top: menuPos.y }}
        >
          <button
            onClick={() => {
              setMenuPos(null);
              setCollectOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
          >
            <BookmarkPlus className="h-4 w-4" />
            收藏到我的导航
          </button>
        </div>
      )}

      <CollectDialog
        open={collectOpen}
        onOpenChange={setCollectOpen}
        link={{ id: linkId, title, url, description, icon }}
      />
    </div>
  );
}
