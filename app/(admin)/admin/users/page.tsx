import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { UserTable } from "@/components/admin/user-table";

export default async function AdminUsersPage() {
  const session = await auth();

  const users = await prisma.user.findMany({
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
  });

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">用户管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理所有用户及其权限</p>
      </div>
      <UserTable users={users} currentUserId={session?.user?.id ?? ""} />
    </div>
  );
}
