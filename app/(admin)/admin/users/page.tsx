import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { UserTable } from "@/components/admin/user-table";
import { AdminDataPage } from "@/components/admin/admin-data-page";

const PAGE_SIZE = 20;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const session = await auth();
  const { q, page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr ?? "1") || 1);

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
        _count: { select: { categories: true, links: true } },
      },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">用户管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理所有用户及其权限</p>
      </div>
      <AdminDataPage
        searchPlaceholder="搜索用户名、邮箱..."
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
      >
        <UserTable users={users} currentUserId={session?.user?.id ?? ""} />
      </AdminDataPage>
    </div>
  );
}
