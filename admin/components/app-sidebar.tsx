'use client';

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Settings,
  Users,
  Bell,
  LogOut,
  ChevronDown,
  Search,
  ShoppingBag,
  Tag,
  FileText,
  Sparkles,
  MapPin,
  GraduationCap,
  Home,
  Truck,
  Shield,
  SlidersHorizontal,
} from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { apiService } from "@/lib/api";

interface NavSubItem {
  title: string;
  url: string;
}

interface NavGroupItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavSubItem[];
}

interface NavSection {
  sectionLabel: string;
  groups: NavGroupItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    sectionLabel: "الرئيسية",
    groups: [
      {
        title: "لوحة التحكم",
        icon: LayoutDashboard,
        items: [{ title: "نظرة عامة وإحصائيات", url: "/" }],
      },
    ],
  },
  {
    sectionLabel: "الأخبار والمحتوى",
    groups: [
      {
        title: "إدارة الأخبار",
        icon: Newspaper,
        items: [
          { title: "جميع الأخبار", url: "/news/items" },
          { title: "مصادر الأخبار", url: "/news/sources" },
          { title: "إعدادات العاجل", url: "/news/breaking-settings" },
        ],
      },
      {
        title: "المحتوى والترويج",
        icon: Sparkles,
        items: [
          { title: "المقالات والمنشورات", url: "/posts" },
          { title: "البنرات والعروض", url: "/promotions" },
        ],
      },
    ],
  },
  {
    sectionLabel: "التجارة والإعلانات",
    groups: [
      {
        title: "المتجر والمنتجات",
        icon: ShoppingBag,
        items: [
          { title: "إدارة المنتجات", url: "/shein/sandryla/products" },
          { title: "تصنيفات المنتجات", url: "/shein/sandryla/categories" },
          { title: "طلبات المتجر", url: "/shein/sandryla/orders" },
          { title: "طلبات شي إن", url: "/shein" },
          { title: "حالات الشحن", url: "/shein/statuses" },
          { title: "إعدادات المتجر", url: "/shein/sandryla/settings" },
        ],
      },
      {
        title: "الإعلانات المبوبة",
        icon: Tag,
        items: [
          { title: "إدارة الإعلانات", url: "/ads" },
          { title: "تصنيفات الإعلانات", url: "/ads/categories" },
          { title: "إنشاء إعلان ذكي (AI)", url: "/ads/ai" },
        ],
      },
    ],
  },
  {
    sectionLabel: "الخدمات والتعليم",
    groups: [
      {
        title: "الخدمات المجتمعية",
        icon: Truck,
        items: [
          { title: "خدمات التعقيب", url: "/mueaqib" },
          { title: "رفيق (السفر والطرود)", url: "/rafeeq" },
          { title: "دليل الأماكن", url: "/places" },
        ],
      },
      {
        title: "التعليم والأكاديمية",
        icon: GraduationCap,
        items: [
          { title: "المنح الدراسية", url: "/learning" },
          { title: "أكاديمية الدورات (LMS)", url: "/lms" },
        ],
      },
    ],
  },
  {
    sectionLabel: "الإشعارات والنظام",
    groups: [
      {
        title: "الإشعارات والأجهزة",
        icon: Bell,
        items: [
          { title: "إرسال إشعار عام", url: "/news/broadcast" },
          { title: "الأجهزة المسجلة", url: "/news/devices" },
        ],
      },
      {
        title: "المستخدمون والصلاحيات",
        icon: Shield,
        items: [
          { title: "إدارة المستخدمين", url: "/users" },
          { title: "الأدوار والصلاحيات", url: "/users/roles" },
        ],
      },
      {
        title: "إعدادات التطبيق",
        icon: SlidersHorizontal,
        items: [
          { title: "الشاشة الرئيسية للتطبيق", url: "/settings/home-screen" },
          { title: "تحديث التطبيق (Android)", url: "/settings/software-update" },
        ],
      },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = React.useState("");

  const handleLogout = async () => {
    await apiService.logout();
    router.push("/login");
  };

  const normalizedQuery = search.trim().toLowerCase();

  const filteredSections = React.useMemo(() => {
    if (!normalizedQuery) return NAV_SECTIONS;
    return NAV_SECTIONS.map((section) => ({
      ...section,
      groups: section.groups
        .map((group) => {
          const groupMatches = group.title.toLowerCase().includes(normalizedQuery);
          const matchedItems = groupMatches
            ? group.items
            : group.items.filter((i) => i.title.toLowerCase().includes(normalizedQuery));
          return { ...group, items: matchedItems };
        })
        .filter((g) => g.items.length > 0),
    })).filter((s) => s.groups.length > 0);
  }, [normalizedQuery]);

  return (
    <Sidebar
      side="right"
      {...props}
      className="border-l border-border/50 bg-sidebar/95 backdrop-blur-xl"
    >
      <SidebarHeader className="p-4 border-b border-border/40 space-y-3">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Home className="size-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-base tracking-tight text-foreground">
              أبو يمن
            </span>
            <span className="text-[11px] text-muted-foreground font-medium">
              لوحة الإدارة المركزية
            </span>
          </div>
        </Link>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث سريع في القوائم..."
            className="h-8 pr-8 text-xs bg-muted/40 border-border/50 focus-visible:ring-emerald-500/30"
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2 space-y-1">
        {filteredSections.map((section) => (
          <SidebarGroup key={section.sectionLabel} className="py-1.5">
            <SidebarGroupLabel className="text-[11px] font-bold text-muted-foreground/80 px-3 mb-1">
              {section.sectionLabel}
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-0.5">
              {section.groups.map((group) => {
                const isGroupActive = group.items.some((item) =>
                  item.url === "/"
                    ? pathname === "/"
                    : pathname === item.url || pathname.startsWith(item.url + "/")
                );

                // Single-item groups render directly without extra collapse click
                if (group.items.length === 1) {
                  const only = group.items[0];
                  const active =
                    only.url === "/"
                      ? pathname === "/"
                      : pathname === only.url || pathname.startsWith(only.url + "/");
                  return (
                    <SidebarMenuItem key={group.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        className={cn(
                          "rounded-lg transition-all",
                          active &&
                            "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                        )}
                      >
                        <Link href={only.url} className="flex items-center gap-2.5">
                          <group.icon className="size-4 shrink-0" />
                          <span>{only.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <Collapsible
                    key={group.title}
                    defaultOpen={isGroupActive || Boolean(normalizedQuery)}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          className={cn(
                            "rounded-lg transition-all hover:bg-muted/70",
                            isGroupActive &&
                              "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold"
                          )}
                        >
                          <group.icon className="size-4 shrink-0" />
                          <span className="truncate">{group.title}</span>
                          <ChevronDown className="mr-auto size-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="mr-3 border-r border-border/50 pr-2 mt-1 space-y-0.5">
                          {group.items.map((item) => {
                            const active =
                              item.url === "/"
                                ? pathname === "/"
                                : pathname === item.url;
                            return (
                              <SidebarMenuSubItem key={item.url}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={active}
                                  className={cn(
                                    "rounded-md text-xs transition-colors",
                                    active
                                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold"
                                      : "text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  <Link href={item.url}>{item.title}</Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            );
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-border/40">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
            >
              <LogOut className="size-4" />
              <span className="font-semibold">تسجيل الخروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
