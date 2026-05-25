import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FolderTree, Link2, Tags } from "lucide-react";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const [categoryCount, linkCount, tagCount] = await Promise.all([
    prisma.category.count(),
    prisma.link.count(),
    prisma.tag.count(),
  ]);

  const stats = [
    { label: "分类", count: categoryCount, icon: FolderTree, href: "/admin/categories", color: "from-blue-500 to-indigo-500" },
    { label: "链接", count: linkCount, icon: Link2, href: "/admin/links", color: "from-violet-500 to-purple-500" },
    { label: "标签", count: tagCount, icon: Tags, href: "/admin/tags", color: "from-emerald-500 to-teal-500" },
  ];

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight">后台管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理导航站的分类、链接和标签</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group flex items-center gap-4 rounded-2xl border bg-card p-5 transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <div className={"flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white shadow-sm " + stat.color}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums">{stat.count}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
