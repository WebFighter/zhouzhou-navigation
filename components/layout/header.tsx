"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Search, Menu, Compass, Sparkles, Bookmark } from "lucide-react";

const navLinks = [
  { href: "/public-nav", label: "发现", icon: Compass },
  { href: "/admin", label: "提交网站", adminOnly: true, icon: Sparkles },
];

export function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push("/public-nav?q=" + encodeURIComponent(searchQuery.trim()));
    } else {
      router.push("/public-nav");
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-15 max-w-350 items-center gap-3 px-4 lg:px-8">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-muted-foreground" />}
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">导航菜单</SheetTitle>
            <div className="flex items-center gap-2.5 border-b px-5 py-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-bold tracking-tight">
                周
              </div>
              <span className="text-base font-semibold">周周导航</span>
            </div>
            <nav className="flex flex-col gap-1 p-3">
              {navLinks
                .filter((link) => !link.adminOnly || session?.user?.role === "ADMIN")
                .map((link) => {
                  const NavLinkIcon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={
                        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all " +
                        (pathname === link.href
                          ? "bg-primary/8 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground")
                      }
                    >
                      <NavLinkIcon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}
            </nav>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-bold tracking-tight shadow-sm">
            周
          </div>
          <span className="hidden text-base font-semibold tracking-tight sm:inline">周周导航</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-3">
          {navLinks
            .filter((link) => !link.adminOnly || session?.user?.role === "ADMIN")
            .map((link) => {
              const NavLinkIcon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all " +
                    (pathname === link.href
                      ? "bg-primary/8 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent")
                  }
                >
                  <NavLinkIcon className="h-3.5 w-3.5" />
                  {link.label}
                </Link>
              );
            })}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-auto">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors" />
            <Input
              type="search"
              placeholder="搜索 AI 工具、分类..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 bg-muted/40 border-transparent focus-visible:border-primary/20 focus-visible:bg-background focus-visible:shadow-sm transition-all"
            />
          </div>
        </form>

        {/* User */}
        {session?.user ? (
          <DropdownMenu>
            <DropdownMenuTrigger className="relative flex h-9 w-9 items-center justify-center rounded-full ring-offset-background transition-all hover:ring-2 hover:ring-primary/20">
              <Avatar className="h-9 w-9 ring-2 ring-background">
                <AvatarImage src={session.user.image ?? ""} alt={session.user.name ?? ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {session.user.name?.[0]?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="flex items-center gap-3 p-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={session.user.image ?? ""} alt={session.user.name ?? ""} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                    {session.user.name?.[0]?.toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-0.5">
                  <p className="text-sm font-medium leading-none">{session.user.name}</p>
                  <p className="text-xs text-muted-foreground">{session.user.email}</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href="/" />} className="py-2">
                我的导航
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/profile" />} className="py-2">
                个人设置
              </DropdownMenuItem>
              {session.user.role === "ADMIN" && (
                <DropdownMenuItem render={<Link href="/admin" />} className="py-2">
                  后台管理
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })} className="py-2 text-destructive focus:text-destructive">
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-muted-foreground hover:text-foreground">
              <Link href="/login">登录</Link>
            </Button>
            <Button size="sm" className="hidden sm:inline-flex shadow-sm">
              <Link href="/register">注册</Link>
            </Button>
            <Button variant="ghost" size="sm" className="sm:hidden text-muted-foreground">
              <Link href="/login">登录</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
