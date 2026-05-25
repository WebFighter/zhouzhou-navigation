import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 min-w-0 px-4 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
