"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  Compass,
  Settings,
  CircleHelp,
  LogOut,
  Loader2,
  ImageIcon,
  Paintbrush,
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Bot, Zap, BookOpen, Palette, Heart, Star, Sun,
  Moon, Cloud, Coffee, Globe, Rocket, Sparkles,
  Shield, Sword, Gamepad2, Laptop, Smartphone, Headphones,
  Camera, Film, Mic, GraduationCap, Briefcase,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { UserCategoryFormDialog } from "./user-category-form-dialog";
import { UserLinkFormDialog } from "./user-link-form-dialog";

interface UserLink {
  id: string;
  title: string;
  url: string;
  description: string | null;
  icon: string | null;
  sort: number;
  isFixed: boolean;
  categoryId: string;
  sourceLinkId: string | null;
}

interface UserCategory {
  id: string;
  name: string;
  icon: string | null;
  sort: number;
  isFixed: boolean;
  links: UserLink[];
}

interface PersonalNavigationProps {
  categories: UserCategory[];
  user: { name: string; email: string; image?: string | null };
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return "https://www.google.com/s2/favicons?domain=" + domain + "&sz=64";
  } catch {
    return "";
  }
}

const catColors = [
  "bg-indigo-500/80",
  "bg-rose-500/80",
  "bg-emerald-500/80",
  "bg-amber-500/80",
  "bg-sky-500/80",
  "bg-fuchsia-500/80",
  "bg-teal-500/80",
  "bg-orange-500/80",
];

const iconMap: Record<string, LucideIcon> = {
  Flame, MessageSquare, PenTool, Image, Video, Music, Code,
  Search, Bot, Zap, BookOpen, Palette, Heart, Star, Sun,
  Moon, Cloud, Coffee, Globe, Rocket, Sparkles,
  Shield, Sword, Gamepad2, Laptop, Smartphone, Headphones,
  Camera, Film, Mic, GraduationCap, Briefcase,
};

const WALLPAPERS: { id: string; label: string; css: string }[] = [
  { id: "none", label: "默认", css: "" },
  { id: "gradient-sunset", label: "日落", css: "linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #ff9a76 100%)" },
  { id: "gradient-ocean", label: "深海", css: "linear-gradient(135deg, #0c3547 0%, #1b6b93 50%, #4fc0d0 100%)" },
  { id: "gradient-forest", label: "森林", css: "linear-gradient(135deg, #134e5e 0%, #71b280 100%)" },
  { id: "gradient-aurora", label: "极光", css: "linear-gradient(135deg, #0f0c29 0%, #302b63 40%, #24243e 100%)" },
  { id: "gradient-lavender", label: "薰衣草", css: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)" },
  { id: "gradient-ember", label: "余烬", css: "linear-gradient(135deg, #232526 0%, #414345 50%, #f97316 100%)" },
  { id: "gradient-mint", label: "薄荷", css: "linear-gradient(135deg, #0ba360 0%, #3cba92 50%, #30dd8a 100%)" },
  { id: "gradient-midnight", label: "午夜", css: "linear-gradient(135deg, #020024 0%, #090979 50%, #00d4ff 100%)" },
  { id: "solid-dark", label: "纯黑", css: "#111111" },
  { id: "solid-slate", label: "石墨", css: "#1e293b" },
];

interface ThemePreset {
  id: string;
  label: string;
  colors: {
    primary: string;
    foreground: string;
    mutedForeground: string;
    accent: string;
    card: string;
    background: string;
    border: string;
  };
}

const THEME_PRESETS: ThemePreset[] = [
  {
    id: "default",
    label: "星空蓝",
    colors: {
      primary: "oklch(0.65 0.22 265)",
      foreground: "oklch(0.95 0.01 265)",
      mutedForeground: "oklch(0.70 0.02 265)",
      accent: "oklch(0.30 0.08 265)",
      card: "oklch(0.15 0.02 265)",
      background: "oklch(0.10 0.015 265)",
      border: "oklch(0.25 0.02 265)",
    },
  },
  {
    id: "aurora",
    label: "极光",
    colors: {
      primary: "oklch(0.70 0.16 195)",
      foreground: "oklch(0.95 0.008 195)",
      mutedForeground: "oklch(0.72 0.02 195)",
      accent: "oklch(0.30 0.06 195)",
      card: "oklch(0.15 0.015 195)",
      background: "oklch(0.10 0.01 195)",
      border: "oklch(0.25 0.015 195)",
    },
  },
  {
    id: "sunset",
    label: "落日",
    colors: {
      primary: "oklch(0.72 0.20 30)",
      foreground: "oklch(0.96 0.008 35)",
      mutedForeground: "oklch(0.72 0.02 30)",
      accent: "oklch(0.30 0.07 30)",
      card: "oklch(0.15 0.015 30)",
      background: "oklch(0.10 0.01 30)",
      border: "oklch(0.25 0.015 30)",
    },
  },
  {
    id: "emerald",
    label: "翡翠",
    colors: {
      primary: "oklch(0.62 0.18 155)",
      foreground: "oklch(0.95 0.01 155)",
      mutedForeground: "oklch(0.70 0.02 155)",
      accent: "oklch(0.28 0.06 155)",
      card: "oklch(0.15 0.015 155)",
      background: "oklch(0.10 0.01 155)",
      border: "oklch(0.25 0.015 155)",
    },
  },
  {
    id: "sakura",
    label: "樱花",
    colors: {
      primary: "oklch(0.70 0.20 345)",
      foreground: "oklch(0.96 0.008 345)",
      mutedForeground: "oklch(0.72 0.02 345)",
      accent: "oklch(0.30 0.06 345)",
      card: "oklch(0.15 0.015 345)",
      background: "oklch(0.10 0.01 345)",
      border: "oklch(0.25 0.015 345)",
    },
  },
  {
    id: "amber",
    label: "琥珀",
    colors: {
      primary: "oklch(0.75 0.18 70)",
      foreground: "oklch(0.96 0.01 65)",
      mutedForeground: "oklch(0.74 0.02 65)",
      accent: "oklch(0.32 0.06 65)",
      card: "oklch(0.15 0.015 65)",
      background: "oklch(0.10 0.01 65)",
      border: "oklch(0.25 0.015 65)",
    },
  },
  {
    id: "amethyst",
    label: "紫晶",
    colors: {
      primary: "oklch(0.62 0.22 295)",
      foreground: "oklch(0.95 0.01 295)",
      mutedForeground: "oklch(0.70 0.02 295)",
      accent: "oklch(0.28 0.07 295)",
      card: "oklch(0.15 0.015 295)",
      background: "oklch(0.10 0.01 295)",
      border: "oklch(0.25 0.015 295)",
    },
  },
  {
    id: "ice",
    label: "冰蓝",
    colors: {
      primary: "oklch(0.68 0.14 230)",
      foreground: "oklch(0.96 0.008 230)",
      mutedForeground: "oklch(0.74 0.015 230)",
      accent: "oklch(0.30 0.05 230)",
      card: "oklch(0.15 0.012 230)",
      background: "oklch(0.10 0.008 230)",
      border: "oklch(0.25 0.012 230)",
    },
  },
];

