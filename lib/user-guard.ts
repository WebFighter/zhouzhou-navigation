import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "未登录" }, { status: 401 }) };
  }
  return { userId: session.user.id, role: session.user.role, error: null };
}
