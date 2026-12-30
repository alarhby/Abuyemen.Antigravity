'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiService } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Lock, Mail, Loader2, LogIn, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      const user = await apiService.login(email, password);
      if (user) {
        toast.success(`مرحباً بك، ${user.name}`);
        router.push('/');
      }
    } catch (error: any) {
      console.error('Login failed:', error);
      toast.error('فشل تسجيل الدخول. يرجى التأكد من البريد الإلكتروني وكلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen flex items-center justify-center p-4 bg-background text-foreground"
    >
      <section
        aria-label="تسجيل دخول الإدارة"
        className="w-full max-w-md bg-card border border-border rounded-[18px] p-6 sm:p-8 space-y-6 shadow-sm"
      >
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 mx-auto rounded-[14px] bg-primary text-primary-foreground flex items-center justify-center">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            لوحة إدارة أبو يمن
          </h1>
          <p className="text-sm text-muted-foreground">
            سجّل الدخول بحساب المشرف للوصول إلى الإدارة المركزية
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="adminEmail" className="text-xs font-bold text-muted-foreground">
              البريد الإلكتروني الإداري
            </Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="adminEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@abuyemen.app"
                dir="ltr"
                required
                className="pr-9 bg-muted/70 border-border font-mono text-sm h-11 rounded-[10px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adminPass" className="text-xs font-bold text-muted-foreground">
              كلمة المرور
            </Label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="adminPass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                required
                className="pr-9 bg-muted/70 border-border font-mono text-sm h-11 rounded-[10px]"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-[10px] bg-primary text-primary-foreground hover:opacity-95 font-bold text-sm gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                جاري تسجيل الدخول...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                دخول إلى لوحة التحكم
              </>
            )}
          </Button>
        </form>

        <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <span>نظام إدارة آمن لمشرفي أبو يمن</span>
          <Link
            href={process.env.NEXT_PUBLIC_APP_URL || '/'}
            className="inline-flex items-center gap-1 text-primary font-semibold hover:underline"
          >
            <span>الرئيسية</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
