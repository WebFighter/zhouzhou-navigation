import { prisma } from "@/lib/prisma";

const SYSTEM_EMAIL = "system@zhouzhou.internal";

let cachedId: string | null = null;

export async function getSystemUserId(): Promise<string> {
  if (cachedId) return cachedId;

  let user = await prisma.user.findUnique({ where: { email: SYSTEM_EMAIL } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: SYSTEM_EMAIL,
        name: "系统",
        password: "__system_no_login__",
      },
    });
  }
  cachedId = user.id;
  return user.id;
}
