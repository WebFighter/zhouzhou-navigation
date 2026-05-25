import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PersonalNavigation } from "@/components/personal/personal-navigation";

const DEFAULT_CATEGORIES = [
  "常用工具",
  "社交媒体",
  "学习资源",
  "娱乐休闲",
];

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  let categories = await prisma.userCategory.findMany({
    where: { userId: session.user.id },
    orderBy: { sort: "asc" },
    include: {
      links: { orderBy: { sort: "asc" } },
    },
  });

  if (categories.length === 0) {
    await prisma.userCategory.createMany({
      data: DEFAULT_CATEGORIES.map((name, i) => ({
        name,
        sort: i,
        userId: session.user.id,
      })),
    });
    categories = await prisma.userCategory.findMany({
      where: { userId: session.user.id },
      orderBy: { sort: "asc" },
      include: {
        links: { orderBy: { sort: "asc" } },
      },
    });
  }

  return (
    <PersonalNavigation
      categories={categories}
      user={{
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        image: session.user.image,
      }}
    />
  );
}