export function PersonalNavigation({ categories: initialCategories, user }: PersonalNavigationProps) {
  const [categories, setCategories] = useState<UserCategory[]>(initialCategories);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    initialCategories[0]?.id ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Sidebar slider indicator
  const [sliderY, setSliderY] = useState(0);
  const lastWheelSwitch = useRef(0);
  const [switchDir, setSwitchDir] = useState(0); // 1=down, -1=up, 0=click
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<UserCategory | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<UserLink | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "category" | "link"; id: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [timeDisplay, setTimeDisplay] = useState({ time: "", date: "" });

  // Wallpaper
  const [wallpaper, setWallpaper] = useState("");
  const [wallpaperDialogOpen, setWallpaperDialogOpen] = useState(false);
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState("");
  const [wallpaperTab, setWallpaperTab] = useState<"preset" | "online" | "custom">("online");
  const [onlineWallpapers, setOnlineWallpapers] = useState<{ id: string; sourceId: string; title: string; imageUrl: string }[]>([]);
  const [wallpaperPage, setWallpaperPage] = useState(1);
  const [wallpaperTotalPages, setWallpaperTotalPages] = useState(1);
  const [wallpaperLoading, setWallpaperLoading] = useState(false);

  // Theme
  const [themeDialogOpen, setThemeDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileName, setProfileName] = useState(user.name);
  const [profileSaving, setProfileSaving] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [themePreset, setThemePreset] = useState<string>("default");
  const [customPrimary, setCustomPrimary] = useState("#6366f1");
  const [customForeground, setCustomForeground] = useState("#1e1b4b");
  const [themeTab, setThemeTab] = useState<"preset" | "custom">("preset");

  function applyTheme(colors: ThemePreset["colors"]) {
    const root = document.documentElement;
    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--primary-foreground", "oklch(0.98 0 0)");
    root.style.setProperty("--ring", colors.primary);
    root.style.setProperty("--foreground", colors.foreground);
    root.style.setProperty("--muted-foreground", colors.mutedForeground);
    root.style.setProperty("--accent", colors.accent);
    root.style.setProperty("--accent-foreground", colors.foreground);
    root.style.setProperty("--muted", colors.accent);
    root.style.setProperty("--card", colors.card);
    root.style.setProperty("--popover", colors.card);
    root.style.setProperty("--popover-foreground", colors.foreground);
    root.style.setProperty("--card-foreground", colors.foreground);
    root.style.setProperty("--secondary", colors.accent);
    root.style.setProperty("--secondary-foreground", colors.foreground);
    root.style.setProperty("--background", colors.background);
    root.style.setProperty("--border", colors.border);
    root.style.setProperty("--input", colors.border);
  }

  function hexToOklch(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    // Approximate oklch from HSL
    const oklchL = 0.18 + l * 0.78;
    const oklchC = s * 0.22;
    const oklchH = h * 360;
    return `oklch(${oklchL.toFixed(3)} ${oklchC.toFixed(3)} ${oklchH.toFixed(1)})`;
  }

  function adjustOklchLightness(oklch: string, delta: number, max: number): string {
    const match = oklch.match(/oklch\(([\d.]+)/);
    if (!match) return oklch;
    const l = parseFloat(match[1]);
    return oklch.replace(/oklch\([\d.]+/, "oklch(" + Math.min(max, l + delta).toFixed(3));
  }

  function getOklchHue(oklch: string): string {
    const parts = oklch.split(" ");
    return parts[parts.length - 1];
  }

  function saveTheme(presetId: string, colors: ThemePreset["colors"]) {
    setThemePreset(presetId);
    localStorage.setItem("nav-theme-preset", presetId);
    localStorage.setItem("nav-theme-colors", JSON.stringify(colors));
    applyTheme(colors);
  }

  // Category right-click context menu
  const [catMenu, setCatMenu] = useState<{ id: string; x: number; y: number } | null>(null);

  // Link right-click context menu
  const [linkMenu, setLinkMenu] = useState<{ id: string; x: number; y: number } | null>(null);

  // Blank area right-click menu (add link)
  const [blankMenu, setBlankMenu] = useState<{ x: number; y: number } | null>(null);

  // Category drag state
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const [dragEnding, setDragEnding] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const itemHeight = useRef(56);
  const startPointerY = useRef(0);

  // Link drag state
  const [linkDragIdx, setLinkDragIdx] = useState<number | null>(null);
  const [linkDropIdx, setLinkDropIdx] = useState<number | null>(null);
  const [linkDragDeltaX, setLinkDragDeltaX] = useState(0);
  const [linkDragDeltaY, setLinkDragDeltaY] = useState(0);
  const linkGridRef = useRef<HTMLDivElement>(null);
  const linkItemWidth = useRef(100);
  const linkItemHeight = useRef(100);
  const linkStartPointerX = useRef(0);
  const linkStartPointerY = useRef(0);
  const linkCols = useRef(5);
  const linkJustDragged = useRef(false);

  useEffect(() => {
    function updateTime() {
      setTimeDisplay({
        time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
        date: new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" }),
      });
    }
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Load wallpaper from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("wallpaper");
    if (saved) setWallpaper(saved);
  }, []);

  // Load theme from localStorage
  useEffect(() => {
    const presetId = localStorage.getItem("nav-theme-preset");
    const savedColors = localStorage.getItem("nav-theme-colors");
    if (presetId && savedColors) {
      try {
        const colors = JSON.parse(savedColors);
        setThemePreset(presetId);
        applyTheme(colors);
      } catch {}
    } else {
      // Apply default dark theme for wallpaper compatibility
      applyTheme(THEME_PRESETS[0].colors);
    }
  }, []);

  // Load online wallpapers when dialog opens
  const loadOnlineWallpapers = useCallback(async (page: number) => {
    setWallpaperLoading(true);
    try {
      const res = await fetch(`/api/wallpapers?page=${page}&size=20`);
      if (res.ok) {
        const data = await res.json();
        setOnlineWallpapers(data.data);
        setWallpaperTotalPages(data.totalPages);
        setWallpaperPage(page);
      }
    } catch {
      // ignore
    } finally {
      setWallpaperLoading(false);
    }
  }, []);

  useEffect(() => {
    if (wallpaperDialogOpen && wallpaperTab === "online") {
      loadOnlineWallpapers(1);
    }
  }, [wallpaperDialogOpen, wallpaperTab, loadOnlineWallpapers]);

  // Update sidebar slider position
  useEffect(() => {
    if (!listRef.current || !activeCategoryId) return;
    const el = listRef.current.querySelector(`[data-active-cat="${activeCategoryId}"]`);
    if (el) setSliderY((el as HTMLElement).offsetTop - listRef.current.offsetTop);
  }, [activeCategoryId, categories]);

  // Close context menus on any click
  useEffect(() => {
    if (!catMenu && !linkMenu && !blankMenu) return;
    function close() {
      setCatMenu(null);
      setLinkMenu(null);
      setBlankMenu(null);
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [catMenu, linkMenu, blankMenu]);

  // ── Category drag ──
  function handlePointerDown(idx: number, e: React.PointerEvent) {
    if (e.button !== 0) return;
    if (categories[idx]?.isFixed) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    if (listRef.current) {
      const el = listRef.current.querySelector(`[data-cat-idx="${idx}"]`);
      if (el) itemHeight.current = (el as HTMLElement).offsetHeight;
    }
    startPointerY.current = e.clientY;
    setDragIdx(idx);
    setDropIdx(idx);
    setDragDeltaY(0);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (dragIdx === null) return;
    const deltaY = e.clientY - startPointerY.current;
    setDragDeltaY(deltaY);
    const h = itemHeight.current;
    const offset = Math.round(deltaY / h);
    const newDrop = Math.max(0, Math.min(categories.length - 1, dragIdx + offset));
    if (newDrop !== dropIdx) setDropIdx(newDrop);
  }

  function handlePointerUp() {
    if (dragIdx === null) return;
    const from = dragIdx;
    const to = dropIdx;
    setDragEnding(true);
    setDragIdx(null);
    setDropIdx(null);
    setDragDeltaY(0);
    if (to !== null && from !== to) {
      const reordered = [...categories];
      const [moved] = reordered.splice(from, 1);
      reordered.splice(to, 0, moved);
      saveCategoryOrder(reordered);
    }
    setTimeout(() => setDragEnding(false), 0);
  }

  // ── Link drag ──
  function handleLinkPointerDown(idx: number, e: React.PointerEvent) {
    if (e.button !== 0) return;
    const links = searchQuery ? globalFiltered : filteredLinks;
    if (links[idx]?.isFixed) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    // Measure link item dimensions and column count from DOM
    if (linkGridRef.current) {
      const el = linkGridRef.current.querySelector(`[data-link-idx="${idx}"]`);
      if (el) {
        linkItemWidth.current = (el as HTMLElement).offsetWidth;
        linkItemHeight.current = (el as HTMLElement).offsetHeight;
      }
      const firstRow = linkGridRef.current.querySelectorAll("[data-link-idx]");
      let cols = 0;
      firstRow.forEach((item) => {
        const i = parseInt((item as HTMLElement).dataset.linkIdx ?? "0");
        if (i < 20) {
          const rect = item.getBoundingClientRect();
          if (cols === 0 || Math.abs(rect.top - firstRow[0].getBoundingClientRect().top) < 5) {
            cols++;
          }
        }
      });
      if (cols > 0) linkCols.current = cols;
    }
    linkStartPointerX.current = e.clientX;
    linkStartPointerY.current = e.clientY;
    setLinkDragIdx(idx);
    setLinkDropIdx(idx);
    setLinkDragDeltaX(0);
    setLinkDragDeltaY(0);
  }

  function handleLinkPointerMove(e: React.PointerEvent) {
    if (linkDragIdx === null) return;
    const deltaX = e.clientX - linkStartPointerX.current;
    const deltaY = e.clientY - linkStartPointerY.current;
    setLinkDragDeltaX(deltaX);
    setLinkDragDeltaY(deltaY);

    const w = linkItemWidth.current + 4; // gap-1 = 4px
    const h = linkItemHeight.current + 4;
    const colOffset = Math.round(deltaX / w);
    const rowOffset = Math.round(deltaY / h);
    const totalOffset = rowOffset * linkCols.current + colOffset;

    const links = currentLinks();
    const newDrop = Math.max(0, Math.min(links.length - 1, linkDragIdx + totalOffset));
    if (newDrop !== linkDropIdx) setLinkDropIdx(newDrop);
  }

  function handleLinkPointerUp() {
    if (linkDragIdx === null) return;
    const from = linkDragIdx;
    const to = linkDropIdx;
    setDragEnding(true);
    setLinkDragIdx(null);
    setLinkDropIdx(null);
    setLinkDragDeltaX(0);
    setLinkDragDeltaY(0);
    if (to !== null && from !== to) {
      linkJustDragged.current = true;
      const catId = activeCategoryId;
      if (catId) {
        const cat = categories.find((c) => c.id === catId);
        if (cat) {
          const reordered = [...cat.links];
          const [moved] = reordered.splice(from, 1);
          reordered.splice(to, 0, moved);
          saveLinkOrder(catId, reordered);
        }
      }
    }
    setTimeout(() => setDragEnding(false), 0);
  }

  function currentLinks(): UserLink[] {
    return searchQuery ? globalFiltered : filteredLinks;
  }

  function getLinkTranslate(idx: number): { x: number; y: number } {
    if (linkDragIdx === null || linkDropIdx === null) return { x: 0, y: 0 };
    if (idx === linkDragIdx) return { x: 0, y: 0 };

    const w = linkItemWidth.current + 4;
    const h = linkItemHeight.current + 4;
    const cols = linkCols.current;

    if (linkDragIdx < linkDropIdx) {
      if (idx > linkDragIdx && idx <= linkDropIdx) {
        const fromRow = Math.floor(idx / cols);
        const fromCol = idx % cols;
        const targetIdx = idx - 1;
        const targetRow = Math.floor(targetIdx / cols);
        const targetCol = targetIdx % cols;
        return {
          x: (targetCol - fromCol) * w,
          y: (targetRow - fromRow) * h,
        };
      }
    } else if (linkDragIdx > linkDropIdx) {
      if (idx >= linkDropIdx && idx < linkDragIdx) {
        const fromRow = Math.floor(idx / cols);
        const fromCol = idx % cols;
        const targetIdx = idx + 1;
        const targetRow = Math.floor(targetIdx / cols);
        const targetCol = targetIdx % cols;
        return {
          x: (targetCol - fromCol) * w,
          y: (targetRow - fromRow) * h,
        };
      }
    }
    return { x: 0, y: 0 };
  }

  const refreshData = useCallback(async () => {
    const [userCatsRes, userLinksRes, fixedRes] = await Promise.all([
      fetch("/api/user/categories"),
      fetch("/api/user/links"),
      fetch("/api/fixed-nav"),
    ]);
    if (!userCatsRes.ok || !userLinksRes.ok) return;

    const cats = (await userCatsRes.json()).data;
    const links = (await userLinksRes.json()).data;
    const userCategories = cats.map((cat: UserCategory) => ({
      ...cat,
      links: links.filter((l: UserLink) => l.categoryId === cat.id),
    }));

    if (fixedRes.ok) {
      const fixed = (await fixedRes.json()).data;
      const fixedCategories = fixed.categories.map((cat: UserCategory) => ({
        ...cat,
        links: fixed.links.filter((l: UserLink) => l.categoryId === cat.id),
      }));
      setCategories([...fixedCategories, ...userCategories]);
    } else {
      setCategories(userCategories);
    }
  }, []);

  const activeCategory = categories.find((c) => c.id === activeCategoryId);

  const filteredLinks = activeCategory
    ? activeCategory.links.filter(
        (link) =>
          !searchQuery ||
          link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (link.description?.toLowerCase() ?? "").includes(searchQuery.toLowerCase())
      )
    : [];

  const allLinks = categories.flatMap((c) => c.links);
  const globalFiltered = searchQuery
    ? allLinks.filter(
        (link) =>
          link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (link.description?.toLowerCase() ?? "").includes(searchQuery.toLowerCase())
      )
    : [];

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.type === "category"
          ? `/api/user/categories/${deleteTarget.id}`
          : `/api/user/links/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        toast.success(deleteTarget.type === "category" ? "分类已删除" : "链接已删除");
        if (deleteTarget.type === "category" && activeCategoryId === deleteTarget.id) {
          const remaining = categories.filter((c) => c.id !== deleteTarget.id);
          setActiveCategoryId(remaining[0]?.id ?? null);
        }
        await refreshData();
      } else {
        toast.error("删除失败");
      }
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
      setDeleteTarget(null);
    }
  }

  async function saveCategoryOrder(reordered: UserCategory[]) {
    setCategories(reordered);
    await Promise.all(
      reordered.map((cat, i) =>
        fetch(`/api/user/categories/${cat.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sort: i }),
        })
      )
    );
  }

  async function saveLinkOrder(categoryId: string, reordered: UserLink[]) {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, links: reordered } : cat
      )
    );
    await Promise.all(
      reordered.map((link, i) =>
        fetch(`/api/user/links/${link.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sort: i }),
        })
      )
    );
  }

  function getItemTranslate(idx: number): number {
    if (dragIdx === null || dropIdx === null) return 0;
    if (idx === dragIdx) return 0;
    const h = itemHeight.current;
    if (dragIdx < dropIdx) {
      if (idx > dragIdx && idx <= dropIdx) return -h;
    } else if (dragIdx > dropIdx) {
      if (idx >= dropIdx && idx < dragIdx) return h;
    }
    return 0;
  }

  return (
    <div
      className="min-h-screen select-none"
      style={wallpaper ? {
        background: wallpaper.startsWith("http") ? `url(${wallpaper}) center/cover no-repeat` : wallpaper,
      } : undefined}
      onWheel={(e) => {
        if (searchQuery || categories.length < 2) return;
        if (linkDragIdx !== null || dragIdx !== null) return;
        if (categoryDialogOpen || linkDialogOpen || wallpaperDialogOpen || themeDialogOpen || profileDialogOpen) return;
        const now = Date.now();
        if (now - lastWheelSwitch.current < 200) return;
        if (Math.abs(e.deltaY) < 30) return;
        const curIdx = categories.findIndex((c) => c.id === activeCategoryId);
        if (curIdx < 0) return;
        const dir = e.deltaY > 0 ? 1 : -1;
        const len = categories.length;
        const nextIdx = (curIdx + dir + len) % len;
        lastWheelSwitch.current = now;
        setSwitchDir(dir);
        setActiveCategoryId(categories[nextIdx].id);
        setSearchQuery("");
      }}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("[data-link-item],[data-cat-item]")) return;
        e.preventDefault();
        setBlankMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Top bar */}
      <header className={"sticky top-0 z-50 border-b backdrop-blur-xl " + (wallpaper ? "bg-black/30 border-white/8" : "bg-background/80")}>
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 lg:px-8">
          <Link
            href="/public-nav"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <Compass className="h-4 w-4" />
            <span className="hidden sm:inline">发现</span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
              周
            </div>
            <span className="text-sm font-semibold">我的导航</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索我的导航..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-8 bg-muted/40 border-transparent focus-visible:border-primary/20 text-sm"
              />
            </div>
          </div>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="relative flex h-8 w-8 items-center justify-center rounded-full ring-offset-background transition-all hover:ring-2 hover:ring-primary/20">
              <Avatar className="h-8 w-8 ring-2 ring-background">
                <AvatarImage src={user.image ?? ""} alt={user.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {user.name?.[0]?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-popover text-popover-foreground">
              <div className="flex items-center gap-2.5 p-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.image ?? ""} alt={user.name} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                    {user.name?.[0]?.toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-0.5 min-w-0">
                  <p className="text-sm font-medium leading-none truncate text-popover-foreground">{user.name}</p>
                  <p className="text-xs leading-none truncate text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href="/public-nav" />} className="py-1.5">
                <Compass className="h-3.5 w-3.5 mr-2" />
                公共导航
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => { setProfileName(user.name); setProfileDialogOpen(true); }}
                className="py-1.5"
              >
                <Settings className="h-3.5 w-3.5 mr-2" />
                个人设置
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setHelpDialogOpen(true)}
                className="py-1.5"
              >
                <CircleHelp className="h-3.5 w-3.5 mr-2" />
                帮助
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => signOut({ callbackUrl: "/" })}
                className="py-1.5 text-destructive focus:text-destructive"
              >
                <LogOut className="h-3.5 w-3.5 mr-2" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex">
        {/* Left sidebar — flush to edge, icon-only */}
        <aside className={"fixed left-0 top-14 bottom-0 z-40 flex flex-col w-16 backdrop-blur-xl border-r " + (wallpaper ? "bg-black/30 border-white/8" : "bg-background/50")}>
          <div
            ref={listRef}
            className="flex-1 flex flex-col items-center overflow-y-auto py-2 scrollbar-none relative"
          >
            {/* Slider indicator */}
            {categories.length > 0 && activeCategoryId && (
              <div
                className="absolute left-1 right-1 rounded-lg bg-accent transition-all duration-200 ease-out"
                style={{
                  top: sliderY,
                  height: "56px",
                }}
              />
            )}
            {categories.map((cat, idx) => {
              const color = catColors[idx % catColors.length];
              const Icon = iconMap[cat.icon ?? ""] ?? Zap;
              const isActive = activeCategoryId === cat.id;
              const isDragItem = dragIdx === idx;
              const translate = isDragItem ? dragDeltaY : getItemTranslate(idx);
              return (
                <button
                  key={cat.id}
                  data-cat-item
                  data-cat-idx={idx}
                  data-active-cat={isActive ? cat.id : undefined}
                  onPointerDown={(e) => handlePointerDown(idx, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onClick={() => {
                    if (dragIdx === null) {
                      setSwitchDir(0);
                      setActiveCategoryId(cat.id);
                      setSearchQuery("");
                    }
                  }}
                  onContextMenu={(e) => {
                    if (dragIdx !== null) return;
                    e.preventDefault();
                    setCatMenu({ id: cat.id, x: e.clientX, y: e.clientY });
                  }}
                  title={cat.name}
                  style={{
                    transform: `translateY(${translate}px)${isDragItem ? " scale(1.08)" : ""}`,
                    transition: (isDragItem || dragEnding) ? "transform 0ms" : "transform 200ms cubic-bezier(0.2, 0, 0, 1)",
                    zIndex: isDragItem ? 50 : undefined,
                    boxShadow: isDragItem ? "0 8px 25px -5px rgba(0,0,0,0.2)" : undefined,
                    opacity: isDragItem ? 0.9 : 1,
                    borderRadius: isDragItem ? "8px" : undefined,
                    overflow: isDragItem ? "hidden" : undefined,
                  }}
                  className={
                    "flex flex-col items-center gap-1 w-full py-2 px-1 relative z-10 " +
                    "select-none touch-none " +
                    (isActive ? "text-accent-foreground" : "text-muted-foreground hover:text-foreground")
                  }
                >
                  <span
                    className={"flex h-8 w-8 items-center justify-center rounded-lg text-white " + color}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] leading-tight truncate w-full text-center">
                    {cat.name.length > 3 ? cat.name.slice(0, 3) : cat.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add category */}
          <div className="py-2 border-t flex flex-col items-center">
            <button
              onClick={() => { setEditingCategory(null); setCategoryDialogOpen(true); }}
              className="flex flex-col items-center gap-1 py-1.5 px-1 text-muted-foreground/40 hover:text-foreground transition-colors"
              title="添加分类"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-muted-foreground/25">
                <Plus className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main
          className="flex-1 ml-16 px-6 lg:px-10 py-6"
        >
          {/* Clock */}
          <div className="mb-8 text-center">
            <p className={"text-4xl font-bold tracking-tight tabular-nums " + (wallpaper ? "text-foreground" : "")}>{timeDisplay.time}</p>
            <p className={"mt-1 text-sm " + (wallpaper ? "text-muted-foreground" : "text-muted-foreground")}>{timeDisplay.date}</p>
          </div>

          <div
            ref={linkGridRef}
            key={activeCategoryId}
            className="animate-in fade-in-0 duration-200 ease-out"
            style={{
              "--tw-enter-translate-y": switchDir !== 0 ? `${switchDir * -24}px` : "0px",
            } as React.CSSProperties}
          >
            {/* Category title */}
            {activeCategory && !searchQuery && (
              <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground">{activeCategory.name}</h2>
              </div>
            )}

            {/* Search results */}
            {searchQuery && (
              <div className="mb-4">
                <p className="text-sm text-muted-foreground">
                  搜索 &quot;{searchQuery}&quot; 找到{" "}
                  <span className="font-semibold text-foreground">{globalFiltered.length}</span> 个链接
                </p>
              </div>
            )}

            {/* Link grid */}
            <div className="flex flex-wrap gap-1">
            {(searchQuery ? globalFiltered : filteredLinks).map((link, idx) => {
              const favicon = getFaviconUrl(link.url);
              const isDragItem = linkDragIdx === idx;
              const { x: tx, y: ty } = isDragItem
                ? { x: linkDragDeltaX, y: linkDragDeltaY }
                : getLinkTranslate(idx);
              return (
                <div
                  key={link.id}
                  data-link-item
                  data-link-idx={idx}
                  className="relative w-18 h-18"
                  style={{
                    transform: `translate(${tx}px, ${ty}px)${isDragItem ? " scale(1.08)" : ""}`,
                    transition: (isDragItem || dragEnding) ? "transform 0ms" : "transform 200ms cubic-bezier(0.2, 0, 0, 1)",
                    zIndex: isDragItem ? 50 : undefined,
                    boxShadow: isDragItem ? "0 8px 25px -5px rgba(0,0,0,0.2)" : undefined,
                    opacity: isDragItem ? 0.9 : 1,
                    overflow: "hidden",
                    borderRadius: "8px",
                    background: isDragItem ? "var(--background)" : undefined,
                  }}
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={"flex flex-col items-center justify-center gap-0.5 rounded-lg w-full h-full transition-all select-none " + (wallpaper ? "hover:bg-white/8" : "hover:bg-white/8")}
                    draggable={false}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.preventDefault();
                      handleLinkPointerDown(idx, e);
                    }}
                    onPointerMove={handleLinkPointerMove}
                    onPointerUp={handleLinkPointerUp}
                    onPointerCancel={handleLinkPointerUp}
                    onClick={(e) => {
                      if (linkJustDragged.current) {
                        e.preventDefault();
                        linkJustDragged.current = false;
                      }
                    }}
                    onDragStart={(e) => e.preventDefault()}
                    onContextMenu={(e) => {
                      if (linkDragIdx !== null) return;
                      e.preventDefault();
                      e.stopPropagation();
                      setLinkMenu({ id: link.id, x: e.clientX, y: e.clientY });
                    }}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg shadow-sm select-none touch-none bg-muted">
                      {favicon ? (
                        <img src={favicon} alt="" className="h-4.5 w-4.5 rounded" loading="lazy" />
                      ) : (
                        <span className="text-base font-bold text-muted-foreground">{link.title[0]}</span>
                      )}
                    </div>
                    <span className="text-xs truncate w-full text-center leading-tight text-foreground">
                      {link.title}
                    </span>
                  </a>
                </div>
              );
            })}
          </div>

          {/* Empty: no categories */}
          {categories.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-sm text-muted-foreground">点击左侧 + 创建你的第一个分类</p>
            </div>
          )}

          {/* Empty: category has no links */}
          {categories.length > 0 && filteredLinks.length === 0 && !searchQuery && activeCategory && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <ExternalLink className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-foreground">这个分类还没有链接</h3>
              <p className="mt-1 text-xs text-muted-foreground max-w-xs">
                右键空白处添加链接，或去公共导航右键收藏工具
              </p>
              <div className="mt-3">
                <Link href="/public-nav">
                  <Button variant="outline" size="sm">
                    浏览公共导航
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* Empty: search no results */}
          {searchQuery && globalFiltered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Search className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-foreground">没有找到匹配的链接</h3>
              <p className="mt-1 text-xs text-muted-foreground">试试换个关键词</p>
            </div>
          )}
          </div>
        </main>
      </div>

      {/* Category right-click context menu */}
      {catMenu && (
        <div
          className="fixed z-100 min-w-36 rounded-lg border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{ left: catMenu.x, top: catMenu.y }}
        >
          {!(categories.find((c) => c.id === catMenu.id)?.isFixed) && (
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              onClick={() => {
                const cat = categories.find((c) => c.id === catMenu.id);
                if (cat) { setEditingCategory(cat); setCategoryDialogOpen(true); }
                setCatMenu(null);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              编辑分类
            </button>
          )}
          {!(categories.find((c) => c.id === catMenu.id)?.isFixed) && (
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              onClick={() => {
                setDeleteTarget({ type: "category", id: catMenu.id });
                setDeleteConfirmOpen(true);
                setCatMenu(null);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              删除分类
            </button>
          )}
          {categories.find((c) => c.id === catMenu.id)?.isFixed && (
            <div className="px-3 py-2 text-sm text-muted-foreground">固定分类</div>
          )}
        </div>
      )}

      {/* Link right-click context menu */}
      {linkMenu && (
        <div
          className="fixed z-100 min-w-36 rounded-lg border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{ left: linkMenu.x, top: linkMenu.y }}
        >
          {!(allLinks.find((l) => l.id === linkMenu.id)?.isFixed) && (
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              onClick={() => {
                const link = allLinks.find((l) => l.id === linkMenu.id);
                if (link) { setEditingLink(link); setLinkDialogOpen(true); }
                setLinkMenu(null);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              编辑链接
            </button>
          )}
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
            onClick={() => {
              const link = allLinks.find((l) => l.id === linkMenu.id);
              if (link) window.open(link.url, "_blank", "noopener,noreferrer");
              setLinkMenu(null);
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            打开链接
          </button>
          {!(allLinks.find((l) => l.id === linkMenu.id)?.isFixed) && (
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              onClick={() => {
                setDeleteTarget({ type: "link", id: linkMenu.id });
                setDeleteConfirmOpen(true);
                setLinkMenu(null);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              删除链接
            </button>
          )}
        </div>
      )}

      {/* Blank area right-click menu */}
      {blankMenu && (
        <div
          className="fixed z-100 min-w-36 rounded-lg border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{ left: blankMenu.x, top: blankMenu.y }}
        >
          {activeCategory && !searchQuery && (
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              onClick={() => {
                setEditingLink(null);
                setLinkDialogOpen(true);
                setBlankMenu(null);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              添加链接
            </button>
          )}
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
            onClick={() => {
              setWallpaperDialogOpen(true);
              setBlankMenu(null);
            }}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            切换壁纸
          </button>
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
            onClick={() => {
              setThemeDialogOpen(true);
              setBlankMenu(null);
            }}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            切换主题
          </button>
        </div>
      )}

      {/* Dialogs */}
      <UserCategoryFormDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        category={editingCategory}
        onSuccess={refreshData}
      />
      <UserLinkFormDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        link={editingLink}
        categories={categories}
        defaultCategoryId={activeCategoryId}
        onSuccess={refreshData}
      />

      {/* Wallpaper picker */}
      <Dialog open={wallpaperDialogOpen} onOpenChange={setWallpaperDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>选择壁纸</DialogTitle>
          </DialogHeader>

          {/* Tab switcher */}
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            <button
              onClick={() => setWallpaperTab("online")}
              className={"flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all " + (wallpaperTab === "online" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              在线壁纸
            </button>
            <button
              onClick={() => setWallpaperTab("preset")}
              className={"flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all " + (wallpaperTab === "preset" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              预设渐变
            </button>
            <button
              onClick={() => setWallpaperTab("custom")}
              className={"flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all " + (wallpaperTab === "custom" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              自定义
            </button>
          </div>

          {/* Online wallpapers tab */}
          {wallpaperTab === "online" && (
            <div className="flex-1 min-h-0 overflow-y-auto">
              {wallpaperLoading && onlineWallpapers.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {onlineWallpapers.map((wp) => (
                      <button
                        key={wp.id}
                        onClick={() => {
                          setWallpaper(wp.imageUrl);
                          localStorage.setItem("wallpaper", wp.imageUrl);
                          setWallpaperDialogOpen(false);
                        }}
                        className="group relative aspect-video rounded-lg overflow-hidden border-2 transition-all hover:scale-105"
                        style={{
                          borderColor: wallpaper === wp.imageUrl ? "var(--primary)" : "var(--border)",
                          boxShadow: wallpaper === wp.imageUrl ? "0 0 0 2px var(--primary / 0.3)" : undefined,
                        }}
                      >
                        <img
                          src={wp.imageUrl}
                          alt={wp.title ?? ""}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                  {/* Pagination */}
                  {wallpaperTotalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={wallpaperPage <= 1 || wallpaperLoading}
                        onClick={() => loadOnlineWallpapers(wallpaperPage - 1)}
                      >
                        上一页
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        {wallpaperPage} / {wallpaperTotalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={wallpaperPage >= wallpaperTotalPages || wallpaperLoading}
                        onClick={() => loadOnlineWallpapers(wallpaperPage + 1)}
                      >
                        下一页
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Preset gradients tab */}
          {wallpaperTab === "preset" && (
            <div className="grid grid-cols-5 gap-2 py-2">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => {
                    setWallpaper(wp.css);
                    localStorage.setItem("wallpaper", wp.css);
                    setWallpaperDialogOpen(false);
                  }}
                  className="group relative flex flex-col items-center gap-1"
                >
                  <span
                    className={
                      "h-12 w-full rounded-lg border-2 transition-all " +
                      (wallpaper === wp.css ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50")
                    }
                    style={wp.css ? {
                      background: wp.css.startsWith("http") ? `url(${wp.css}) center/cover` : wp.css,
                    } : undefined}
                  >
                    {!wp.css && <span className="flex h-full w-full items-center justify-center text-xs text-muted-foreground bg-background">无</span>}
                  </span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">{wp.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Custom URL tab */}
          {wallpaperTab === "custom" && (
            <div className="space-y-3 py-2">
              <label className="text-sm font-medium">自定义壁纸 URL</label>
              <div className="flex gap-2">
                <Input
                  value={customWallpaperUrl}
                  onChange={(e) => setCustomWallpaperUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1"
                />
                <Button
                  size="sm"
                  disabled={!customWallpaperUrl.trim()}
                  onClick={() => {
                    const url = customWallpaperUrl.trim();
                    setWallpaper(url);
                    localStorage.setItem("wallpaper", url);
                    setWallpaperDialogOpen(false);
                  }}
                >
                  应用
                </Button>
              </div>
            </div>
          )}

          {wallpaper && (
            <div className="flex justify-end border-t pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setWallpaper("");
                  setCustomWallpaperUrl("");
                  localStorage.removeItem("wallpaper");
                  setWallpaperDialogOpen(false);
                }}
              >
                恢复默认
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Theme picker */}
      <Dialog open={themeDialogOpen} onOpenChange={setThemeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>选择主题</DialogTitle>
          </DialogHeader>

          {/* Tab switcher */}
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            <button
              onClick={() => setThemeTab('preset')}
              className={"flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all " + (themeTab === 'preset' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')}
            >
              预设主题
            </button>
            <button
              onClick={() => setThemeTab('custom')}
              className={"flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all " + (themeTab === 'custom' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')}
            >
              自定义
            </button>
          </div>

          {themeTab === 'preset' && (
            <div className="grid grid-cols-4 gap-2">
              {THEME_PRESETS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => saveTheme(t.id, t.colors)}
                  className="group relative flex flex-col items-center gap-1.5"
                >
                  <span
                    className={
                      "h-14 w-full rounded-xl border-2 transition-all flex items-center justify-center " +
                      (themePreset === t.id ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50")
                    }
                    style={{ background: t.colors.card }}
                  >
                    <span
                      className="h-6 w-6 rounded-full"
                      style={{ background: t.colors.primary }}
                    />
                  </span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">{t.label}</span>
                </button>
              ))}
            </div>
          )}

          {themeTab === 'custom' && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">主题色</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customPrimary}
                    onChange={(e) => setCustomPrimary(e.target.value)}
                    className="h-9 w-14 rounded-md border cursor-pointer"
                  />
                  <Input
                    value={customPrimary}
                    onChange={(e) => setCustomPrimary(e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#6366f1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">文字颜色</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customForeground}
                    onChange={(e) => setCustomForeground(e.target.value)}
                    className="h-9 w-14 rounded-md border cursor-pointer"
                  />
                  <Input
                    value={customForeground}
                    onChange={(e) => setCustomForeground(e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#1e1b4b"
                  />
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  const primaryOklch = hexToOklch(customPrimary);
                  const foregroundOklch = hexToOklch(customForeground);
                  saveTheme('custom', {
                    primary: primaryOklch,
                    foreground: foregroundOklch,
                    mutedForeground: adjustOklchLightness(foregroundOklch, 0.35, 0.7),
                    accent: adjustOklchLightness(primaryOklch, 0.42, 0.95),
                    card: 'oklch(0.98 0.005 ' + getOklchHue(primaryOklch),
                    background: 'oklch(0.982 0.005 ' + getOklchHue(primaryOklch),
                    border: 'oklch(0.91 0.01 ' + getOklchHue(primaryOklch),
                  });
                  setThemeDialogOpen(false);
                }}
              >
                应用主题
              </Button>
            </div>
          )}

          {themePreset !== 'default' && (
            <div className="flex justify-end border-t pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const def = THEME_PRESETS[0];
                  saveTheme('default', def.colors);
                  setThemeDialogOpen(false);
                }}
              >
                恢复默认
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      {/* Profile settings dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>个人设置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">邮箱</label>
              <Input value={user.email} disabled className="bg-muted/50" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">用户名</label>
              <Input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="输入用户名"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setProfileDialogOpen(false)}>取消</Button>
              <Button
                size="sm"
                disabled={!profileName.trim() || profileSaving}
                onClick={async () => {
                  if (!profileName.trim()) return;
                  setProfileSaving(true);
                  try {
                    const res = await fetch("/api/admin/profile", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: profileName.trim() }),
                    });
                    if (!res.ok) {
                      const d = await res.json().catch(() => null);
                      throw new Error(d?.error ?? "更新失败");
                    }
                    toast.success("更新成功");
                    setProfileDialogOpen(false);
                    refreshData();
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "更新失败");
                  } finally {
                    setProfileSaving(false);
                  }
                }}
              >
                {profileSaving && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
                保存修改
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Help dialog */}
      <Dialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
          <div className="bg-primary/8 px-6 py-5 border-b border-border/50">
            <h2 className="text-lg font-semibold tracking-tight">使用帮助</h2>
            <p className="text-xs text-muted-foreground mt-1">快速上手周周导航</p>
          </div>
          <div className="px-6 py-4 space-y-4">
            {[
              { icon: "🖱️", title: "右键菜单", desc: "空白处右键可添加链接、切换壁纸和主题；在分类或链接上右键可编辑、删除" },
              { icon: "✋", title: "拖拽排序", desc: "长按并拖动分类图标或链接图标，即可自由调整排列顺序" },
              { icon: "🔄", title: "滚轮切换", desc: "在页面上滚动鼠标滚轮，可快速在分类之间来回切换" },
              { icon: "🎨", title: "壁纸与主题", desc: "支持在线壁纸和本地纯色背景，8 款预设主题和自定义配色" },
              { icon: "🔍", title: "全局搜索", desc: "顶部搜索框输入关键词，实时搜索所有分类下的链接" },
              { icon: "📌", title: "固定内容", desc: "带锁标识的分类由管理员统一管理，所有用户共享且不可修改" },
            ].map((item) => (
              <div key={item.title} className="flex gap-3 items-start">
                <span className="text-base mt-0.5 shrink-0">{item.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground leading-tight">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {deleteTarget?.type === "category"
              ? "删除分类将同时删除其中的所有链接，确定继续吗？"
              : "确定要删除这个链接吗？"}
          </p>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="ghost" size="sm" onClick={() => setDeleteConfirmOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
              删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
