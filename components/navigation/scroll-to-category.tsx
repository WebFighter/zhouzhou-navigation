"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname } from "next/navigation";

export function ScrollToCategory() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const cat = searchParams.get("cat");

  useEffect(() => {
    if (cat) {
      const el = document.getElementById("category-" + cat);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      // Clean the URL query param without reload
      window.history.replaceState(null, "", pathname);
    }
  }, [cat, pathname]);

  return null;
}
