
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Lock, 
  Mail, 
  Loader2, 
  AlertCircle,
  ShieldCheck,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { motion } from "framer-motion";

const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to dashboard
    const userId = localStorage.getItem("admin_user_id");
    if (userId) {
      router.push("/");
    }
  }, [router]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsLoading(true);
    try {
      const user = await apiService.login(values.email, values.password);
      
      // Check if user is admin
      const roleName = (user.roleData?.name || user.role || '').toLowerCase();
      if (roleName === 'admin' || roleName === 'administrator' || roleName === 'superadmin') {
        toast.success("تم تسجيل الدخول بنجاح");
        router.push("/");
        router.refresh();
      } else {
        await apiService.logout();
        toast.error("عذراً، ليس لديك صلاحية الوصول للوحة التحكم");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.message || "فشل تسجيل الدخول. يرجى التحقق من البيانات.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center mesh-bg p-4 bg-background overflow-hidden relative" dir="rtl">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[450px] z-10"
      >
        <div className="flex justify-center mb-8">
          <div className="relative group">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-primary to-emerald-500 blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-background rounded-full p-4 border border-border/50">
              <ShieldCheck className="w-12 h-12 text-primary" />
            </div>
          </div>
        </div>

        <Card className="glass-card border-none shadow-2xl overflow-hidden backdrop-blur-xl">
          <div className="h-2 w-full emerald-gradient" />
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-3xl font-black text-center tracking-tight">تسجيل الدخول</CardTitle>
            <CardDescription className="text-center text-base font-medium">
              أهلاً بك في لوحة تحكم أبو يمن
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-bold mr-1">البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <Input 
                            placeholder="admin@abuyemen.app" 
                            className="pr-10 h-12 rounded-xl bg-muted/50 border-border/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs font-bold" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-bold mr-1">كلمة المرور</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <Input 
                            type="password" 
                            placeholder="••••••••" 
                            className="pr-10 h-12 rounded-xl bg-muted/50 border-border/50 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs font-bold" />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-xl emerald-gradient text-lg font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                      جاري التحقق...
                    </>
                  ) : (
                    "دخول مشرف"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex flex-col border-t border-border/10 bg-muted/30 py-4 pt-4">
            <p className="text-xs text-muted-foreground text-center font-medium">
              نظام إدارة آمن لمشرفي تطبيق أبو يمن
            </p>
          </CardFooter>
        </Card>

        <motion.div 
          className="mt-8 flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground hover:text-primary gap-2 font-bold"
            onClick={() => window.location.href = process.env.NEXT_PUBLIC_APP_URL || "/"}
          >
            <ArrowLeft className="w-4 h-4" />
            العودة للتطبيق الرئيسي
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
