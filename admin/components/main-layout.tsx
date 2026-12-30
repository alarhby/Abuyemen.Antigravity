"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Separator } from "@/components/ui/separator";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const ROUTE_TITLES: Record<string, string> = {
  "/": "نظرة عامة",
  "/news/items": "جميع الأخبار",
  "/news/sources": "مصادر الأخبار",
  "/news/breaking-settings": "إعدادات الأخبار العاجلة",
  "/news/broadcast": "إرسال إشعار عام",
  "/news/devices": "الأجهزة المسجلة",
  "/posts": "المقالات والمنشورات",
  "/promotions": "البنرات والعروض",
  "/shein": "طلبات شي إن",
  "/shein/statuses": "حالات الشحن",
  "/shein/sandryla/products": "إدارة المنتجات",
  "/shein/sandryla/categories": "تصنيفات المنتجات",
  "/shein/sandryla/orders": "طلبات المتجر",
  "/shein/sandryla/settings": "إعدادات المتجر",
  "/ads": "إدارة الإعلانات المبوبة",
  "/ads/categories": "تصنيفات الإعلانات",
  "/ads/ai": "إنشاء إعلان ذكي (AI)",
  "/mueaqib": "خدمات التعقيب",
  "/rafeeq": "رفيق (السفر والطرود)",
  "/places": "دليل الأماكن",
  "/learning": "المنح الدراسية",
  "/lms": "أكاديمية الدورات (LMS)",
  "/users": "إدارة المستخدمين",
  "/users/roles": "الأدوار والصلاحيات",
  "/settings/home-screen": "الشاشة الرئيسية للتطبيق",
  "/settings/software-update": "تحديث التطبيق",
};

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) {
    return <AuthGuard>{children}</AuthGuard>;
  }

  const pageTitle = ROUTE_TITLES[pathname] || "لوحة التحكم";

  return (
    <AuthGuard>
      <SidebarProvider suppressHydrationWarning>
        <AppSidebar />
        <main className="flex-1 relative min-w-0 bg-muted/20">
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-4 md:px-6 sticky top-0 bg-background/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-2.5">
              <SidebarTrigger className="hover:bg-emerald-500/10 transition-colors" />
              <Separator orientation="vertical" className="h-4" />
              <Breadcrumb>
                <BreadcrumbList suppressHydrationWarning>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink
                      asChild
                      suppressHydrationWarning
                      className="font-semibold text-emerald-600 dark:text-emerald-400"
                    >
                      <Link href="/">لوحة التحكم</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {pathname !== "/" && (
                    <>
                      <BreadcrumbSeparator className="hidden md:block" />
                      <BreadcrumbItem>
                        <BreadcrumbPage className="font-bold text-foreground">
                          {pageTitle}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex gap-1.5 text-xs">
                <Link href="/settings/home-screen">
                  <Home className="w-3.5 h-3.5 text-emerald-600" />
                  الشاشة الرئيسية
                </Link>
              </Button>
              <ModeToggle />
            </div>
          </header>
          <div className="p-4 md:p-8 animate-fade-in relative z-0 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </SidebarProvider>
    </AuthGuard>
  );
}
