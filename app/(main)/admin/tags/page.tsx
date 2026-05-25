import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TagTable } from "@/components/admin/tag-table";

export default async function AdminTagsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { links: true } } },
  });

  return (
    <div className="py-6 lg:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight">标签管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理链接的标签</p>
      </div>
      <TagTable tags={tags} />
    </div>
  );
}
