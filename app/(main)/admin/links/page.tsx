import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { LinkTable } from "@/components/admin/link-table";

export default async function AdminLinksPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const [links, categories, tags] = await Promise.all([
    prisma.link.findMany({
      orderBy: { sort: "asc" },
      include: {
        category: { select: { id: true, name: true } },
        tags: { include: { tag: { select: { id: true, name: true } } } },
      },
    }),
    prisma.category.findMany({
      orderBy: { sort: "asc" },
      select: { id: true, name: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">链接管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理导航站的所有链接</p>
      </div>
      <LinkTable links={links} categories={categories} tags={tags} />
    </div>
  );
}
