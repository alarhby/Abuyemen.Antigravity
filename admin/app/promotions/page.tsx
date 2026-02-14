"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  Plus, 
  Trash2, 
  Edit, 
  Image as ImageIcon,
  ExternalLink, 
  RefreshCw, 
  AlertCircle, 
  Sparkles,
  Power,
  ArrowUpDown,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 }
};

const promotionSchema = z.object({
  title: z.string().min(2, "العنوان يجب أن يكون حرفين على الأقل"),
  description: z.string().optional().or(z.literal("")),
  imageUrl: z.string().url("رابط الصورة يجب أن يكون صحيحاً"),
  link: z.string().min(1, "الرابط أو معرف الشاشة مطلوب"),
  isActive: z.boolean(),
  order: z.number().int().default(0),
});

type PromotionFormValues = z.infer<typeof promotionSchema>;

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: "",
      link: "/",
      isActive: true,
      order: 0,
    },
  });

  const fetchPromotions = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getPromotionsAdmin();
      setPromotions(data);
    } catch (error) {
      toast.error("فشل في تحميل العروض");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const filteredPromotions = useMemo(() => {
    let result = promotions.filter(promo => 
      promo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (promo.description && promo.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    result = [...result].sort((a, b) => a.order - b.order);
    return result;
  }, [promotions, searchTerm]);

  const onSubmit = async (values: PromotionFormValues) => {
    try {
      if (selectedPromotion) {
        await apiService.updatePromotion(selectedPromotion.id, values);
        toast.success("تم تحديث العرض بنجاح");
      } else {
        await apiService.createPromotion(values);
        toast.success("تم إضافة العرض بنجاح");
      }
      setIsModalOpen(false);
      fetchPromotions();
      form.reset();
      setSelectedPromotion(null);
    } catch (error) {
      toast.error("حدث خطأ أثناء حفظ العرض");
    }
  };

  const handleDelete = async () => {
    if (!selectedPromotion) return;
    setIsDeleting(true);
    try {
      await apiService.deletePromotion(selectedPromotion.id);
      toast.success("تم حذف العرض بنجاح");
      fetchPromotions();
      setSelectedPromotion(null);
    } catch (error) {
      toast.error("فشل حذف العرض");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (promo: any) => {
    try {
      const newStatus = !promo.isActive;
      await apiService.updatePromotion(promo.id, { isActive: newStatus });
      setPromotions(prev => prev.map(p => p.id === promo.id ? { ...p, isActive: newStatus } : p));
      toast.success(`تم ${newStatus ? 'تفعيل' : 'تعطيل'} العرض بنجاح`);
    } catch (error) {
      toast.error("فشل في تغيير حالة العرض");
    }
  };

  return (
    <motion.div 
      className="space-y-8 animate-fade-in"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      dir="rtl"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight gradient-heading flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary" />
            إدارة العروض والبنرات
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">تحكم في البنرات الترويجية والروابط السريعة في التطبيق</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline"
            className="h-12 rounded-xl border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 flex items-center gap-2"
            onClick={fetchPromotions}
            disabled={isLoading}
          >
            <RefreshCw className={cn("h-5 w-5", isLoading && "animate-spin")} />
            تحديث
          </Button>
          <Dialog open={isModalOpen} onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) {
                setSelectedPromotion(null);
                form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button className="emerald-gradient shadow-lg shadow-primary/20 hover:scale-105 transition-all duration-300 h-12 px-6 rounded-xl shrink-0 font-bold group">
                <Plus className="ml-2 h-5 w-5 group-hover:rotate-90 transition-transform" />
                إضافة بنر
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] border-border/50">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{selectedPromotion ? 'تعديل عرض' : 'إضافة عرض جديد'}</DialogTitle>
                <DialogDescription>أدخل بيانات البنر الترويجي الذي سيظهر في الصفحة الرئيسية للتطبيق.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4 text-right">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>العنوان</FormLabel>
                          <FormControl>
                            <Input placeholder="مثال: خصومات الربيع" className="text-right h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>الوصف (اختياري)</FormLabel>
                          <FormControl>
                            <Input placeholder="وصف قصير للعرض..." className="text-right h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>رابط الصورة</FormLabel>
                          <div className="flex items-center gap-3">
                            <FormControl>
                              <Input placeholder="https://.../banner.jpg" className="text-left h-11" {...field} />
                            </FormControl>
                            {field.value && (
                                <img src={field.value} alt="Preview" className="w-16 h-10 rounded-lg border bg-white object-contain p-1" />
                            )}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="link"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الرابط (Deep Link Pattern)</FormLabel>
                          <FormControl>
                            <Input placeholder="/mueaqib or shein/orders" className="text-left h-11" {...field} />
                          </FormControl>
                          <FormDescription className="text-right text-[10px]">المسار الداخلي في التطبيق.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="order"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الترتيب</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              className="text-right h-11" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-3 col-span-2">
                          <div className="space-y-0.5 text-right">
                            <FormLabel>تفعيل العرض</FormLabel>
                            <FormDescription>سيظهر العرض في التطبيق عند التفعيل.</FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="pt-6 sm:justify-start gap-2">
                    <Button type="submit" className="emerald-gradient h-11 px-8">حفظ</Button>
                    <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
        <Input 
          placeholder="بحث في العروض..." 
          className="h-12 pr-10 rounded-xl bg-background/50 border-border/50 transition-all font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="glass-card border-none overflow-hidden shadow-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-border/10">
                  <TableHead className="font-bold py-5 px-6 text-foreground">المعاينة</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">العنوان</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">الرابط</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">الترتيب</TableHead>
                  <TableHead className="font-bold py-5 text-foreground text-left px-6">التحكم</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary/50 mb-2" />
                        <span className="text-muted-foreground font-medium">جاري التحميل...</span>
                      </TableCell>
                    </TableRow>
                  ) : filteredPromotions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                        <h3 className="text-xl font-bold">لا توجد بنرات</h3>
                        <p className="text-muted-foreground">أضف بنر جديد للبدء</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPromotions.map((promo) => (
                      <motion.tr 
                        key={promo.id} 
                        className={cn(
                            "group border-border/10 hover:bg-primary/5 transition-colors",
                            !promo.isActive && "opacity-60 grayscale-[0.5] bg-muted/50"
                        )}
                        variants={itemVariants}
                        layout
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                      >
                        <TableCell className="py-4 px-6">
                            <img src={promo.imageUrl} alt="" className="w-24 h-14 rounded-lg border object-cover shadow-sm bg-white" />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-base">{promo.title}</span>
                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">{promo.description}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">{promo.link}</code>
                        </TableCell>
                        <TableCell>
                            <Badge variant="outline" className="font-mono">{promo.order}</Badge>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-left">
                          <div className="flex items-center justify-end gap-2">
                             <Button 
                                variant="ghost" 
                                size="icon" 
                                className={cn(
                                    "h-9 w-9 rounded-lg transition-colors",
                                    promo.isActive ? "hover:bg-red-500/10 hover:text-red-500" : "hover:bg-green-500/10 hover:text-green-500 text-muted-foreground"
                                )} 
                                onClick={() => handleToggleActive(promo)}
                                title={promo.isActive ? "تعطيل" : "تفعيل"}
                             >
                                <Power size={16} className={cn(!promo.isActive && "rotate-180")} />
                             </Button>
                             <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 rounded-lg hover:bg-amber-500/10 hover:text-amber-500"
                                onClick={() => {
                                    setSelectedPromotion(promo);
                                    form.reset({
                                        title: promo.title,
                                        description: promo.description || "",
                                        imageUrl: promo.imageUrl,
                                        link: promo.link,
                                        isActive: promo.isActive,
                                        order: promo.order,
                                    });
                                    setIsModalOpen(true);
                                }}
                             >
                                <Edit size={16} />
                             </Button>
                             <Dialog>
                                <DialogTrigger asChild>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-9 w-9 rounded-lg hover:bg-red-500/10 hover:text-red-500"
                                        onClick={() => setSelectedPromotion(promo)}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>تأكيد الحذف</DialogTitle>
                                        <DialogDescription className="text-right">
                                            هل أنت متأكد من حذف هذا البنر؟ لا يمكن التراجع عن هذا الإجراء.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="gap-2 sm:justify-start">
                                        <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                                            {isDeleting ? "جاري الحذف..." : "حذف"}
                                        </Button>
                                        <Button variant="ghost" onClick={() => setSelectedPromotion(null)}>إلغاء</Button>
                                    </DialogFooter>
                                </DialogContent>
                             </Dialog>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}


