'use client';

import React, { useEffect, useState, useMemo, memo, lazy, Suspense } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Users,
  Newspaper,
  Tag,
  ShoppingBag,
  RefreshCw,
  Home,
  Bell,
  PlusCircle,
  Rss,
  CheckCircle2,
  ArrowUpLeft,
  ShieldCheck,
  Car,
} from "lucide-react";
import { apiService, API_URL, DashboardStats, User } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const DynamicChart = lazy(() => import('@/components/dashboard-chart'));

const StatCard = memo(({
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass,
  href,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  href: string;
}) => (
  <Link href={href} className="block group">
    <Card className="border-border/60 shadow-sm hover:shadow-md hover:border-emerald-500/40 transition-all h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-xl ${accentClass}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-extrabold tracking-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
          <span>{subtitle}</span>
          <ArrowUpLeft className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-emerald-600 transition-opacity" />
        </p>
      </CardContent>
    </Card>
  </Link>
));
StatCard.displayName = "StatCard";

const QUICK_ACTIONS = [
  {
    title: "الشاشة الرئيسية للتطبيق",
    desc: "تعيين وتفعيل صفحة البداية",
    href: "/settings/home-screen",
    icon: Home,
    color: "bg-[#00FEAD]/30 text-[#005C3C] dark:bg-[#005137] dark:text-[#85F8C4]",
  },
  {
    title: "إدارة المنتجات",
    desc: "إضافة وتعديل منتجات المتجر",
    href: "/shein/sandryla/products",
    icon: ShoppingBag,
    color: "bg-[#FFDBCE] text-[#370E00] dark:bg-[#7F2B00] dark:text-[#FFDBCE]",
  },
  {
    title: "الإعلانات المبوبة",
    desc: "مراجعة الإعلانات والتصنيفات",
    href: "/ads",
    icon: Tag,
    color: "bg-[#FF9198]/40 text-[#68001A] dark:bg-[#68001A] dark:text-[#FF9198]",
  },
  {
    title: "مصادر الأخبار",
    desc: "إدارة المصادر وجلب الأخبار",
    href: "/news/sources",
    icon: Rss,
    color: "bg-[#C4D0FF] text-[#003EA9] dark:bg-[#0053DB] dark:text-[#F8F7FF]",
  },
  {
    title: "إرسال إشعار عام",
    desc: "تنبيه فوري لمستخدمي الأندرويد",
    href: "/news/broadcast",
    icon: Bell,
    color: "bg-[#EADDFF] text-[#25005A] dark:bg-[#5A00C6] dark:text-[#EADDFF]",
  },
  {
    title: "المستخدمون والصلاحيات",
    desc: "إدارة الحسابات والمشرفين",
    href: "/users",
    icon: ShieldCheck,
    color: "bg-[#E2DFFF] text-[#0F0069] dark:bg-[#3323CC] dark:text-[#E2DFFF]",
  },
];

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-9 w-28" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-32 rounded-xl" />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-7">
      <Skeleton className="lg:col-span-4 h-[380px] rounded-xl" />
      <Skeleton className="lg:col-span-3 h-[380px] rounded-xl" />
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [homeScreenInfo, setHomeScreenInfo] = useState<{ enabled: boolean; route: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboardData = async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
      apiService.clearCache();
    }
    try {
      const [statsRes, usersRes, homeRes] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getUsers(6),
        fetch(`${API_URL}/settings/home-screen`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      setStats(statsRes);
      setRecentUsers(Array.isArray(usersRes) ? usersRes : []);
      if (homeRes) {
        setHomeScreenInfo({
          enabled: homeRes.enabled !== false,
          route: homeRes.homeScreenPage || '/',
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const chartData = useMemo(() => {
    const baseUsers = stats?.totalUsers || 0;
    const baseContent = stats?.totalContent || 0;
    const baseListings = stats?.totalListings || 0;
    const baseTrips = stats?.totalTrips || 0;
    return [
      { name: "المستخدمون", total: baseUsers },
      { name: "الأخبار", total: baseContent },
      { name: "الإعلانات", total: baseListings },
      { name: "الرحلات", total: baseTrips },
      { name: "الأعمال", total: stats?.totalBusinesses || 0 },
    ];
  }, [stats]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Header & Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            مرحباً بك في لوحة تحكم أبو يمن
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            نظرة شاملة على أداء التطبيق، الأخبار، المتجر، والإعلانات من خادمك مباشرة.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 py-1.5 px-3 bg-emerald-500/5 border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            الخادم متصل
          </Badge>
          {homeScreenInfo && (
            <Link href="/settings/home-screen">
              <Badge variant="secondary" className="gap-1.5 py-1.5 px-3 hover:bg-secondary/80 cursor-pointer">
                <Home className="w-3.5 h-3.5" />
                الشاشة الرئيسية: <span className="font-mono" dir="ltr">{homeScreenInfo.route}</span>
              </Badge>
            </Link>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadDashboardData(true)}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="إجمالي المستخدمين"
          value={formatNumber(stats?.totalUsers || 0)}
          subtitle="إدارة الحسابات والصلاحيات"
          icon={Users}
          accentClass="bg-emerald-500/10 text-emerald-600"
          href="/users"
        />
        <StatCard
          title="الأخبار والمحتوى"
          value={formatNumber(stats?.totalContent || 0)}
          subtitle="المقالات والأخبار المجلوبة"
          icon={Newspaper}
          accentClass="bg-sky-500/10 text-sky-600"
          href="/news/items"
        />
        <StatCard
          title="الإعلانات المبوبة"
          value={formatNumber(stats?.totalListings || 0)}
          subtitle="الإعلانات والتصنيفات"
          icon={Tag}
          accentClass="bg-amber-500/10 text-amber-600"
          href="/ads"
        />
        <StatCard
          title="الرحلات والخدمات"
          value={formatNumber(stats?.totalTrips || 0)}
          subtitle="رفيق وخدمات التعقيب"
          icon={Car}
          accentClass="bg-indigo-500/10 text-indigo-600"
          href="/rafeeq"
        />
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            إجراءات سريعة
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="border-border/60 hover:border-emerald-500/40 hover:shadow-sm transition-all cursor-pointer h-full">
                <CardContent className="p-4 flex items-center gap-3.5">
                  <div className={`p-2.5 rounded-xl shrink-0 ${action.color}`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-foreground truncate">{action.title}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{action.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Chart + Recent Users */}
      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-bold">توزيع محتوى النظام</CardTitle>
            <CardDescription>ملخص مرئي للبيانات الحالية في قاعدة البيانات</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense
              fallback={
                <div className="w-full h-[320px] flex items-center justify-center text-sm text-muted-foreground">
                  جاري تحميل الرسم البياني...
                </div>
              }
            >
              <DynamicChart data={chartData} />
            </Suspense>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">أحدث المستخدمين</CardTitle>
              <CardDescription>آخر الحسابات المسجلة في التطبيق</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="text-xs text-emerald-600">
              <Link href="/users">عرض الكل</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentUsers.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">
                لا يوجد مستخدمون مسجلون بعد
              </div>
            ) : (
              recentUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="bg-emerald-500/10 text-emerald-700 font-bold text-xs">
                        {(u.name || 'م').slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{u.name}</p>
                      <p className="text-xs text-muted-foreground truncate" dir="ltr">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[11px] shrink-0">
                    {u.role || 'USER'}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
