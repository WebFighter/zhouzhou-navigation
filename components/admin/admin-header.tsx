"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { signOut, useSession } from "next-auth/react";
import { ArrowLeft, Menu, Users } from "lucide-react";
import { usePathname } from "next/navigation";

const adminMobileLinks = [
  { href: "/admin", label: "仪表盘" },
  { href: "/admin/categories", label: "分类管理" },
  { href: "/admin/links", label: "链接管理" },
  { href: "/admin/tags", label: "标签管理" },
  { href: "/admin/users", label: "用户管理" },
];

export function AdminHeader() {
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 items-center gap-3 px-4 lg:px-6">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-muted-foreground" />}
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetTitle className="sr-only">管理菜单</SheetTitle>
            <div className="flex items-center gap-2.5 border-b px-4 py-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">周</div>
              <span className="font-semibold">管理后台</span>
            </div>
            <nav className="flex flex-col gap-1 p-2">
              {adminMobileLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    "flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors " +
                    ((link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href))
                      ? "bg-primary/8 text-primary"
                      : "text-muted-foreground hover:bg-muted")
                  }
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">周</div>
          <span className="hidden sm:inline text-sm font-semibold">管理后台</span>
        </div>

        <div className="flex-1" />

        {/* Back to site */}
        <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-muted-foreground gap-1.5">
          <Link href="/" className="flex items-center gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            返回前台
          </Link>
        </Button>

        {/* User */}
        {session?.user && (
          <DropdownMenu>
            <DropdownMenuTrigger className="relative flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80">
              <Avatar className="h-8 w-8">
                <AvatarImage src={session.user.image ?? ""} alt={session.user.name ?? ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {session.user.name?.[0]?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="flex flex-col space-y-0.5 p-2">
                <p className="text-sm font-medium">{session.user.name}</p>
                <p className="text-xs text-muted-foreground">{session.user.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href="/" />} className="py-2">
                返回前台
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })} className="py-2 text-destructive focus:text-destructive">
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
