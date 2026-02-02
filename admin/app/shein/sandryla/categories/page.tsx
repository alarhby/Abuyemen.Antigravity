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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function SandrylaCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "",
    nameAr: "",
    description: "",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await apiService.getSandrylaCategories();
      setCategories(data);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCategory = async () => {
    try {
      if (!formData.name) {
        toast.error("يرجى ملء اسم التصنيف");
        return;
      }

      if (editingCategory) {
        await apiService.updateSandrylaCategory(editingCategory.id, formData);
        toast.success("تم تحديث التصنيف بنجاح");
      } else {
        await apiService.createSandrylaCategory(formData);
        toast.success("تم إضافة التصنيف بنجاح");
      }
      setIsDialogOpen(false);
      resetForm();
      fetchCategories();
    } catch (e) {
      toast.error("حدث خطأ أثناء حفظ التصنيف");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا التصنيف؟")) return;
    try {
      await apiService.deleteSandrylaCategory(id);
      toast.success("تم حذف التصنيف");
      fetchCategories();
    } catch (e) {
      toast.error("فشل حذف التصنيف");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      nameAr: "",
      description: "",
    });
    setEditingCategory(null);
  };

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة تصنيفات Sandryla</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if(!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة تصنيف جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogTitle>{editingCategory ? "تعديل التصنيف" : "إضافة تصنيف جديد"}</DialogTitle>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>اسم التصنيف (إنجليزي) *</Label>
                <Input 
                  placeholder="e.g. Electronics"
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>اسم التصنيف (عربي)</Label>
                <Input 
                  placeholder="مثال: إلكترونيات"
                  value={formData.nameAr} 
                  onChange={(e) => setFormData({...formData, nameAr: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف (اختياري)</Label>
                <Input 
                  placeholder="وصف التصنيف"
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                />
              </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveCategory}>
                 {editingCategory ? "تحديث التصنيف" : "حفظ التصنيف"}
               </Button>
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
            <div className="text-center py-8">جاري التحميل...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الاسم (إنجليزي)</TableHead>
                  <TableHead className="text-right">الاسم (عربي)</TableHead>
                  <TableHead className="text-right">الوصف</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                     <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">لا توجد تصنيفات حالياً</TableCell>
                  </TableRow>
                ) : (
                  categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell>{cat.nameAr || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{cat.description || "-"}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="icon" variant="ghost" onClick={() => {
                              setEditingCategory(cat);
                              setFormData({
                                  name: cat.name,
                                  nameAr: cat.nameAr || "",
                                  description: cat.description || "",
                              });
                              setIsDialogOpen(true);
                          }}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDeleteCategory(cat.id)}>
                            <Trash2 className="w-4 h-4" />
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

