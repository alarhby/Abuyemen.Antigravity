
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
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import {
  MapPin,
  Eye,
  Trash2,
  Search,
  RefreshCw,
  Star,
  Users,
  TrendingUp,
  BarChart3,
  ExternalLink,
  Phone,
  Globe,
  Clock,
  Edit,
  Plus,
  Link,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface Place {
  id: string;
  placeId: string;
  ownerId?: string;
  name: string;
  address: string;
  location: string;
  rating: number;
  userRatingCount: number;
  metadata: any;
  category?: string;
  lastUpdated: string;
  createdAt: string;
  owner?: {
    name: string;
    phone: string;
  };
}

interface PlaceStats {
  totalPlaces: number;
  recentPlaces: number;
  categoriesBreakdown: { category: string; count: number }[];
}

const CATEGORY_LABELS: { [key: string]: string } = {
  restaurant: "مطعم",
  cafe: "كافيه",
  hotel: "فندق",
  bakery: "مخبز",
  grocery_store: "تموينات",
  shopping_mall: "مركز تسوق",
  hospital: "مستشفى",
  pharmacy: "صيدلية",
  gas_station: "محطة وقود",
  school: "مدرسة",
  mosque: "مسجد",
  bank: "بنك",
  atm: "صراف آلي",
  gym: "نادي رياضي",
  park: "حديقة",
  car_repair: "ورشة سيارات",
  beauty_salon: "صالون تجميل",
  clothing_store: "متجر ملابس",
  electronics_store: "متجر إلكترونيات",
};

function translateCategory(cat: string | undefined): string {
  if (!cat) return "عام";
  return CATEGORY_LABELS[cat] || cat;
}

export default function PlacesAdminPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [editPlace, setEditPlace] = useState<Place | null>(null);
  const [editForm, setEditForm] = useState({ name: "", address: "", category: "" });
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addUrl, setAddUrl] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState("");
  const [stats, setStats] = useState<PlaceStats>({
    totalPlaces: 0,
    recentPlaces: 0,
    categoriesBreakdown: [],
  });

  useEffect(() => {
    fetchPlaces();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await apiService.getPlacesAdminStats();
      setStats(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPlaces = async () => {
    setLoading(true);
    try {
      const data = await apiService.getPlacesAdmin();
      setPlaces(data || []);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل الأماكن");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المكان؟ لا يمكن التراجع عن هذا الإجراء."))
      return;

    try {
      await apiService.deletePlace(id);
      toast.success("تم حذف المكان بنجاح");
      apiService.clearCache('places');
      fetchPlaces();
      fetchStats();
    } catch (e) {
      toast.error("فشل حذف المكان");
    }
  };

  const handleRefresh = async (id: string) => {
    setRefreshingId(id);
    try {
      await apiService.refreshPlace(id);
      toast.success("تم تحديث بيانات المكان من Google Maps");
      apiService.clearCache('places');
      fetchPlaces();
    } catch (e) {
      toast.error("فشل تحديث بيانات المكان");
    } finally {
      setRefreshingId(null);
    }
  };

  const handleEditSave = async () => {
    if (!editPlace) return;
    try {
      await apiService.updatePlace(editPlace.id, editForm);
      toast.success("تم تحديث بيانات المكان");
      setEditPlace(null);
      apiService.clearCache('places');
      fetchPlaces();
    } catch (e) {
      toast.error("فشل تحديث البيانات");
    }
  };

  const openEdit = (place: Place) => {
    setEditPlace(place);
    setEditForm({
      name: place.name,
      address: place.address,
      category: place.category || "",
    });
  };

  const handleAddPlace = async () => {
    if (!addUrl.trim()) {
      setAddError("الرجاء إدخال رابط خرائط جوجل");
      return;
    }
    if (!addUrl.includes("google") && !addUrl.includes("goo.gl") && !addUrl.includes("maps")) {
      setAddError("الرجاء إدخال رابط صالح من خرائط جوجل");
      return;
    }

    setAddLoading(true);
    setAddError("");
    setAddSuccess("");
    try {
      const result = await apiService.addPlaceAdmin(addUrl);
      setAddSuccess(`تم إضافة "${result.name}" بنجاح!`);
      setAddUrl("");
      apiService.clearCache('places');
      fetchPlaces();
      fetchStats();
      // Close after a short delay so user sees success
      setTimeout(() => {
        setAddDialogOpen(false);
        setAddSuccess("");
        toast.success(`تم إضافة "${result.name}" إلى الدليل`);
      }, 1500);
    } catch (e: any) {
      const msg = e?.message || "";
      if (msg.includes("already registered") || msg.includes("409") || msg.includes("Conflict")) {
        setAddError("هذا المكان مضاف مسبقاً في الدليل");
      } else if (msg.includes("not find") || msg.includes("404")) {
        setAddError("لم يتم العثور على المكان في خرائط جوجل. تأكد من الرابط");
      } else {
        setAddError("فشل إضافة المكان. تأكد من صحة الرابط وحاول مجدداً");
      }
    } finally {
      setAddLoading(false);
    }
  };

  // Extract unique categories from loaded places
  const uniqueCategories = [
    ...new Set(places.map((p) => p.category).filter(Boolean)),
  ] as string[];

  const filteredPlaces = places.filter((place) => {
    const matchesSearch =
      place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (place.owner?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "ALL" || place.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const avgRating =
    places.length > 0
      ? (places.reduce((sum, p) => sum + (p.rating || 0), 0) / places.length).toFixed(
          1
        )
      : "0";

  return (
    <div className="p-8 space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <MapPin className="h-8 w-8 text-emerald-500" />
            إدارة دليل الأماكن
          </h1>
          <p className="text-muted-foreground mt-1">
            إدارة ومراقبة الأماكن والأنشطة التجارية المسجلة في الدليل
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => {
              setAddDialogOpen(true);
              setAddUrl("");
              setAddError("");
              setAddSuccess("");
            }}
          >
            <Plus className="h-4 w-4 ml-2" />
            إضافة مكان
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchPlaces();
              fetchStats();
              toast.success("تم تحديث البيانات");
            }}
          >
            <RefreshCw className="h-4 w-4 ml-2" />
            تحديث
          </Button>
        </div>

        {/* Add Place Dialog */}
        <Dialog open={addDialogOpen} onOpenChange={(open) => {
          setAddDialogOpen(open);
          if (!open) {
            setAddUrl("");
            setAddError("");
            setAddSuccess("");
          }
        }}>
          <DialogContent className="max-w-lg">
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-500" />
              إضافة مكان جديد
            </DialogTitle>
            <div className="space-y-5 pt-4" dir="rtl">
              {/* Instructions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-2">كيفية إضافة مكان:</h4>
                <ol className="text-xs text-blue-700 dark:text-blue-400 space-y-1.5 list-decimal list-inside">
                  <li>افتح <strong>خرائط جوجل</strong> وابحث عن المكان</li>
                  <li>اضغط على <strong>"مشاركة"</strong> ثم <strong>"نسخ الرابط"</strong></li>
                  <li>الصق الرابط في الحقل أدناه</li>
                </ol>
              </div>

              {/* URL Input */}
              <div>
                <label className="text-sm font-medium mb-2 block">رابط خرائط جوجل</label>
                <div className="relative">
                  <Link className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={addUrl}
                    onChange={(e) => {
                      setAddUrl(e.target.value);
                      setAddError("");
                    }}
                    placeholder="https://maps.app.goo.gl/... أو https://www.google.com/maps/place/..."
                    className="pr-10 text-left"
                    dir="ltr"
                    disabled={addLoading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !addLoading) handleAddPlace();
                    }}
                  />
                </div>
              </div>

              {/* Error Message */}
              {addError && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg px-4 py-3">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <p className="text-sm">{addError}</p>
                </div>
              )}

              {/* Success Message */}
              {addSuccess && (
                <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 rounded-lg px-4 py-3">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <p className="text-sm font-medium">{addSuccess}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <Button
                  onClick={handleAddPlace}
                  disabled={addLoading || !addUrl.trim() || !!addSuccess}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  {addLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                      جاري البحث والإضافة...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة المكان
                    </>
                  )}
                </Button>
                <DialogClose asChild>
                  <Button variant="outline" className="flex-1" disabled={addLoading}>
                    إلغاء
                  </Button>
                </DialogClose>
              </div>

              {/* Note */}
              <p className="text-[11px] text-muted-foreground text-center">
                سيتم جلب بيانات المكان تلقائياً من Google Places API (الاسم، العنوان، التقييم، الصور، ساعات العمل)
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي الأماكن
            </CardTitle>
            <MapPin className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalPlaces}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              أماكن جديدة (٧ أيام)
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {stats.recentPlaces}
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              متوسط التقييم
            </CardTitle>
            <Star className="h-5 w-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{avgRating}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              التصنيفات
            </CardTitle>
            <BarChart3 className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {stats.categoriesBreakdown?.length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories Breakdown */}
      {stats.categoriesBreakdown && stats.categoriesBreakdown.length > 0 && (
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">توزيع التصنيفات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {stats.categoriesBreakdown.map((cat) => (
                <Badge
                  key={cat.category}
                  variant="outline"
                  className="px-4 py-2 text-sm bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-700"
                >
                  {translateCategory(cat.category)} ({cat.count})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="البحث بالاسم أو العنوان أو اسم المالك..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="تصفية حسب التصنيف" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">جميع التصنيفات</SelectItem>
            {uniqueCategories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {translateCategory(cat)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Places Table */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>قائمة الأماكن ({filteredPlaces.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-emerald-500" />
              جاري تحميل الأماكن...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">المكان</TableHead>
                  <TableHead className="text-right">العنوان</TableHead>
                  <TableHead className="text-right">التصنيف</TableHead>
                  <TableHead className="text-right">التقييم</TableHead>
                  <TableHead className="text-right">المالك</TableHead>
                  <TableHead className="text-right">تاريخ الإضافة</TableHead>
                  <TableHead className="text-right">آخر تحديث</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPlaces.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-12 text-muted-foreground"
                    >
                      <MapPin className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-lg font-medium">لا توجد أماكن</p>
                      <p className="text-sm">لم يتم العثور على أماكن مطابقة</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPlaces.map((place) => (
                    <TableRow key={place.id} className="group hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{place.name}</div>
                            <div className="text-[11px] text-muted-foreground font-mono">
                              {place.placeId.substring(0, 20)}...
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm max-w-[200px] truncate" title={place.address}>
                          {place.address}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400"
                        >
                          {translateCategory(place.category)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-sm">
                            {place.rating || 0}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ({place.userRatingCount || 0})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {place.owner ? (
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">
                              {place.owner.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {place.owner.phone}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {format(new Date(place.createdAt), "dd MMM yyyy", {
                            locale: ar,
                          })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(place.lastUpdated), "dd MMM", {
                              locale: ar,
                            })}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          {/* View Details */}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setSelectedPlace(place)}
                              >
                                <Eye className="h-4 w-4 text-blue-500" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogTitle>تفاصيل المكان</DialogTitle>
                              {selectedPlace && (
                                <div className="space-y-6 pt-4" dir="rtl">
                                  {/* Name & Category */}
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <h3 className="text-xl font-bold">
                                        {selectedPlace.name}
                                      </h3>
                                      <Badge
                                        variant="outline"
                                        className="mt-2 bg-emerald-50 text-emerald-700 border-emerald-200"
                                      >
                                        {translateCategory(selectedPlace.category)}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-200">
                                      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                                      <span className="text-lg font-bold text-yellow-700">
                                        {selectedPlace.rating}
                                      </span>
                                      <span className="text-sm text-yellow-600">
                                        ({selectedPlace.userRatingCount} تقييم)
                                      </span>
                                    </div>
                                  </div>

                                  {/* Address */}
                                  <div className="flex items-start gap-3 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                                    <MapPin className="h-5 w-5 text-emerald-500 mt-0.5" />
                                    <div>
                                      <p className="text-sm font-medium">
                                        {selectedPlace.address}
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Place ID: {selectedPlace.placeId}
                                      </p>
                                    </div>
                                  </div>

                                  {/* AI Summary */}
                                  {selectedPlace.metadata?.aiSummary && (
                                    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-4 rounded-xl">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Star className="h-4 w-4 text-purple-500" />
                                        <h4 className="text-sm font-bold text-purple-800 dark:text-purple-300">ملخص ذكي</h4>
                                      </div>
                                      <p className="text-sm text-purple-700 dark:text-purple-400 leading-relaxed">
                                        {selectedPlace.metadata.aiSummary}
                                      </p>
                                    </div>
                                  )}

                                  {/* Owner Info */}
                                  {selectedPlace.owner && (
                                    <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
                                      <Users className="h-5 w-5 text-blue-500" />
                                      <div>
                                        <p className="text-sm font-medium">
                                          {selectedPlace.owner.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {selectedPlace.owner.phone}
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {/* Opening Hours */}
                                  {selectedPlace.metadata?.openingHours?.weekdayDescriptions && (
                                    <div>
                                      <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        ساعات العمل
                                      </h4>
                                      <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl space-y-1.5">
                                        {selectedPlace.metadata.openingHours.weekdayDescriptions.map(
                                          (desc: string, i: number) => (
                                            <p
                                              key={i}
                                              className="text-sm text-muted-foreground"
                                            >
                                              {desc}
                                            </p>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Reviews Preview */}
                                  {selectedPlace.metadata?.reviews &&
                                    selectedPlace.metadata.reviews.length > 0 && (
                                      <div>
                                        <h4 className="text-sm font-bold mb-3">
                                          أبرز التقييمات (
                                          {selectedPlace.metadata.reviews.length})
                                        </h4>
                                        <div className="space-y-3">
                                          {selectedPlace.metadata.reviews
                                            .slice(0, 3)
                                            .map((rev: any, i: number) => (
                                              <div
                                                key={i}
                                                className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg"
                                              >
                                                <div className="flex items-center justify-between mb-1">
                                                  <span className="text-sm font-medium">
                                                    {rev.authorAttribution?.displayName}
                                                  </span>
                                                  <div className="flex">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                      <Star
                                                        key={s}
                                                        className={`h-3 w-3 ${
                                                          s <= (rev.rating || 0)
                                                            ? "text-yellow-400 fill-yellow-400"
                                                            : "text-gray-300"
                                                        }`}
                                                      />
                                                    ))}
                                                  </div>
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                  {rev.text?.text}
                                                </p>
                                              </div>
                                            ))}
                                        </div>
                                      </div>
                                    )}

                                  {/* Metadata */}
                                  <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                                    <div>
                                      <p className="text-xs text-muted-foreground">
                                        تاريخ الإضافة
                                      </p>
                                      <p className="text-sm font-medium">
                                        {format(
                                          new Date(selectedPlace.createdAt),
                                          "dd MMMM yyyy",
                                          { locale: ar }
                                        )}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground">
                                        آخر تحديث
                                      </p>
                                      <p className="text-sm font-medium">
                                        {format(
                                          new Date(selectedPlace.lastUpdated),
                                          "dd MMMM yyyy",
                                          { locale: ar }
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          {/* Edit */}
                          <Dialog
                            open={editPlace?.id === place.id}
                            onOpenChange={(open) => {
                              if (!open) setEditPlace(null);
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openEdit(place)}
                              >
                                <Edit className="h-4 w-4 text-orange-500" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogTitle>تعديل المكان</DialogTitle>
                              <div className="space-y-4 pt-4" dir="rtl">
                                <div>
                                  <label className="text-sm font-medium mb-1.5 block">
                                    الاسم
                                  </label>
                                  <Input
                                    value={editForm.name}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        name: e.target.value,
                                      })
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium mb-1.5 block">
                                    العنوان
                                  </label>
                                  <Input
                                    value={editForm.address}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        address: e.target.value,
                                      })
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium mb-1.5 block">
                                    التصنيف
                                  </label>
                                  <Input
                                    value={editForm.category}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        category: e.target.value,
                                      })
                                    }
                                    placeholder="مثال: restaurant, cafe, hotel"
                                  />
                                </div>
                                <div className="flex gap-3 pt-2">
                                  <Button
                                    onClick={handleEditSave}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                                  >
                                    حفظ التعديلات
                                  </Button>
                                  <DialogClose asChild>
                                    <Button variant="outline" className="flex-1">
                                      إلغاء
                                    </Button>
                                  </DialogClose>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          {/* Refresh from Google */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRefresh(place.id)}
                            disabled={refreshingId === place.id}
                          >
                            <RefreshCw
                              className={`h-4 w-4 text-emerald-500 ${
                                refreshingId === place.id ? "animate-spin" : ""
                              }`}
                            />
                          </Button>

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDelete(place.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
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
