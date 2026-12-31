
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
import { toast } from "sonner";
import { Trash2, Edit, Plus } from "lucide-react";
import { apiService } from "@/lib/api";

interface SheinStatus {
  id: string;
  labelAr: string;
  labelEn: string;
  value: string;
  color: string;
  order: number;
}

export default function SheinStatusesPage() {
    const [statuses, setStatuses] = useState<SheinStatus[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingStatus, setEditingStatus] = useState<SheinStatus | null>(null);
    const [loading, setLoading] = useState(true);

    // Form states
    const [labelAr, setLabelAr] = useState("");
    const [labelEn, setLabelEn] = useState("");
    const [value, setValue] = useState("");
    const [color, setColor] = useState("#3B82F6");
    const [order, setOrder] = useState("0");

    useEffect(() => {
        fetchStatuses();
    }, []);

    const fetchStatuses = async () => {
        setLoading(true);
        try {
            const data = await apiService.getSheinStatuses();
            setStatuses(data);
        } catch (e) {
            console.error(e);
            toast.error("فشل تحميل الحالات");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setLabelAr("");
        setLabelEn("");
        setValue("");
        setColor("#3B82F6");
        setOrder("0");
        setEditingStatus(null);
    };

    const handleSave = async () => {
        const payload = {
            labelAr,
            labelEn,
            value: value.toUpperCase().replace(/\s+/g, "_"),
            color,
            order: parseInt(order)
        };

        try {
            if (editingStatus) {
                await apiService.updateSheinStatus(editingStatus.id, payload);
                toast.success("تم التحديث بنجاح");
            } else {
                await apiService.createSheinStatus(payload);
                toast.success("تم الإضافة بنجاح");
            }

            setIsDialogOpen(false);
            resetForm();
            fetchStatuses();
        } catch (e) {
            toast.error("خطأ في الاتصال بالخادم");
        }
    };

    const handleEdit = (status: SheinStatus) => {
        setEditingStatus(status);
        setLabelAr(status.labelAr);
        setLabelEn(status.labelEn);
        setValue(status.value);
        setColor(status.color);
        setOrder(status.order.toString());
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذه الحالة؟")) return;

        try {
            await apiService.deleteSheinStatus(id);
            toast.success("تم الحذف بنجاح");
            fetchStatuses();
        } catch (e) {
            toast.error("خطأ في الحذف");
        }
    };

    return (
        <div className="p-8 space-y-8" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة حالات الشحن</h1>
                    <p className="text-muted-foreground mt-1">إضافة وتعديل الحالات التي تظهر للعملاء في تتبع الطلب</p>
                </div>
                
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="w-4 h-4" />
                            إضافة حالة جديدة
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle>{editingStatus ? "تعديل حالة" : "إضافة حالة جديدة"}</DialogTitle>
                        <div className="space-y-4 pt-4 text-right" dir="rtl">
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">الاسم بالعربي</label>
                                <Input value={labelAr} onChange={(e) => setLabelAr(e.target.value)} placeholder="مثلاً: تم الشحن" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">الاسم بالإنجليزي</label>
                                <Input value={labelEn} onChange={(e) => setLabelEn(e.target.value)} placeholder="مثلاً: Shipped" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">قيمة الحالة (برمجياً)</label>
                                <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="مثلاً: SHIPPED" disabled={!!editingStatus} />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">اللون</label>
                                <div className="flex gap-2">
                                    <Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-20 h-10 p-1" />
                                    <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="#000000" />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">الترتيب</label>
                                <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter className="mt-4 gap-2">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
                            <Button onClick={handleSave}>حفظ التغييرات</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>قائمة الحالات</CardTitle>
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
                                <TableHead className="text-right">القيمة البرمجية</TableHead>
                                <TableHead className="text-right">المظهر</TableHead>
                                <TableHead className="text-right w-[120px]">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {statuses.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        لا توجد حالات حالياً، قم بإضافة حالة جديدة.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                statuses.map((status) => (
                                    <TableRow key={status.id}>
                                        <TableCell>{status.order}</TableCell>
                                        <TableCell className="font-semibold">{status.labelAr}</TableCell>
                                        <TableCell>{status.labelEn}</TableCell>
                                        <TableCell className="font-mono text-xs uppercase">{status.value}</TableCell>
                                        <TableCell>
                                            <Badge style={{ backgroundColor: status.color, color: '#fff' }}>
                                                {status.labelAr}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(status)}>
                                                    <Edit className="w-4 h-4 text-[#0050D4]" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(status.id)}>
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
