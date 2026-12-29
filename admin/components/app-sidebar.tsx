
'use client';

import * as React from "react"
import { 
  LayoutDashboard, 
  Newspaper, 
  Settings, 
  Users, 
  Rss,
  Bell,
  LogOut,
  Minus, 
  Plus,
  ChevronDown,
  Search,
  GalleryVerticalEnd,
  ShoppingBag,
  Tag,
  FileText,
  Sparkles,
  MapPin,
  GraduationCap
} from "lucide-react"

import { SearchForm } from "@/components/search-form"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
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
} from "@/components/ui/sidebar"
import Link from 'next/link'
import { cn } from "@/lib/utils"

// This is the new structure inspired by sidebar-05 but with our application data
const data = {
  navMain: [
    {
      title: "المركزي",
      icon: LayoutDashboard,
      isActive: true,
      items: [
        {
          title: "نظرة عامة",
          url: "/",
        },
        {
          title: "التحليلات",
          url: "#",
        },
      ],
    },
    {
      title: "إدارة الأخبار",
      icon: Newspaper,
      items: [
        {
          title: "جميع الأخبار",
          url: "/news/items",
        },
        {
          title: "مصادر الأخبار",
          url: "/news/sources",
        },
      ],
    },
    {
      title: "الإشعارات والتنبيهات",
      icon: Bell,
      items: [
        {
          title: "إرسال إشعار عام",
          url: "/news/broadcast",
        },
        {
          title: "إعدادات العاجل",
          url: "/news/breaking-settings",
        },
        {
          title: "الأجهزة المسجلة",
          url: "/news/devices",
        },
      ],
    },
    {
      title: "خدمات شي ان",
      icon: ShoppingBag,
      items: [
        {
          title: "إدارة الطلبات",
          url: "/shein",
        },
        {
          title: "حالات الشحن",
          url: "/shein/statuses",
        },
      ],
    },
    {
      title: "متجر Sandryla",
      icon: ShoppingBag,
      items: [
        {
          title: "إدارة المنتجات",
          url: "/shein/sandryla/products",
        },
        {
          title: "إدارة التصنيفات",
          url: "/shein/sandryla/categories",
        },
        {
          title: "إدارة الطلبات",
          url: "/shein/sandryla/orders",
        },
        {
          title: "إعدادات المتجر",
          url: "/shein/sandryla/settings",
        },
      ],
    },
    {
      title: "الإعلانات المبوبة",
      icon: Tag,
      items: [
        {
          title: "إدارة الإعلانات",
          url: "/ads",
        },
        {
          title: "التصنيفات",
          url: "/ads/categories",
        },
        {
          title: "إنشاء ذكي (AI)",
          url: "/ads/ai",
        },
      ],
    },
    {
      title: "خدمات التعقيب",
      icon: FileText,
      items: [
        {
          title: "إدارة الخدمات",
          url: "/mueaqib",
        },
      ],
    },
    {
      title: "دليل الأماكن",
      icon: MapPin,
      items: [
        {
          title: "إدارة الأماكن",
          url: "/places",
        },
      ],
    },
    {
      title: "التعليم والمنح",
      icon: GraduationCap,
      items: [
        {
          title: "إدارة المنح الدراسية",
          url: "/learning",
        },
      ],
    },
    {
      title: "أكاديمية أبو يمن",
      icon: GraduationCap,
      items: [
        {
          title: "إدارة الأكاديمية (LMS)",
          url: "/lms",
        },
      ],
    },
    {
      title: "العروض والترويج",
      icon: Sparkles,
      items: [
        {
          title: "إدارة البنرات",
          url: "/promotions",
        },
      ],
    },
    {
      title: "إدارة المحتوى",
      icon: FileText,
      items: [
        {
          title: "المقالات والأخبار",
          url: "/posts",
        },
      ],
    },
    {
      title: "إدارة النظام",
      icon: Users,
      items: [
        {
          title: "إدارة المستخدمين",
          url: "/users",
        },
        {
          title: "الأدوار والصلاحيات",
          url: "/users/roles",
        },
      ],
    },
    {
      title: "الإعدادات",
      icon: Settings,
      items: [
        {
          title: "الشاشة الرئيسية للتطبيق",
          url: "/settings/home-screen",
        },
        {
          title: "إعدادات العاجل",
          url: "/news/breaking-settings",
        },
        {
          title: "تحديث التطبيق",
          url: "/settings/software-update",
        },
        {
          title: "إرسال إشعار عام",
          url: "/news/broadcast",
        },
      ],
    },
  ],
}

import { useRouter } from "next/navigation"
import { apiService } from "@/lib/api"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const router = useRouter();

  const handleLogout = async () => {
    await apiService.logout();
    router.push("/login");
  };

  return (
    <Sidebar side="right" collapsible="icon" className="border-border/50" {...props}>
      <SidebarHeader className="flex flex-col py-4 border-b border-border/50 bg-background/50 backdrop-blur-md">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" suppressHydrationWarning>
                <div className="flex aspect-square size-10 items-center justify-center rounded-xl emerald-gradient text-white shadow-lg shadow-primary/20">
                  <span className="font-bold text-lg">أب</span>
                </div>
                <div className="flex flex-col gap-0.5 leading-none mr-2">
                  <span className="font-black text-lg gradient-heading">أبو يمن</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">لوحة الإدارة</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-2 mt-4">
            <SearchForm />
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-2">
            القائمة الرئيسية
          </SidebarGroupLabel>
          <SidebarMenu>
            {data.navMain.map((item, index) => (
              <Collapsible
                key={item.title}
                defaultOpen={item.isActive}
                className="group/collapsible mb-1"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                        tooltip={item.title}
                        className="h-11 px-4 rounded-xl hover:bg-primary/10 hover:text-primary transition-all duration-200 group"
                    >
                      <item.icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                      <span className="font-semibold text-sm mr-2">{item.title}</span>
                      <ChevronDown className="mr-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  {item.items?.length ? (
                    <CollapsibleContent>
                      <SidebarMenuSub className="mr-4 border-r border-l-0 border-border/50 pr-4 pl-0 mt-1">
                        {item.items.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              className="h-9 hover:text-primary transition-colors"
                            >
                              <Link href={subItem.url} suppressHydrationWarning>
                                <span className="text-xs font-medium">{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  ) : null}
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-border/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              tooltip="تسجيل الخروج"
              className="h-11 px-4 rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all duration-200 group"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
              <span className="font-semibold text-sm mr-2">تسجيل الخروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
