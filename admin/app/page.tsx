'use client';

import React, { useEffect, useState, useMemo, memo, lazy, Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, CreditCard, DollarSign, Users, TrendingUp, Download, RefreshCw } from "lucide-react";
import { apiService, DashboardStats } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

// Lazy load chart components for better initial load performance
const DynamicChart = lazy(() => import('@/components/dashboard-chart'));

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { y: 10, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

// Memoized Stat Card Component
const StatCard = memo(({ 
  title, 
  value, 
  change, 
  icon: Icon 
}: { 
  title: string; 
  value: string | number; 
  change: string; 
  icon: any;
}) => (
  <motion.div variants={itemVariants}>
    <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{change}</p>
      </CardContent>
    </Card>
  </motion.div>
));

StatCard.displayName = "StatCard";

// Memoized Activity Item Component
const ActivityItem = memo(({ 
  name, 
  email, 
  amount, 
  initial 
}: { 
  name: string; 
  email: string; 
  amount: string; 
  initial: string;
}) => (
  <div className="flex items-center hover:bg-muted/30 p-2 rounded-lg transition-colors">
    <Avatar className="h-9 w-9">
      <AvatarFallback className="bg-primary/10 text-primary font-bold">{initial}</AvatarFallback>
    </Avatar>
    <div className="mr-4 space-y-1 text-right">
      <p className="text-sm font-medium leading-none">{name}</p>
      <p className="text-sm text-muted-foreground">{email}</p>
    </div>
    <div className="mr-auto font-medium">{amount}</div>
  </div>
));

ActivityItem.displayName = "ActivityItem";

// Loading Skeleton
const DashboardSkeleton = () => (
  <div className="space-y-8 p-4 md:p-8">
    <div className="flex items-center justify-between">
      <Skeleton className="h-10 w-[200px]" />
      <Skeleton className="h-10 w-[120px]" />
    </div>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-32 rounded-xl" />
      ))}
    </div>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
      <Skeleton className="col-span-4 h-[450px] rounded-xl" />
      <Skeleton className="col-span-3 h-[450px] rounded-xl" />
    </div>
  </div>
);

// Chart Loading Skeleton
const ChartSkeleton = () => (
  <div className="w-full h-[350px] flex items-center justify-center">
    <div className="text-center space-y-3">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      <p className="text-sm text-muted-foreground">جاري تحميل الرسم البياني...</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchStats = async () => {
    try {
      const data = await apiService.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted) {
      fetchStats();
    }
  }, [mounted]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchStats();
    setIsRefreshing(false);
  };

  // Memoized chart data
  const chartData = useMemo(() => [
    { name: "يناير", total: 1200 },
    { name: "فبراير", total: 2100 },
    { name: "مارس", total: 1800 },
    { name: "أبريل", total: 2400 },
    { name: "مايو", total: 3200 },
    { name: "يونيو", total: 4500 },
    { name: "يوليو", total: 4200 },
    { name: "أغسطس", total: 3800 },
    { name: "سبتمبر", total: 5100 },
    { name: "أكتوبر", total: 4800 },
    { name: "نوفمبر", total: 6000 },
    { name: "ديسمبر", total: 7200 },
  ], []);

  // Memoized activity data
  const activityData = useMemo(() => [
    { name: "أحمد محمد", email: "ahmed@example.com", amount: "+$1,999.00", initial: "أ" },
    { name: "سارة خالد", email: "sara@example.com", amount: "+$39.00", initial: "س" },
    { name: "ياسر قاسم", email: "yasser@example.com", amount: "+$299.00", initial: "ي" },
    { name: "ليلى حسن", email: "layla@example.com", amount: "+$99.00", initial: "ل" },
    { name: "خالد سعيد", email: "khaled@example.com", amount: "+$39.00", initial: "خ" },
  ], []);

  if (!mounted || loading) {
    return <DashboardSkeleton />;
  }

  return (
    <motion.div 
      className="flex-col md:flex"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex-1 space-y-6 md:space-y-8 p-0 pt-0">
        {/* Header */}
        <motion.div 
          variants={itemVariants}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10 shadow-sm relative overflow-hidden"
        >
          <div className="relative z-10 text-right" dir="rtl">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight gradient-heading leading-tight">مرحباً بك، المشرف</h2>
            <p className="text-muted-foreground mt-2">إليك ملخص سريع لأداء نظام أبو يمن اليوم.</p>
          </div>
          <div className="flex items-center gap-3 relative z-10">
            <Button 
              variant="outline" 
              className="rounded-xl border-border/50 bg-background/50 hover:bg-background"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`ml-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'جاري التحديث...' : 'تحديث'}
            </Button>
            <Button className="emerald-gradient text-white hover:opacity-90 rounded-xl shadow-lg shadow-primary/20">
              <Download className="ml-2 h-4 w-4" />
              تحميل التقرير
            </Button>
          </div>
          {/* Decorative Background Elements */}
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
        </motion.div>

        <Tabs defaultValue="overview" className="space-y-4" dir="rtl">
          <TabsList className="bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">نظرة عامة</TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التحليلات</TabsTrigger>
            <TabsTrigger value="reports" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التقارير</TabsTrigger>
            <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التنبيهات</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <motion.div 
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
              variants={containerVariants}
            >
              <StatCard
                title="إجمالي الإيرادات"
                value="$45,231.89"
                change="+20.1% من الشهر الماضي"
                icon={DollarSign}
              />
              <StatCard
                title="الاشتراكات"
                value={`+${formatNumber(stats?.totalUsers || 0)}`}
                change="+180.1% من الشهر الماضي"
                icon={Users}
              />
              <StatCard
                title="المبيعات"
                value={`+${formatNumber(stats?.totalListings || 0)}`}
                change="+19% من الشهر الماضي"
                icon={CreditCard}
              />
              <StatCard
                title="النشطون الآن"
                value={`+${formatNumber(stats?.activeDrivers || 0)}`}
                change="+201 منذ الساعة الماضية"
                icon={Activity}
              />
            </motion.div>

            {/* Charts and Activity */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
              <motion.div variants={itemVariants}>
                <Card className="col-span-4 border-border/50 shadow-sm">
                  <CardHeader>
                    <CardTitle>نظرة عامة على النمو</CardTitle>
                    <CardDescription>تحليل الأداء خلال السنة الحالية</CardDescription>
                  </CardHeader>
                  <CardContent className="pl-2">
                    <Suspense fallback={<ChartSkeleton />}>
                      <DynamicChart data={chartData} />
                    </Suspense>
                  </CardContent>
                </Card>
              </motion.div>
              
              <motion.div variants={itemVariants}>
                <Card className="col-span-3 border-border/50 shadow-sm">
                  <CardHeader>
                    <CardTitle>النشاط الأخير</CardTitle>
                    <CardDescription>قمت بـ 265 عملية تفاعل هذا الشهر.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {activityData.map((user, i) => (
                        <ActivityItem key={i} {...user} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}

