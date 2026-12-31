
"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import { apiService } from "@/lib/api";
import { Eye, CheckCircle, XCircle, Star, Trash2, Search, FolderPlus } from "lucide-react";

interface ClassifiedAd {
  id: string;
  title: string;
  description: string;
  price: number | null;
  currency: string;
  status: string;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  user: {
    id: string;
    name: string;
    phone: string | null;
  };
  category: {
    id: string;
    nameAr: string;
    color: string;
  };
  _count?: {
    favorites: number;
  };
}

const STATUS_COLORS: { [key: string]: string } = {
  ACTIVE: "bg-green-100 text-green-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  SOLD: "bg-secondary text-foreground",
  EXPIRED: "bg-secondary text-muted-foreground",
  REJECTED: "bg-red-100 text-red-800",
  HIDDEN: "bg-purple-100 text-purple-800",
};

const STATUS_LABELS: { [key: string]: string } = {
  ACTIVE: "نشط",
  PENDING: "بانتظار الموافقة",
  SOLD: "تم البيع",
  EXPIRED: "منتهي",
  REJECTED: "مرفوض",
  HIDDEN: "مخفي",
};

export default function ClassifiedAdsPage() {
  const [ads, setAds] = useState<ClassifiedAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAd, setSelectedAd] = useState<ClassifiedAd | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    active: 0,
    sold: 0,
  });
  const [categoriesCount, setCategoriesCount] = useState<number | null>(null);

  useEffect(() => {
    fetchAds();
    fetchStats();
    fetchCategoriesCount();
  }, [statusFilter]);

  const fetchCategoriesCount = async () => {
    try {
      const cats = await apiService.getClassifiedAdsCategories(true);
      setCategoriesCount(Array.isArray(cats) ? cats.length : 0);
    } catch {
      setCategoriesCount(0);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await apiService.getClassifiedAdsStats();
      setStats(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const status = statusFilter === "ALL" ? undefined : statusFilter;
      const data = await apiService.getClassifiedAdsForAdmin(status);
      setAds(data.ads || []);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل الإعلانات");
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (adId: string, action: 'approve' | 'reject' | 'hide') => {
    try {
      await apiService.moderateClassifiedAd(adId, action);
      toast.success(action === 'approve' ? 'تمت الموافقة على الإعلان' : action === 'reject' ? 'تم رفض الإعلان' : 'تم إخفاء الإعلان');
      fetchAds();
      fetchStats();
    } catch (e) {
      toast.error("فشل تنفيذ العملية");
    }
  };

  const handleFeature = async (adId: string, isFeatured: boolean) => {
    try {
      await apiService.featureClassifiedAd(adId, isFeatured);
      toast.success(isFeatured ? 'تم تمييز الإعلان' : 'تم إلغاء التمييز');
      fetchAds();
    } catch (e) {
      toast.error("فشل تنفيذ العملية");
    }
  };

  const handleDelete = async (adId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الإعلان؟")) return;
    
    try {
      await apiService.deleteClassifiedAd(adId);
      toast.success("تم حذف الإعلان");
      fetchAds();
      fetchStats();
    } catch (e) {
      toast.error("فشل حذف الإعلان");
    }
  };

  const filteredAds = ads.filter(ad => 
    ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ad.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة الإعلانات المبوبة</h1>
          <p className="text-muted-foreground mt-1">إدارة ومراقبة الإعلانات المنشورة في السوق</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="default" className="gap-2">
            <Link href="/ads/categories">
              <FolderPlus className="w-4 h-4" />
              إضافة تصنيف جديد
            </Link>
          </Button>
          <Button
            onClick={async () => {
              await apiService.seedClassifiedAdsCategories();
              toast.success("تمت تهيئة التصنيفات الافتراضية");
              fetchCategoriesCount();
            }}
            variant="outline"
          >
            تهيئة التصنيفات
          </Button>
        </div>
      </div>

      {categoriesCount === 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-amber-900 dark:text-amber-200 text-sm">
              لا توجد تصنيفات سابقة للإعلانات
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              يرجى إضافة تصنيف جديد أولاً ليتمكن المستخدمون والمشرفون من إضافة الإعلانات.
            </p>
          </div>
          <Button asChild size="sm" className="gap-2 shrink-0">
            <Link href="/ads/categories">
              <FolderPlus className="w-4 h-4" />
              الانتقال لإضافة اسم تصنيف جديد
            </Link>
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الإعلانات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">بانتظار الموافقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">الإعلانات النشطة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">تم البيع</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-muted-foreground">{stats.sold}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="البحث في الإعلانات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="تصفية حسب الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">الكل</SelectItem>
            <SelectItem value="PENDING">بانتظار الموافقة</SelectItem>
            <SelectItem value="ACTIVE">نشط</SelectItem>
            <SelectItem value="SOLD">تم البيع</SelectItem>
            <SelectItem value="REJECTED">مرفوض</SelectItem>
            <SelectItem value="HIDDEN">مخفي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Ads Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الإعلانات</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الإعلان</TableHead>
                  <TableHead className="text-right">المعلن</TableHead>
                  <TableHead className="text-right">التصنيف</TableHead>
                  <TableHead className="text-right">السعر</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">المشاهدات</TableHead>
                  <TableHead className="text-right">التاريخ</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAds.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      لا توجد إعلانات
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAds.map((ad) => (
                    <TableRow key={ad.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {ad.isFeatured && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                          <div>
                            <div className="font-medium">{ad.title}</div>
                            <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {ad.description}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{ad.user.name}</span>
                          <span className="text-xs text-muted-foreground">{ad.user.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge style={{ backgroundColor: ad.category.color + '20', color: ad.category.color, borderColor: ad.category.color }} variant="outline">
                          {ad.category.nameAr}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {ad.price ? `${ad.price.toLocaleString()} ${ad.currency}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[ad.status] || "bg-secondary"}>
                          {STATUS_LABELS[ad.status] || ad.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{ad.viewCount}</TableCell>
                      <TableCell>
                        {format(new Date(ad.createdAt), "dd MMM yyyy", { locale: ar })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => setSelectedAd(ad)}>
                                <Eye className="h-4 w-4 text-[#0050D4]" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogTitle>تفاصيل الإعلان</DialogTitle>
                              {selectedAd && (
                                <div className="space-y-4 pt-4" dir="rtl">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm text-muted-foreground">العنوان</label>
                                      <p className="font-medium">{selectedAd.title}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm text-muted-foreground">المعلن</label>
                                      <p className="font-medium">{selectedAd.user.name}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-sm text-muted-foreground">الوصف</label>
                                    <p className="text-sm">{selectedAd.description}</p>
                                  </div>
                                  <div className="grid grid-cols-3 gap-4">
                                    <div>
                                      <label className="text-sm text-muted-foreground">السعر</label>
                                      <p className="font-medium text-green-600">
                                        {selectedAd.price ? `${selectedAd.price.toLocaleString()} ${selectedAd.currency}` : 'غير محدد'}
                                      </p>
                                    </div>
                                    <div>
                                      <label className="text-sm text-muted-foreground">المشاهدات</label>
                                      <p className="font-medium">{selectedAd.viewCount}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm text-muted-foreground">المفضلة</label>
                                      <p className="font-medium">{selectedAd._count?.favorites || 0}</p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          {ad.status === 'PENDING' && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleModerate(ad.id, 'approve')}
                              >
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleModerate(ad.id, 'reject')}
                              >
                                <XCircle className="h-4 w-4 text-[#B90035]" />
                              </Button>
                            </>
                          )}

                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleFeature(ad.id, !ad.isFeatured)}
                          >
                            <Star className={`h-4 w-4 ${ad.isFeatured ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                          </Button>

                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(ad.id)}
                          >
                            <Trash2 className="h-4 w-4 text-[#B90035]" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
