'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, CreditCard, DollarSign, Users, TrendingUp, ArrowUpRight, ArrowDownRight, Newspaper, MapPin, Download } from "lucide-react";
import { ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart, CartesianGrid } from "recharts";
import { apiService, DashboardStats } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    }

    if (mounted) {
      fetchStats();
    }
  }, [mounted]);

  if (!mounted || loading) {
    return (
      <div className="space-y-8 p-8">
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
  }

  const chartData = [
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
  ];

  return (
    <motion.div 
      className="flex-col md:flex"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex-1 space-y-8 p-0 pt-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10 shadow-sm relative overflow-hidden">
          <div className="relative z-10 text-right" dir="rtl">
            <h2 className="text-3xl font-bold tracking-tight gradient-heading leading-tight">مرحباً بك، المشرف</h2>
            <p className="text-muted-foreground mt-2">إليك ملخص سريع لأداء نظام أبو يمن اليوم.</p>
          </div>
          <div className="flex items-center gap-3 relative z-10">
            <Button variant="outline" className="rounded-xl border-border/50 bg-background/50 hover:bg-background">
                تصفية التاريخ
            </Button>
            <Button className="emerald-gradient text-white hover:opacity-90 rounded-xl shadow-lg shadow-primary/20">
                <Download className="ml-2 h-4 w-4" />
                تحميل التقرير
            </Button>
          </div>
          {/* Decorative Background Elements */}
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <Tabs defaultValue="overview" className="space-y-4" dir="rtl">
          <TabsList className="bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">نظرة عامة</TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التحليلات</TabsTrigger>
            <TabsTrigger value="reports" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التقارير</TabsTrigger>
            <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">التنبيهات</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$45,231.89</div>
                  <p className="text-xs text-muted-foreground">+20.1% من الشهر الماضي</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">الاشتراكات</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{formatNumber(stats?.totalUsers || 0)}</div>
                  <p className="text-xs text-muted-foreground">+180.1% من الشهر الماضي</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">المبيعات</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{formatNumber(stats?.totalListings || 0)}</div>
                  <p className="text-xs text-muted-foreground">+19% من الشهر الماضي</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">النشطون الآن</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{formatNumber(stats?.activeDrivers || 0)}</div>
                  <p className="text-xs text-muted-foreground">+201 منذ الساعة الماضية</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4 border-border/50 shadow-sm">
                <CardHeader>
                  <CardTitle>نظرة عامة على النمو</CardTitle>
                  <CardDescription>تحليل الأداء خلال السنة الحالية</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                      <Bar dataKey="total" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: '1px solid var(--border)', backgroundColor: 'var(--background)' }}
                        cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              <Card className="col-span-3 border-border/50 shadow-sm">
                <CardHeader>
                  <CardTitle>النشاط الأخير</CardTitle>
                  <CardDescription>قمت بـ 265 عملية تفاعل هذا الشهر.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {[
                      { name: "أحمد محمد", email: "ahmed@example.com", amount: "+$1,999.00", initial: "أ" },
                      { name: "سارة خالد", email: "sara@example.com", amount: "+$39.00", initial: "س" },
                      { name: "ياسر قاسم", email: "yasser@example.com", amount: "+$299.00", initial: "ي" },
                      { name: "ليلى حسن", email: "layla@example.com", amount: "+$99.00", initial: "ل" },
                      { name: "خالد سعيد", email: "khaled@example.com", amount: "+$39.00", initial: "خ" },
                    ].map((user, i) => (
                      <div className="flex items-center" key={i}>
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">{user.initial}</AvatarFallback>
                        </Avatar>
                        <div className="mr-4 space-y-1 text-right">
                          <p className="text-sm font-medium leading-none">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <div className="mr-auto font-medium">{user.amount}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}
