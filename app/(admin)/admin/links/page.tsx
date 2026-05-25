import { prisma } from "@/lib/prisma";
import { LinkTable } from "@/components/admin/link-table";
import { AdminDataPage } from "@/components/admin/admin-data-page";

const PAGE_SIZE = 20;

export default async function AdminLinksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr ?? "1") || 1);

  const where = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" as const } },
          { url: { contains: q, mode: "insensitive" as const } },
          { description: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [links, total, categories, tags] = await Promise.all([
    prisma.link.findMany({
      where,
      orderBy: { sort: "asc" },
      include: {
        category: { select: { id: true, name: true } },
        tags: { include: { tag: { select: { id: true, name: true } } } },
      },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.link.count({ where }),
    prisma.category.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true } }),
    prisma.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">链接管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理导航站的所有链接</p>
      </div>
      <AdminDataPage
        searchPlaceholder="搜索标题、URL、描述..."
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
      >
        <LinkTable links={links} categories={categories} tags={tags} />
      </AdminDataPage>
    </div>
  );
}
