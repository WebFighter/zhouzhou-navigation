import { prisma } from "@/lib/prisma";
import { CategoryTable } from "@/components/admin/category-table";
import { AdminDataPage } from "@/components/admin/admin-data-page";

const PAGE_SIZE = 20;

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr ?? "1") || 1);

  const where = q
    ? { name: { contains: q, mode: "insensitive" as const } }
    : {};

  const [categories, total] = await Promise.all([
    prisma.category.findMany({
      where,
      orderBy: { sort: "asc" },
      include: { _count: { select: { links: true } } },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.category.count({ where }),
  ]);

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">分类管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理导航站的分类</p>
      </div>
      <AdminDataPage
        searchPlaceholder="搜索分类名称..."
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
      >
        <CategoryTable categories={categories} />
      </AdminDataPage>
    </div>
  );
}
