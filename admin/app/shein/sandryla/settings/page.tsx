"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { Save, MessageCircle, Landmark } from "lucide-react";

export default function SandrylaSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    whatsappNumber: "",
    bankName: "",
    iban: "",
    accountHolder: "",
    maxShippingFee: 30,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await apiService.getSandrylaAdminSettings();
      if (data) {
        setFormData({
          whatsappNumber: data.whatsappNumber || "",
          bankName: data.bankName || "",
          iban: data.iban || "",
          accountHolder: data.accountHolder || "",
          maxShippingFee: data.maxShippingFee || 30,
        });
      }
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل الإعدادات");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await apiService.updateSandrylaAdminSettings(formData);
      toast.success("تم حفظ الإعدادات بنجاح");
    } catch (e) {
      toast.error("فشل حفظ الإعدادات");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>;

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">إعدادات المتجر</h1>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
            <Save className="w-4 h-4" />
            حفظ التغييرات
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                تواصل واتساب
            </CardTitle>
            <CardDescription>
                رقم الواتساب الرسمي لاستقبال تأكيدات الطلبات من العملاء
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>رقم الواتساب (مع رمز الدولة)</Label>
              <Input 
                placeholder="966500000000"
                value={formData.whatsappNumber}
                onChange={(e) => setFormData({...formData, whatsappNumber: e.target.value})}
              />
              <p className="text-xs text-muted-foreground">
                  استخدم تنسيق الأرقام فقط بدون + أو مسافات.
              </p>
            </div>
            
            <div className="space-y-2 pt-4 border-t">
              <Label>الحد الأقصى لرسوم الشحن (SAR)</Label>
              <Input 
                type="number"
                placeholder="30"
                value={formData.maxShippingFee}
                onChange={(e) => setFormData({...formData, maxShippingFee: Number(e.target.value)})}
              />
              <p className="text-xs text-muted-foreground">
                  عند شراء عدة قطع، لا يتجاوز إجمالي الشحن هذا المبلغ.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-blue-600" />
                بيانات التحويل البنكي
            </CardTitle>
            <CardDescription>
                تظهر هذه البيانات للعملاء الذين يختارون "تحويل بنكي" عند الدفع
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>اسم البنك</Label>
              <Input 
                placeholder="مثال: مصرف الراجحي"
                value={formData.bankName}
                onChange={(e) => setFormData({...formData, bankName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>رقم الآيبان (IBAN)</Label>
              <Input 
                placeholder="SA0000000000000000000000"
                value={formData.iban}
                onChange={(e) => setFormData({...formData, iban: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>اسم صاحب الحساب</Label>
              <Input 
                value={formData.accountHolder}
                onChange={(e) => setFormData({...formData, accountHolder: e.target.value})}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
