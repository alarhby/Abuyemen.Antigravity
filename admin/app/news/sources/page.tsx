
"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  Plus, 
  Trash2, 
  Edit, 
  Play, 
  Search, 
  Filter, 
  Rss, 
  ExternalLink, 
  RefreshCw, 
  AlertCircle, 
  Globe, 
  FileCode, 
  ChevronDown,
  MoreVertical,
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpDown,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { apiService, NewsSource } from "@/lib/api";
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

const sourceSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  url: z.string().url("رابط غير صحيح"),
  logoUrl: z.string().optional().or(z.literal("")),
  category: z.string().min(2, "التصنيف مطلوب"),
  type: z.string(),
  contentXPath: z.string().optional().or(z.literal("")),
  isActive: z.boolean(),
});

type SourceFormValues = z.infer<typeof sourceSchema>;

export default function SourcesPage() {
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedFetchStatus, setSelectedFetchStatus] = useState<string>("all");
  const [sortOption, setSortOption] = useState<string>("added_desc");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<NewsSource | null>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [logSource, setLogSource] = useState<NewsSource | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isFetchingAll, setIsFetchingAll] = useState(false);
  const [fetchingSources, setFetchingSources] = useState<Record<string, boolean>>({});
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);
  const [clearAllConfirmText, setClearAllConfirmText] = useState("");

  const form = useForm<SourceFormValues>({
    resolver: zodResolver(sourceSchema),
    defaultValues: {
      name: "",
      url: "",
      logoUrl: "",
      category: "عام",
      type: "RSS",
      contentXPath: "",
      isActive: true,
    },
  });

  const fetchSources = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getNewsSources();
      setSources(data);
    } catch (error) {
      toast.error("فشل في تحميل مصادر الأخبار");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(sources.map(s => s.category || 'عام'));
    return ['all', ...Array.from(cats)];
  }, [sources]);

  const filteredSources = useMemo(() => {
    let result = sources.filter(source => {
        const matchesSearch = source.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            source.url.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || source.category === selectedCategory;
        const matchesFetchStatus = selectedFetchStatus === 'all' || 
            (selectedFetchStatus === 'success' && source.fetchStatus === 'SUCCESS') ||
            (selectedFetchStatus === 'error' && source.fetchStatus === 'ERROR') ||
            (selectedFetchStatus === 'inactive' && !source.isActive);
        return matchesSearch && matchesCategory && matchesFetchStatus;
    });

    // Sorting
    result = [...result].sort((a, b) => {
        switch (sortOption) {
            case 'name_asc':
                return a.name.localeCompare(b.name, 'ar');
            case 'item_count_desc':
                return (b._count?.items || 0) - (a._count?.items || 0);
            case 'added_desc':
            default:
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
    });

    return result;
  }, [sources, searchTerm, selectedCategory, selectedFetchStatus, sortOption]);

  const handleFetch = async (id: string, name: string) => {
    setFetchingSources(prev => ({ ...prev, [id]: true }));
    try {
      const result = await apiService.fetchNewsFromSource(id);
      if (result && result.success) {
        toast.success(`تم جلب ${result.count} خبر من ${name}`);
      } else {
        toast.error(`فشل جلب الأخبار من ${name}: ${result?.error || 'خطأ غير معروف'}`);
      }
      fetchSources();
    } catch (e: any) {
      toast.error(`فشل جلب الأخبار من ${name}: ${e.message || 'خطأ في الاتصال'}`);
    } finally {
      setFetchingSources(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleFetchAll = async () => {
    setIsFetchingAll(true);
    try {
      const result = await apiService.fetchAllNewsSources();
      if (result && result.total !== undefined) {
        toast.success(`اكتمل جلب الكل: تم جلب ${result.total} خبر جديد`);
      } else {
        toast.success("بدأ جلب الأخبار من جميع المصادر");
      }
      fetchSources();
    } catch (e: any) {
      toast.error(`فشل في جلب الأخبار الجماعي: ${e.message || 'خطأ في الاتصال'}`);
    } finally {
      setIsFetchingAll(false);
    }
  };

  const handleToggleActive = async (source: NewsSource) => {
    try {
        const newStatus = !source.isActive;
        await apiService.toggleSourceActive(source.id, newStatus);
        setSources(prev => prev.map(s => s.id === source.id ? { ...s, isActive: newStatus } : s));
        toast.success(`تم ${newStatus ? 'تفعيل' : 'تعطيل'} المصدر بنجاح`);
    } catch (error) {
        toast.error("فشل في تغيير حالة المصدر");
    }
  };

  const handleCleanNews = async () => {
    if (!selectedSource) return;
    setIsCleaning(true);
    try {
        await apiService.cleanNewsFromSource(selectedSource.id);
        toast.success(`تم مسح أخبار ${selectedSource.name} بنجاح`);
        fetchSources();
        setSelectedSource(null);
    } catch (error) {
        toast.error("فشل في مسح الأخبار");
    } finally {
        setIsCleaning(false);
    }
  };

  const handleClearAllNews = async () => {
    setIsClearingAll(true);
    try {
        await apiService.clearAllNews();
        toast.success("تم مسح جميع الأخبار من جميع المصادر بنجاح");
        fetchSources();
        setClearAllDialogOpen(false);
        setClearAllConfirmText("");
    } catch (error) {
        toast.error("فشل في مسح الأخبار");
    } finally {
        setIsClearingAll(false);
    }
  };

  const onSubmit = async (values: SourceFormValues) => {
    try {
      if (selectedSource) {
        await apiService.updateNewsSource(selectedSource.id, values);
        toast.success("تم تحديث المصدر بنجاح");
      } else {
        await apiService.createNewsSource(values);
        toast.success("تم إضافة المصدر بنجاح");
      }
      setIsModalOpen(false);
      fetchSources();
      form.reset();
      setSelectedSource(null);
    } catch (error: any) {
      console.error("Error saving source:", error);
      toast.error(error.message || "حدث خطأ أثناء حفظ المصدر");
    }
  };

  const handleDelete = async () => {
    if (!selectedSource) return;
    setIsDeleting(true);
    try {
      await apiService.deleteNewsSource(selectedSource.id);
      toast.success("تم حذف المصدر بنجاح");
      fetchSources();
      setSelectedSource(null);
    } catch (error) {
      toast.error("فشل حذف المصدر");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFetchLogo = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      const logo = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
      form.setValue("logoUrl", logo);
    } catch (e) {}
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "RSS": return <Rss size={16} className="text-orange-500" />;
      case "XML": return <FileCode size={16} className="text-[#0050D4]" />;
      default: return <Globe size={16} className="text-primary" />;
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
          <h1 className="text-4xl font-black tracking-tight gradient-heading">إدارة مصادر الأخبار</h1>
          <p className="text-muted-foreground mt-2 text-lg">تحكم كامل في مصادر الأخبار اليمنية، التلقائية واليدوية</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline"
            className="h-12 rounded-xl border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary flex items-center gap-2"
            onClick={handleFetchAll}
            disabled={isFetchingAll}
          >
            <RefreshCw className={cn("h-5 w-5", isFetchingAll && "animate-spin")} />
            جلب الكل
          </Button>
          <Dialog open={clearAllDialogOpen} onOpenChange={(open) => {
            setClearAllDialogOpen(open);
            if (!open) setClearAllConfirmText("");
          }}>
            <DialogTrigger asChild>
              <Button 
                variant="outline"
                className="h-12 rounded-xl border-red-500/20 bg-[#B90035]/5 hover:bg-[#B90035]/10 text-[#B90035] flex items-center gap-2"
              >
                <Trash2 className="h-5 w-5" />
                مسح الكل
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-[#B90035] flex items-center gap-2">
                  <AlertTriangle size={20} />
                  تأكيد مسح جميع الأخبار
                </DialogTitle>
                <DialogDescription className="text-right pt-4 space-y-3">
                  <span className="block">هذا الإجراء سيحذف <span className="font-bold text-[#B90035]">جميع الأخبار</span> من <span className="font-bold text-[#B90035]">جميع المصادر</span> بشكل نهائي ولا يمكن التراجع عنه.</span>
                  <span className="block">للتأكيد، اكتب <span className="font-bold text-foreground">"متاكد"</span> في الحقل أدناه:</span>
                </DialogDescription>
              </DialogHeader>
              <Input
                className="text-right h-11"
                placeholder='اكتب "متاكد" للتأكيد'
                value={clearAllConfirmText}
                onChange={(e) => setClearAllConfirmText(e.target.value)}
              />
              <DialogFooter className="gap-2 sm:justify-start">
                <Button 
                  variant="destructive" 
                  onClick={handleClearAllNews}
                  disabled={isClearingAll || clearAllConfirmText !== "متاكد"}
                >
                  {isClearingAll ? "جاري المسح..." : "نعم، امسح جميع الأخبار"}
                </Button>
                <Button variant="ghost" onClick={() => {
                  setClearAllDialogOpen(false);
                  setClearAllConfirmText("");
                }}>إلغاء</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={isModalOpen} onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) {
                setSelectedSource(null);
                form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button className="emerald-gradient shadow-lg shadow-primary/20 hover:scale-105 transition-all duration-300 h-12 px-6 rounded-xl shrink-0 font-bold group">
                <Plus className="ml-2 h-5 w-5 group-hover:rotate-90 transition-transform" />
                إضافة مصدر
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] border-border/50">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{selectedSource ? 'تعديل مصدر' : 'إضافة مصدر جديد'}</DialogTitle>
                <DialogDescription>أدخل بيانات المصدر الإخباري لضبط عملية الجلب الآلي.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4 text-right">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>اسم المصدر</FormLabel>
                          <FormControl>
                            <Input placeholder="مثال: سبأ نت" className="text-right h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="url"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>رابط الموقع (RSS/URL)</FormLabel>
                          <div className="flex gap-2">
                            <FormControl>
                              <Input 
                                placeholder="https://example.com/rss" 
                                className="text-left h-11" 
                                {...field} 
                                onBlur={() => handleFetchLogo(field.value)}
                              />
                            </FormControl>
                            <Button 
                                type="button" 
                                variant="outline" 
                                className="h-11 w-11 p-0 shrink-0" 
                                onClick={() => handleFetchLogo(field.value)}
                            >
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>النوع</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="text-right h-11">
                                <SelectValue placeholder="اختر النوع" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="RSS">RSS Feed</SelectItem>
                              <SelectItem value="XML">XML</SelectItem>
                              <SelectItem value="HTML">HTML (Scraping)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>التصنيف</FormLabel>
                          <FormControl>
                            <Input placeholder="سياسة، رياضة..." className="text-right h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="logoUrl"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>رابط الشعار</FormLabel>
                          <div className="flex items-center gap-3">
                            <FormControl>
                              <Input placeholder="https://.../logo.png" className="text-left h-11" {...field} />
                            </FormControl>
                            {field.value && (
                                <img src={field.value} alt="Preview" className="w-10 h-10 rounded-lg border bg-white object-contain p-1" />
                            )}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contentXPath"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>XPath للمحتوى (اختياري)</FormLabel>
                          <FormControl>
                            <Input placeholder="مثال: .article-content" className="text-left h-11 font-mono" {...field} />
                          </FormControl>
                          <FormDescription className="text-[10px]">يستخدم لجلب النص الكامل للخبر من الرابط الأصلي.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="pt-6 sm:justify-start gap-2">
                    <Button type="submit" className="emerald-gradient h-11 px-8">حفظ المصدر</Button>
                    <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input 
            placeholder="بحث في المصادر..." 
            className="h-12 pr-10 rounded-xl bg-background/50 border-border/50 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-12 w-[160px] rounded-xl border-border/50 bg-background/50">
                    <Filter className="ml-2 h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="التصنيف" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">جميع التصنيفات</SelectItem>
                    {categories.filter(c => c !== 'all').map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={selectedFetchStatus} onValueChange={setSelectedFetchStatus}>
                <SelectTrigger className="h-12 w-[160px] rounded-xl border-border/50 bg-background/50">
                    <Filter className="ml-2 h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="حالة الجلب" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="success">محدث بنجاح</SelectItem>
                    <SelectItem value="error">خطأ في الجلب</SelectItem>
                    <SelectItem value="inactive">معطل</SelectItem>
                </SelectContent>
            </Select>
            <Select value={sortOption} onValueChange={setSortOption}>
                <SelectTrigger className="h-12 w-[160px] rounded-xl border-border/50 bg-background/50">
                    <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="الترتيب" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="added_desc">الأحدث إضافة</SelectItem>
                    <SelectItem value="name_asc">أبجدي (أ-ي)</SelectItem>
                    <SelectItem value="item_count_desc">الأكثر إنتاجاً</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>

      <Card className="glass-card border-none overflow-hidden shadow-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-border/10">
                  <TableHead className="font-bold py-5 px-6 text-foreground w-[250px]">المصدر</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">التصنيف</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">حالة الجلب</TableHead>
                  <TableHead className="font-bold py-5 text-foreground">الإنتاجية</TableHead>
                  <TableHead className="font-bold py-5 text-left px-6 text-foreground">التحكم</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary/50 mb-2" />
                        <span className="text-muted-foreground font-medium">جاري تحميل المصادر...</span>
                      </TableCell>
                    </TableRow>
                  ) : filteredSources.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                        <h3 className="text-xl font-bold">لا توجد نتائج</h3>
                        <p className="text-muted-foreground">جرب تغيير كلمات البحث أو التصنيف</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSources.map((source) => (
                      <motion.tr 
                        key={source.id} 
                        className={cn(
                            "group border-border/10 hover:bg-primary/5 transition-colors",
                            !source.isActive && "opacity-60 grayscale-[0.5]"
                        )}
                        variants={itemVariants}
                        layout
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                      >
                        <TableCell className="py-4 px-6">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                                {source.logoUrl ? (
                                    <img src={source.logoUrl} alt="" className="w-10 h-10 rounded-xl bg-white border object-contain p-1 shadow-sm" />
                                ) : (
                                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                                        {getTypeIcon(source.type)}
                                    </div>
                                )}
                                <div className={cn(
                                    "absolute -bottom-1 -left-1 w-4 h-4 rounded-full border-2 border-background",
                                    source.isActive ? 'bg-green-500' : 'bg-[#B90035]'
                                )} />
                            </div>
                            <div className="flex flex-col overflow-hidden">
                              <span className="font-bold text-base truncate flex items-center gap-2">
                                {source.name}
                                {!source.isActive && <Badge variant="outline" className="text-[8px] h-4 py-0 bg-[#B90035]/10 text-[#B90035] border-red-500/20">معطل</Badge>}
                              </span>
                              <a href={source.url} target="_blank" className="text-xs text-muted-foreground hover:text-primary truncate flex items-center gap-1">
                                {source.url}
                                <ExternalLink size={10} />
                              </a>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-none hover:bg-primary/20">
                            {source.category || "عام"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <Badge 
                                  variant="outline"
                                  className={cn(
                                      "w-fit font-bold",
                                      source.fetchStatus === 'SUCCESS' ? "bg-green-500/10 text-green-600 border-green-500/20" :
                                      source.fetchStatus === 'ERROR' ? "bg-[#B90035]/10 text-[#B90035] border-red-500/20" :
                                      "bg-blue-500/10 text-[#0050D4] border-blue-500/20"
                                  )}
                              >
                                  {source.fetchStatus === 'SUCCESS' ? 'محدث بنجاح' : 
                                   source.fetchStatus === 'ERROR' ? 'خطأ في الجلب' : 'قيد المعالجة'}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                  setLogSource(source);
                                  setLogDialogOpen(true);
                                }}
                                title="عرض سجل الجلب التفصيلي"
                              >
                                <FileText size={12} />
                              </Button>
                            </div>
                            {source.lastFetch && (
                                <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                                    <Clock size={10} />
                                    {new Date(source.lastFetch).toLocaleString('ar-YE', { 
                                        hour: '2-digit', 
                                        minute: '2-digit',
                                        day: '2-digit',
                                        month: 'narrow'
                                    })}
                                </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-4">
                                <div className="flex flex-col">
                                    <span className="font-black text-lg">{source._count?.items || 0}</span>
                                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">إجمالي المقالات</span>
                                </div>
                                {source._count?.items && source._count.items > 0 ? (
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 rounded-lg hover:bg-orange-500/10 hover:text-orange-500"
                                                onClick={() => setSelectedSource(source)}
                                                title="مسح الأخبار"
                                            >
                                                <Eraser size={14} />
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader>
                                                <DialogTitle className="text-orange-500 flex items-center gap-2">
                                                    <Eraser size={20} />
                                                    تصفير أخبار المصدر
                                                </DialogTitle>
                                                <DialogDescription className="text-right pt-4">
                                                    هل أنت متأكد من حذف جميع المقالات ({source._count.items}) التابعة لمصدر <span className="font-bold text-foreground">"{selectedSource?.name}"</span>؟ لا يمكن التراجع عن هذا الإجراء ولكن يمكن جلبها مرة أخرى.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <DialogFooter className="gap-2 sm:justify-start">
                                                <Button 
                                                    variant="destructive" 
                                                    className="bg-orange-500 hover:bg-orange-600"
                                                    onClick={handleCleanNews}
                                                    disabled={isCleaning}
                                                >
                                                    {isCleaning ? "جاري المسح..." : "نعم، امسح الأخبار"}
                                                </Button>
                                                <Button variant="ghost" onClick={() => setSelectedSource(null)}>إلغاء</Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                ) : null}
                            </div>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-left">
                          <div className="flex items-center justify-end gap-2">
                            <Switch
                                checked={source.isActive}
                                onCheckedChange={() => handleToggleActive(source)}
                                title={source.isActive ? "تعطيل المصدر" : "تفعيل المصدر"}
                                className={cn(
                                    source.isActive ? "data-[state=checked]:bg-green-500" : ""
                                )}
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 rounded-lg hover:bg-blue-500/10 hover:text-[#0050D4]" 
                                onClick={() => handleFetch(source.id, source.name)}
                                disabled={fetchingSources[source.id] || !source.isActive}
                                title="جلب يدوي"
                            >
                              <Play className={cn("h-4 w-4", fetchingSources[source.id] && "animate-spin")} />
                            </Button>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 rounded-lg hover:bg-amber-500/10 hover:text-amber-500"
                                onClick={() => {
                                    setSelectedSource(source);
                                    form.reset({
                                        name: source.name,
                                        url: source.url,
                                        logoUrl: source.logoUrl || "",
                                        category: source.category,
                                        type: source.type,
                                        contentXPath: source.contentXPath || "",
                                        isActive: source.isActive,
                                    });
                                    setIsModalOpen(true);
                                }}
                                title="تعديل"
                            >
                              <Edit size={16} />
                            </Button>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-9 w-9 rounded-lg hover:bg-[#B90035]/10 hover:text-[#B90035]"
                                        onClick={() => setSelectedSource(source)}
                                        title="حذف"
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="text-[#B90035] flex items-center gap-2">
                                            <AlertTriangle size={20} />
                                            تأكيد حذف المصدر
                                        </DialogTitle>
                                        <DialogDescription className="text-right pt-4">
                                            هل أنت متأكد من حذف المصدر <span className="font-bold text-foreground">"{selectedSource?.name}"</span>؟ سيؤدي هذا إلى حذف كل شيء بشكل نهائي.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="gap-2 sm:justify-start">
                                        <Button 
                                            variant="destructive" 
                                            onClick={handleDelete}
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? "جاري الحذف..." : "نعم، احذف المصدر"}
                                        </Button>
                                        <Button variant="ghost" onClick={() => setSelectedSource(null)}>إلغاء</Button>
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

      {/* ==================== FETCH LOG DIALOG ==================== */}
      <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
        <DialogContent className="sm:max-w-[650px] border-border/50 text-right">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2 justify-start">
              <Terminal className="w-5 h-5 text-primary" />
              <span>سجل جلب الأخبار: {logSource?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-right text-xs">
              السجل التفصيلي لآخر محاولة جلب آلي أو يدوي للمقالات من هذا المصدر الإخباري.
            </DialogDescription>
          </DialogHeader>

          {logSource && (
            <div className="space-y-4 pt-3">
              {/* Summary details */}
              <div className="grid grid-cols-2 gap-3 bg-muted/30 p-3 rounded-xl border border-border/50 text-xs">
                <div>
                  <span className="text-muted-foreground block">حالة آخر عملية جلب:</span>
                  <span className={cn(
                    "font-bold block mt-0.5",
                    logSource.fetchStatus === 'SUCCESS' ? "text-primary" :
                    logSource.fetchStatus === 'ERROR' ? "text-rose-600" : "text-[#0050D4]"
                  )}>
                    {logSource.fetchStatus === 'SUCCESS' ? "ناجحة (SUCCESS)" :
                     logSource.fetchStatus === 'ERROR' ? "فاشلة (ERROR)" : "غير معروفة"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">تاريخ آخر جلب:</span>
                  <span className="font-bold block mt-0.5 text-foreground">
                    {logSource.lastFetch ? new Date(logSource.lastFetch).toLocaleString('ar-YE') : "لا يوجد"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">إجمالي عدد أخطاء التغذية:</span>
                  <span className={cn(
                    "font-bold block mt-0.5",
                    logSource.errorCount > 0 ? "text-amber-600" : "text-muted-foreground"
                  )}>
                    {logSource.errorCount} خطأ
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">عدد المقالات المخزنة حالياً:</span>
                  <span className="font-bold block mt-0.5 text-foreground">
                    {logSource._count?.items || 0} مقال
                  </span>
                </div>
              </div>

              {/* Log terminal */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-foreground block">تفاصيل سجل الأحداث (Logs):</span>
                <pre 
                  className="bg-zinc-950 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-auto max-h-[300px] whitespace-pre-wrap text-left border border-zinc-800"
                  dir="ltr"
                >
                  {logSource.lastFetchLog || "لا توجد سجلات متوفرة حالياً لهذا المصدر.\nقم ببدء جلب يدوي (اضغط زر تشغيل) لإنشاء التقرير الأول."}
                </pre>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2 sm:justify-start">
            <Button variant="outline" className="rounded-xl h-10 px-6 font-semibold" onClick={() => setLogDialogOpen(false)}>
              إغلاق النافذة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
