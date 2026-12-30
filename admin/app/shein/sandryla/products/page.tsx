"use client";

import { useEffect, useState, useRef } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import Link from "next/link";
import { Plus, Pencil, Trash2, ExternalLink, Image as ImageIcon, Upload, X, FolderPlus } from "lucide-react";
import { fixImageUrl } from "@/lib/utils";

const SIZES = [
  { label: "S", value: "S" },
  { label: "M", value: "M" },
  { label: "L", value: "L" },
  { label: "XL", value: "XL" },
  { label: "XXL", value: "XXL" },
  { label: "XXXL", value: "XXXL" },
  { label: "FREE SIZE", value: "FREE SIZE" },
];

export default function SandrylaProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [marketTypeFilter, setMarketTypeFilter] = useState<string>(""); // New filter
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    marketType: "شي ان", // New field - default to "شي ان"
    category: "",
    size: "",
    weight: undefined, // New field - weight in Kg
    quantity: 1,
    price: 0,
    shippingFeeKsa: 0,
    sheinLink: "",
    images: [] as string[],
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [marketTypeFilter]); // Refetch when filter changes

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let data = await apiService.getSandrylaAdminProducts();
      // Filter by market type if selected
      if (marketTypeFilter) {
        data = data.filter((p: any) => p.marketType === marketTypeFilter);
      }
      setProducts(data);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل المنتجات");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await apiService.getSandrylaCategories();
      setCategories(data);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل التصنيفات");
    }
  };

  const handleSaveProduct = async () => {
    try {
      if (!formData.name || !formData.category || !formData.marketType) {
        toast.error("يرجى ملء الحقول الأساسية (الاسم، نوع السوق، التصنيف)");
        return;
      }

      if (editingProduct) {
        await apiService.updateSandrylaProduct(editingProduct.id, formData);
        toast.success("تم تحديث المنتج بنجاح");
      } else {
        await apiService.createSandrylaProduct(formData);
        toast.success("تم إضافة المنتج بنجاح");
      }
      setIsDialogOpen(false);
      resetForm();
      fetchProducts();
    } catch (e) {
      toast.error("حدث خطأ أثناء حفظ المنتج");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    try {
      await apiService.deleteSandrylaProduct(id);
      toast.success("تم حذف المنتج");
      fetchProducts();
    } catch (e) {
      toast.error("فشل حذف المنتج");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const result = await apiService.uploadImage(file);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, result.url]
      }));
      toast.success("تم رفع الصورة بنجاح");
    } catch (error) {
      console.error(error);
      toast.error("فشل رفع الصورة");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      marketType: "شي ان",
      category: "",
      size: "",
      weight: undefined,
      quantity: 1,
      price: 0,
      shippingFeeKsa: 0,
      sheinLink: "",
      images: [],
    });
    setEditingProduct(null);
  };

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة منتجات Sandryla</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if(!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة منتج جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogTitle>{editingProduct ? "تعديل منتج" : "إضافة منتج جديد"}</DialogTitle>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>نوع السوق *</Label>
                <Select 
                  value={formData.marketType} 
                  onValueChange={(val) => setFormData({...formData, marketType: val})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع السوق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="شي ان">شي ان</SelectItem>
                    <SelectItem value="سوق الملح">سوق الملح</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم المنتج *</Label>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>التصنيف *</Label>
                    <Link
                      href="/shein/sandryla/categories"
                      className="text-xs text-emerald-600 hover:underline flex items-center gap-1"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      إضافة تصنيف جديد
                    </Link>
                  </div>
                  {categories.length === 0 ? (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3 space-y-2">
                      <p className="text-xs text-amber-800 dark:text-amber-200 font-medium">
                        لا توجد تصنيفات سابقة للمنتجات. يجب إضافة تصنيف واحد على الأقل أولاً.
                      </p>
                      <Button asChild size="sm" variant="default" className="w-full gap-1.5">
                        <Link href="/shein/sandryla/categories">
                          <FolderPlus className="w-4 h-4" />
                          الانتقال لإضافة اسم تصنيف جديد
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <Select 
                      value={formData.category} 
                      onValueChange={(val) => setFormData({...formData, category: val})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر التصنيف" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.nameAr || cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>المقاس</Label>
                  <Select 
                    value={formData.size || "none"} 
                    onValueChange={(val) => setFormData({...formData, size: val === "none" ? "" : val})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المقاس" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">بدون مقاس</SelectItem>
                      {SIZES.map(s => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>الوزن (كغ)</Label>
                  <Input 
                    type="number"
                    step="0.1"
                    placeholder="0.5"
                    value={formData.weight || ""} 
                    onChange={(e) => setFormData({...formData, weight: e.target.value ? parseFloat(e.target.value) : null as any})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>الكمية المتوفرة</Label>
                  <Input 
                    type="number"
                    value={formData.quantity} 
                    onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>رابط شي ان (اختياري)</Label>
                <Input 
                  placeholder="https://ar.shein.com/..."
                  value={formData.sheinLink} 
                  onChange={(e) => setFormData({...formData, sheinLink: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>السعر (ريال)</Label>
                  <Input 
                    type="number"
                    value={formData.price} 
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>رسوم الشحن للسعودية (ريال)</Label>
                  <Input 
                    type="number"
                    value={formData.shippingFeeKsa} 
                    onChange={(e) => setFormData({...formData, shippingFeeKsa: parseFloat(e.target.value)})} 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label>صور المنتج</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.images.map((url, index) => (
                    <div key={index} className="relative group w-20 h-24 rounded border overflow-hidden">
                      <img src={fixImageUrl(url)} className="w-full h-full object-cover" alt="" />
                      <button 
                        onClick={() => removeImage(index)}
                        className="absolute top-0 right-0 bg-rose-500 text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-20 h-24 rounded border border-dashed border-primary/50 flex flex-col items-center justify-center gap-1 hover:bg-primary/5 transition-colors disabled:opacity-50"
                  >
                    <Upload className="w-5 h-5 text-primary" />
                    <span className="text-[10px] font-bold text-primary">{uploading ? "جاري الرفع" : "رفع صورة"}</span>
                  </button>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                />
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">أو أدخل روابط الصور يدوياً (رابط في كل سطر)</Label>
                  <Textarea 
                    placeholder="https://example.com/image1.jpg"
                    value={formData.images.join("\n")} 
                    onChange={(e) => setFormData({...formData, images: e.target.value.split("\n").filter(l => l.trim())})} 
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveProduct} disabled={uploading}>
                 {editingProduct ? "تحديث المنتج" : "حفظ المنتج"}
               </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="w-48">
              <Label className="text-sm">تصفية حسب نوع السوق</Label>
              <Select 
                value={marketTypeFilter || "all"} 
                onValueChange={(val) => setMarketTypeFilter(val === "all" ? "" : val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="جميع أنواع السوق" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع أنواع السوق</SelectItem>
                  <SelectItem value="شي ان">شي ان</SelectItem>
                  <SelectItem value="سوق الملح">سوق الملح</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <CardTitle>قائمة المنتجات</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">جاري التحميل...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الصورة</TableHead>
                  <TableHead className="text-right">المنتج</TableHead>
                  <TableHead className="text-right">السوق</TableHead>
                  <TableHead className="text-right">التصنيف</TableHead>
                  <TableHead className="text-right">المقاس</TableHead>
                  <TableHead className="text-right">الوزن (كغ)</TableHead>
                  <TableHead className="text-right">المخزون</TableHead>
                  <TableHead className="text-right">السعر</TableHead>
                  <TableHead className="text-right">الشحن (KSA)</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                     <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">لا توجد منتجات حالياً</TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        {p.images?.[0] ? (
                          <img src={fixImageUrl(p.images[0].url)} className="w-12 h-16 object-cover rounded" alt="" />
                        ) : (
                          <div className="w-12 h-16 bg-muted flex items-center justify-center rounded">
                            <ImageIcon className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell><Badge variant="outline">{p.marketType}</Badge></TableCell>
                      <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                      <TableCell>{p.size}</TableCell>
                      <TableCell>{p.weight ? `${p.weight} كغ` : "-"}</TableCell>
                      <TableCell>
                        <Badge variant={p.quantity > 5 ? "secondary" : "destructive"}>
                          {p.quantity}
                        </Badge>
                      </TableCell>
                      <TableCell>{p.price} ر.س</TableCell>
                      <TableCell>{p.shippingFeeKsa} ر.س</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="icon" variant="ghost" onClick={() => {
                              setEditingProduct(p);
                              setFormData({
                                  name: p.name,
                                  description: p.description || "",
                                  marketType: p.marketType || "شي ان",
                                  category: p.category,
                                  size: p.size,
                                  weight: p.weight,
                                  quantity: p.quantity,
                                  price: p.price,
                                  shippingFeeKsa: p.shippingFeeKsa,
                                  sheinLink: p.sheinLink || "",
                                  images: p.images.map((img: any) => img.url),
                              });
                              setIsDialogOpen(true);
                          }}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDeleteProduct(p.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          {p.sheinLink && (
                            <Button size="icon" variant="ghost" asChild>
                              <a href={p.sheinLink} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </Button>
                          )}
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
