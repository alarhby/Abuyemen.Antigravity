
"use client";

import { useEffect, useState } from "react";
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
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { Trash2, Edit, Plus, Eye, EyeOff } from "lucide-react";

interface AdCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string | null;
  color: string;
  order: number;
  isActive: boolean;
  _count?: { ads: number };
}

export default function AdCategoriesPage() {
  const [categories, setCategories] = useState<AdCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdCategory | null>(null);

  // Form states
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#3B82F6");
  const [order, setOrder] = useState("0");

  const icons = [
    { value: 'home', label: 'منزل' },
    { value: 'car', label: 'سيارة' },
    { value: 'laptop', label: 'لابتوب' },
    { value: 'sofa', label: 'أثاث' },
    { value: 'tshirt', label: 'ملابس' },
    { value: 'briefcase', label: 'عمل' },
    { value: 'tools', label: 'أدوات' },
    { value: 'paw', label: 'حيوان' },
    { value: 'food', label: 'طعام' },
    { value: 'cube', label: 'أخرى' },
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await apiService.getClassifiedAdsCategories(true);
      setCategories(data);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNameAr("");
    setNameEn("");
    setIcon("");
    setColor("#3B82F6");
    setOrder("0");
    setEditingCategory(null);
  };

  const handleSave = async () => {
    const payload = {
      nameAr,
      nameEn,
      icon: icon || null,
      color,
      order: parseInt(order),
    };

    try {
      if (editingCategory) {
        await apiService.updateClassifiedAdCategory(editingCategory.id, payload);
        toast.success("تم التحديث بنجاح");
      } else {
        await apiService.createClassifiedAdCategory(payload);
        toast.success("تم الإضافة بنجاح");
      }

      setIsDialogOpen(false);
      resetForm();
      fetchCategories();
    } catch (e) {
      toast.error("خطأ في الاتصال بالخادم");
    }
  };

  const handleEdit = (category: AdCategory) => {
    setEditingCategory(category);
    setNameAr(category.nameAr);
    setNameEn(category.nameEn);
    setIcon(category.icon || "");
    setColor(category.color);
    setOrder(category.order.toString());
    setIsDialogOpen(true);
  };

  const handleToggleActive = async (category: AdCategory) => {
    try {
      await apiService.updateClassifiedAdCategory(category.id, { isActive: !category.isActive });
      toast.success(category.isActive ? "تم إخفاء التصنيف" : "تم إظهار التصنيف");
      fetchCategories();
    } catch (e) {
      toast.error("فشل تنفيذ العملية");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا التصنيف؟")) return;

    try {
      await apiService.deleteClassifiedAdCategory(id);
      toast.success("تم الحذف بنجاح");
      fetchCategories();
    } catch (e: any) {
      toast.error(e.message || "خطأ في الحذف");
    }
  };

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة التصنيفات</h1>
          <p className="text-muted-foreground mt-1">إضافة وتعديل تصنيفات الإعلانات المبوبة</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة تصنيف جديد
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>{editingCategory ? "تعديل تصنيف" : "إضافة تصنيف جديد"}</DialogTitle>
            <div className="space-y-4 pt-4 text-right" dir="rtl">
              <div className="grid gap-2">
                <label className="text-sm font-medium">الاسم بالعربي *</label>
                <Input 
                  value={nameAr} 
                  onChange={(e) => setNameAr(e.target.value)} 
                  placeholder="مثلاً: سيارات"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">الاسم بالإنجليزي *</label>
                <Input 
                  value={nameEn} 
                  onChange={(e) => setNameEn(e.target.value)} 
                  placeholder="مثلاً: Vehicles"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">الأيقونة</label>
                <Select value={icon} onValueChange={setIcon}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر أيقونة" />
                  </SelectTrigger>
                  <SelectContent>
                    {icons.map((ic) => (
                      <SelectItem key={ic.value} value={ic.value}>{ic.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">اللون</label>
                <div className="flex gap-2">
                  <Input 
                    type="color" 
                    value={color} 
                    onChange={(e) => setColor(e.target.value)} 
                    className="w-20 h-10 p-1"
                  />
                  <Input 
                    value={color} 
                    onChange={(e) => setColor(e.target.value)} 
                    placeholder="#000000"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">الترتيب</label>
                <Input 
                  type="number" 
                  value={order} 
                  onChange={(e) => setOrder(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter className="mt-4 gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSave} disabled={!nameAr || !nameEn}>حفظ التغييرات</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة التصنيفات</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الترتيب</TableHead>
                  <TableHead className="text-right">الاسم (عربي)</TableHead>
                  <TableHead className="text-right">الاسم (إنجليزي)</TableHead>
                  <TableHead className="text-right">اللون</TableHead>
                  <TableHead className="text-right">الإعلانات</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right w-[150px]">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      لا توجد تصنيفات
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.order}</TableCell>
                      <TableCell className="font-semibold">{category.nameAr}</TableCell>
                      <TableCell>{category.nameEn}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-6 h-6 rounded-full" 
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-xs text-muted-foreground">{category.color}</span>
                        </div>
                      </TableCell>
                      <TableCell>{category._count?.ads || 0}</TableCell>
                      <TableCell>
                        <Badge variant={category.isActive ? "default" : "secondary"}>
                          {category.isActive ? "نشط" : "مخفي"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(category)}>
                            <Edit className="w-4 h-4 text-[#0050D4]" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleToggleActive(category)}>
                            {category.isActive ? (
                              <EyeOff className="w-4 h-4 text-yellow-500" />
                            ) : (
                              <Eye className="w-4 h-4 text-green-500" />
                            )}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(category.id)}>
                            <Trash2 className="w-4 h-4 text-[#B90035]" />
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
