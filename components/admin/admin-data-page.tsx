"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";

interface AdminDataPageProps {
  children: React.ReactNode;
  searchPlaceholder?: string;
  total: number;
  page: number;
  pageSize: number;
}

export function AdminDataPage({
  children,
  searchPlaceholder = "搜索...",
  total,
  page,
  pageSize,
}: AdminDataPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function buildUrl(params: { q?: string; page?: number }) {
    const sp = new URLSearchParams();
    const newQ = params.q !== undefined ? params.q : q;
    const newPage = params.page !== undefined ? params.page : page;
    if (newQ) sp.set("q", newQ);
    if (newPage > 1) sp.set("page", String(newPage));
    const qs = sp.toString();
    return qs ? pathname + "?" + qs : pathname;
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const val = (fd.get("admin-search") as string)?.trim() ?? "";
    router.push(buildUrl({ q: val, page: 1 }));
  }

  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("ellipsis");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
  }

  return (
    <div>
      {/* Search bar */}
      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            name="admin-search"
            defaultValue={q}
            placeholder={searchPlaceholder}
            className="pl-9 h-9"
          />
        </div>
        <Button type="submit" size="sm" variant="secondary">
          搜索
        </Button>
        {q && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => router.push(pathname)}
          >
            清除
          </Button>
        )}
      </form>

      {/* Table content */}
      {children}

      {/* Pagination */}
      {total > pageSize && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            共 <span className="font-medium">{total}</span> 条
            {q && <>，搜索 &quot;{q}&quot;</>}
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="上一页"
                  href={page > 1 ? buildUrl({ page: page - 1 }) : "#"}
                  className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              {pages.map((p, i) =>
                p === "ellipsis" ? (
                  <PaginationItem key={"e" + i}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink href={buildUrl({ page: p })} isActive={p === page}>
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}
              <PaginationItem>
                <PaginationNext
                  text="下一页"
                  href={page < totalPages ? buildUrl({ page: page + 1 }) : "#"}
                  className={page >= totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
