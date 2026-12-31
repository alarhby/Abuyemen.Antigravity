"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Filter,
  X,
  RefreshCw,
  CheckSquare,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { apiService, API_URL, NewsSource } from "@/lib/api";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

interface NewsItem {
  id: string;
  title: string;
  summary?: string;
  imageUrl?: string;
  url: string;
  publishedAt: string;
  createdAt: string;
  viewCount: number;
  isBreaking: boolean;
  isHidden?: boolean;
  sourceId: string;
  source?: {
    name: string;
    logoUrl?: string;
  };
}

interface DuplicateGroup {
  title: string;
  count: number;
  items: NewsItem[];
}

export default function NewsItemsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("latest");
  const [limit] = useState(30);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Dialogs
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<NewsItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<NewsItem | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Duplicates
  const [duplicatesDialogOpen, setDuplicatesDialogOpen] = useState(false);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [isLoadingDuplicates, setIsLoadingDuplicates] = useState(false);
  const [selectedDuplicateIds, setSelectedDuplicateIds] = useState<Set<string>>(new Set());
  const [isDeletingDuplicates, setIsDeletingDuplicates] = useState(false);

  // Batch
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);

  const fetchItems = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
      });
      if (searchTerm) params.set("q", searchTerm);
      if (selectedSource !== "all") params.set("sourceId", selectedSource);

      const res = await fetch(`${API_URL}/news?${params}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.total || 0);
      }
    } catch (error) {
      console.error("Failed to fetch news", error);
      toast.error("فشل في تحميل الأخبار");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSources = async () => {
    try {
      const data = await apiService.getNewsSources();
      setSources(data);
    } catch {
      console.error("Failed to fetch sources");
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  useEffect(() => {
    fetchItems();
  }, [page, sortBy, selectedSource]);

  // Debounced search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setPage(1);
      fetchItems();
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  // Handlers
  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await apiService.deleteNewsItem(itemToDelete.id);
      toast.success("تم حذف الخبر بنجاح");
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      fetchItems();
    } catch {
      toast.error("فشل في حذف الخبر");
    }
  };

  const handleToggleVisibility = async (item: NewsItem) => {
    try {
      const newState = !item.isHidden;
      await apiService.toggleNewsVisibility(item.id, newState);
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isHidden: newState } : i))
      );
      toast.success(newState ? "تم إخفاء الخبر" : "تم إظهار الخبر");
    } catch {
      toast.error("فشل في تغيير حالة الخبر");
    }
  };

  const handleEditSave = async () => {
    if (!itemToEdit) return;
    try {
      await apiService.updateNewsItem(itemToEdit.id, { title: editTitle });
      toast.success("تم تحديث العنوان بنجاح");
      setEditDialogOpen(false);
      setItemToEdit(null);
      fetchItems();
    } catch {
      toast.error("فشل في تحديث الخبر");
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBatchDeleting(true);
    try {
      await apiService.batchDeleteNews(Array.from(selectedIds));
      toast.success(`تم حذف ${selectedIds.size} خبر بنجاح`);
      setSelectedIds(new Set());
      fetchItems();
    } catch {
      toast.error("فشل في الحذف الجماعي");
    } finally {
      setIsBatchDeleting(false);
    }
  };

  const handleFindDuplicates = async () => {
    setIsLoadingDuplicates(true);
    setDuplicatesDialogOpen(true);
    setSelectedDuplicateIds(new Set());
    try {
      const data = await apiService.findDuplicateNews();
      setDuplicateGroups(data || []);
    } catch {
      toast.error("فشل في البحث عن الأخبار المكررة");
    } finally {
      setIsLoadingDuplicates(false);
    }
  };

  const handleDeleteSelectedDuplicates = async () => {
    if (selectedDuplicateIds.size === 0) return;
    setIsDeletingDuplicates(true);
    try {
      await apiService.batchDeleteNews(Array.from(selectedDuplicateIds));
      toast.success(`تم حذف ${selectedDuplicateIds.size} خبر مكرر بنجاح`);
      // Refresh duplicates list
      const data = await apiService.findDuplicateNews();
      setDuplicateGroups(data || []);
      setSelectedDuplicateIds(new Set());
      fetchItems();
    } catch {
      toast.error("فشل في حذف الأخبار المكررة");
    } finally {
      setIsDeletingDuplicates(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((i) => i.id)));
    }
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalDuplicateItems = useMemo(
    () => duplicateGroups.reduce((sum, g) => sum + g.items.length, 0),
    [duplicateGroups]
  );

  const toggleDuplicateItem = (id: string) => {
    setSelectedDuplicateIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllDuplicatesExceptFirst = () => {
    const ids = new Set<string>();
    for (const group of duplicateGroups) {
      // Skip first item (keep it), select the rest
      for (let i = 1; i < group.items.length; i++) {
        ids.add(group.items[i].id);
      }
    }
    setSelectedDuplicateIds(ids);
  };

  return (
    <TooltipProvider>
      <motion.div
        className="space-y-6 animate-fade-in"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight gradient-heading">
              إدارة الأخبار
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              {totalItems > 0
                ? `إجمالي ${totalItems} خبر — صفحة ${page} من ${totalPages}`
                : "متابعة وإدارة الأخبار المجمعة"}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="outline"
              className="h-10 rounded-xl border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-600 flex items-center gap-2"
              onClick={handleFindDuplicates}
            >
              <Copy className="h-4 w-4" />
              كشف التكرار
            </Button>
            {selectedIds.size > 0 && (
              <Button
                variant="destructive"
                className="h-10 rounded-xl flex items-center gap-2"
                onClick={handleBatchDelete}
                disabled={isBatchDeleting}
              >
                <Trash2 className="h-4 w-4" />
                حذف المحدد ({selectedIds.size})
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
          <div className="relative w-full md:w-80 group">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="بحث في العناوين..."
              className="h-10 pr-10 rounded-xl bg-background/50 border-border/50 focus:border-primary transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Select value={selectedSource} onValueChange={(v) => { setSelectedSource(v); setPage(1); }}>
            <SelectTrigger className="w-full md:w-48 h-10 rounded-xl">
              <Filter className="h-4 w-4 ml-2 text-muted-foreground" />
              <SelectValue placeholder="المصدر" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المصادر</SelectItem>
              {sources.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
            <SelectTrigger className="w-full md:w-44 h-10 rounded-xl">
              <SelectValue placeholder="الترتيب" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">الأحدث أولاً</SelectItem>
              <SelectItem value="oldest">الأقدم أولاً</SelectItem>
              <SelectItem value="popular">الأكثر مشاهدة</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl" onClick={() => { setPage(1); fetchItems(); }}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold">لا توجد أخبار</h3>
            <p className="text-muted-foreground">لم يتم العثور على أخبار تطابق معايير البحث</p>
          </div>
        ) : (
          <div className="rounded-xl border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-12 text-center">
                    <Checkbox
                      checked={selectedIds.size === items.length && items.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="w-14 text-center">#</TableHead>
                  <TableHead className="min-w-[300px]">العنوان</TableHead>
                  <TableHead className="w-36">المصدر</TableHead>
                  <TableHead className="w-40">التاريخ</TableHead>
                  <TableHead className="w-24 text-center">المشاهدات</TableHead>
                  <TableHead className="w-20 text-center">الحالة</TableHead>
                  <TableHead className="w-44 text-center">إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow
                    key={item.id}
                    className={`group transition-colors ${
                      item.isHidden ? "opacity-50" : ""
                    } ${selectedIds.has(item.id) ? "bg-primary/5" : ""}`}
                  >
                    <TableCell className="text-center">
                      <Checkbox
                        checked={selectedIds.has(item.id)}
                        onCheckedChange={() => toggleSelectItem(item.id)}
                      />
                    </TableCell>
                    <TableCell className="text-center font-mono text-muted-foreground text-sm">
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-sm leading-snug line-clamp-2">
                          {item.title}
                        </span>
                        {item.isBreaking && (
                          <Badge variant="destructive" className="w-fit text-xs">
                            عاجل
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs whitespace-nowrap">
                        {item.source?.name || "غير معروف"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.publishedAt).toLocaleDateString("ar-YE", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm">
                      {item.viewCount.toLocaleString("ar-EG")}
                    </TableCell>
                    <TableCell className="text-center">
                      {item.isHidden ? (
                        <Badge variant="outline" className="text-xs text-[#B90035] border-red-500/30">
                          مخفي
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs text-green-600 border-green-500/30">
                          ظاهر
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              onClick={() => {
                                setItemToEdit(item);
                                setEditTitle(item.title);
                                setEditDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>تعديل</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              onClick={() => handleToggleVisibility(item)}
                            >
                              {item.isHidden ? (
                                <Eye className="h-3.5 w-3.5 text-green-600" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            {item.isHidden ? "إظهار" : "إخفاء"}
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              asChild
                            >
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>فتح الرابط</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-[#B90035] hover:text-[#B90035] hover:bg-[#B90035]/10"
                              onClick={() => {
                                setItemToDelete(item);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>حذف</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4">
            <Button
              variant="outline"
              className="h-10 w-10 rounded-full"
              disabled={page === 1}
              onClick={() => {
                setPage((p) => p - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              {Array.from(
                { length: Math.min(5, totalPages) },
                (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      className={`h-10 w-10 rounded-full text-sm ${
                        page === pageNum ? "emerald-gradient" : ""
                      }`}
                      onClick={() => {
                        setPage(pageNum);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {pageNum}
                    </Button>
                  );
                }
              )}
            </div>
            <Button
              variant="outline"
              className="h-10 w-10 rounded-full"
              disabled={page === totalPages}
              onClick={() => {
                setPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#B90035]">تأكيد الحذف</DialogTitle>
              <DialogDescription className="text-right pt-2">
                هل أنت متأكد من حذف هذا الخبر؟
                <span className="block mt-2 font-medium text-foreground line-clamp-2">
                  &quot;{itemToDelete?.title}&quot;
                </span>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:justify-start">
              <Button variant="destructive" onClick={handleDelete}>
                نعم، احذف
              </Button>
              <Button
                variant="ghost"
                onClick={() => setDeleteDialogOpen(false)}
              >
                إلغاء
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>تعديل عنوان الخبر</DialogTitle>
            </DialogHeader>
            <Input
              className="text-right h-11"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              dir="rtl"
            />
            <DialogFooter className="gap-2 sm:justify-start">
              <Button
                className="emerald-gradient"
                onClick={handleEditSave}
                disabled={!editTitle.trim()}
              >
                حفظ
              </Button>
              <Button variant="ghost" onClick={() => setEditDialogOpen(false)}>
                إلغاء
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Duplicates Dialog */}
        <Dialog
          open={duplicatesDialogOpen}
          onOpenChange={setDuplicatesDialogOpen}
        >
          <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Copy className="h-5 w-5 text-amber-500" />
                الأخبار المكررة
              </DialogTitle>
              <DialogDescription className="text-right">
                {isLoadingDuplicates
                  ? "جاري البحث عن الأخبار المكررة..."
                  : duplicateGroups.length === 0
                  ? "لا توجد أخبار مكررة 🎉"
                  : `تم العثور على ${duplicateGroups.length} مجموعة مكررة (${totalDuplicateItems} خبر)`}
              </DialogDescription>
            </DialogHeader>

            {isLoadingDuplicates ? (
              <div className="space-y-3 py-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-12 rounded-lg" />
                ))}
              </div>
            ) : duplicateGroups.length > 0 ? (
              <>
                <div className="flex items-center gap-3 pb-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg text-xs"
                    onClick={selectAllDuplicatesExceptFirst}
                  >
                    <CheckSquare className="h-3.5 w-3.5 ml-1" />
                    تحديد الكل (ما عدا الأول)
                  </Button>
                  {selectedDuplicateIds.size > 0 && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-lg text-xs"
                        onClick={() => setSelectedDuplicateIds(new Set())}
                      >
                        إلغاء التحديد
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        محدد: {selectedDuplicateIds.size}
                      </span>
                    </>
                  )}
                </div>
                <div className="overflow-y-auto flex-1 space-y-4 pr-1">
                  {duplicateGroups.map((group, gi) => (
                    <div
                      key={gi}
                      className="rounded-xl border border-border/50 overflow-hidden"
                    >
                      <div className="bg-amber-500/5 px-4 py-2 flex items-center justify-between">
                        <span className="text-sm font-bold line-clamp-1">
                          {group.title}
                        </span>
                        <Badge variant="secondary" className="text-xs shrink-0 mr-2">
                          {group.count} نسخة
                        </Badge>
                      </div>
                      <div className="divide-y divide-border/30">
                        {group.items.map((item, idx) => (
                          <div
                            key={item.id}
                            className={`flex items-center gap-3 px-4 py-2.5 text-sm ${
                              selectedDuplicateIds.has(item.id)
                                ? "bg-[#B90035]/5"
                                : ""
                            } ${idx === 0 ? "bg-green-500/5" : ""}`}
                          >
                            <Checkbox
                              checked={selectedDuplicateIds.has(item.id)}
                              onCheckedChange={() =>
                                toggleDuplicateItem(item.id)
                              }
                            />
                            {idx === 0 && (
                              <Badge className="bg-green-500/20 text-green-700 text-[10px] shrink-0">
                                الأصلي
                              </Badge>
                            )}
                            <span className="text-muted-foreground shrink-0">
                              {item.source?.name || "—"}
                            </span>
                            <span className="text-muted-foreground shrink-0 text-xs">
                              {new Date(item.publishedAt).toLocaleDateString(
                                "ar-YE",
                                {
                                  day: "numeric",
                                  month: "short",
                                }
                              )}
                            </span>
                            <span className="text-muted-foreground text-xs mr-auto">
                              👁 {item.viewCount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            <DialogFooter className="gap-2 sm:justify-start pt-3 border-t">
              {selectedDuplicateIds.size > 0 && (
                <Button
                  variant="destructive"
                  onClick={handleDeleteSelectedDuplicates}
                  disabled={isDeletingDuplicates}
                >
                  {isDeletingDuplicates
                    ? "جاري الحذف..."
                    : `حذف المحدد (${selectedDuplicateIds.size})`}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => setDuplicatesDialogOpen(false)}
              >
                إغلاق
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>
    </TooltipProvider>
  );
}
