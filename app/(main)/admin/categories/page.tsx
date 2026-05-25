import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CategoryTable } from "@/components/admin/category-table";

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    include: { _count: { select: { links: true } } },
  });

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">分类管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理导航站的分类</p>
      </div>
      <CategoryTable categories={categories} />
    </div>
  );
}
