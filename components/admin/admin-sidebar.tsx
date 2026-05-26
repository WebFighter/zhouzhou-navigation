"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderTree, Link2, Tags, Users, ArrowLeft, Navigation } from "lucide-react";

const adminNavItems = [
  { href: "/admin", label: "仪表盘", icon: LayoutDashboard },
  { href: "/admin/categories", label: "分类管理", icon: FolderTree },
  { href: "/admin/links", label: "链接管理", icon: Link2 },
  { href: "/admin/tags", label: "标签管理", icon: Tags },
  { href: "/admin/users", label: "用户管理", icon: Users },
  { href: "/admin/user-nav", label: "用户导航", icon: Navigation },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col">
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="mb-3 px-3">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50">
              后台管理
            </span>
          </div>
          <nav className="flex flex-col gap-0.5">
            {adminNavItems.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all " +
                    (isActive
                      ? "bg-primary/8 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground")
                  }
                >
                  <span
                    className={
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors " +
                      (isActive
                        ? "bg-primary/15 text-primary"
                        : "bg-muted/60 text-muted-foreground/70 group-hover:bg-primary/10 group-hover:text-primary")
                    }
                  >
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="border-t px-3 py-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted/60">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            返回前台
          </Link>
        </div>
      </div>
    </aside>
  );
}
