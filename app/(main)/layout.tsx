import { headers } from "next/headers";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get("next-url") ?? "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        {isAdmin ? <AdminSidebar /> : <Sidebar />}
        <main className="flex-1 min-w-0 px-5 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
