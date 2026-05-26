import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSystemUserId } from "@/lib/system-user";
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

  // Fetch user's own categories
  let userCategories = await prisma.userCategory.findMany({
    where: { userId: session.user.id },
    orderBy: { sort: "asc" },
    include: {
      links: { orderBy: { sort: "asc" } },
    },
  });

  if (userCategories.length === 0) {
    await prisma.userCategory.createMany({
      data: DEFAULT_CATEGORIES.map((name, i) => ({
        name,
        sort: i,
        userId: session.user.id,
      })),
    });
    userCategories = await prisma.userCategory.findMany({
      where: { userId: session.user.id },
      orderBy: { sort: "asc" },
      include: {
        links: { orderBy: { sort: "asc" } },
      },
    });
  }

  // Fetch global fixed categories from system user
  const systemUserId = await getSystemUserId();
  const fixedCategories = await prisma.userCategory.findMany({
    where: { userId: systemUserId },
    orderBy: { sort: "asc" },
    include: {
      links: { orderBy: { sort: "asc" } },
    },
  });

  // Fixed categories first, then user's own
  const allCategories = [...fixedCategories, ...userCategories];

  return (
    <PersonalNavigation
      categories={allCategories}
      user={{
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        image: session.user.image,
      }}
    />
  );
}
