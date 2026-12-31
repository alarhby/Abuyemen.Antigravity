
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
import { apiService } from "@/lib/api";
import { fixImageUrl } from "@/lib/utils";

// Interfaces
interface SheinOrder {
  id: string;
  cartLink: string;
  description?: string;
  status: string;
  totalPrice?: number;
  appFee?: number;
  shippingFee?: number;
  finalPrice?: number;
  currency: string;
  createdAt: string;
  user: {
      name: string;
      phone: string;
  };
  paymentProofUrl?: string;
  yemenShipmentDetails?: any;
}

interface SheinStatus {
    id: string;
    labelAr: string;
    labelEn: string;
    value: string;
    color: string;
    order: number;
}

export default function SheinOrdersPage() {
    const [orders, setOrders] = useState<SheinOrder[]>([]);
    const [statuses, setStatuses] = useState<SheinStatus[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<SheinOrder | null>(null);
    const [statusFilter, setStatusFilter] = useState("ALL");
    
    // Action States
    const [price, setPrice] = useState("");
    const [fee, setFee] = useState("");
    const [shipFee, setShipFee] = useState("");
    const [deliveryName, setDeliveryName] = useState("");
    const [deliveryPhone, setDeliveryPhone] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    
    // Fetch data
    useEffect(() => {
        fetchOrders();
        fetchStatuses();
    }, [statusFilter]);

    const fetchStatuses = async () => {
        try {
            const data = await apiService.getSheinStatuses();
            setStatuses(data);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await apiService.getSheinOrders(statusFilter === "ALL" ? undefined : statusFilter);
            setOrders(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    
    const updatePrice = async (id: string) => {
        try {
            await apiService.updateSheinOrderPrice(id, {
                totalPrice: parseFloat(price) || 0,
                appFee: parseFloat(fee) || 0,
                shippingFee: parseFloat(shipFee) || 0,
                currency: 'SAR'
            });

            toast.success("تم تحديد السعر وإرساله للعميل بنجاح");
            setIsDialogOpen(false);
            setPrice("");
            setFee("");
            setShipFee("");
            fetchOrders();
        } catch (e) {
            toast.error("حدث خطأ أثناء تحديث السعر");
            console.error(e);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            await apiService.updateSheinOrderStatus(id, status);
            fetchOrders();
            toast.success("تم تحديث الحالة");
        } catch (e) {
            toast.error("فشل تحديث الحالة");
        }
    }
    
    const updateShipping = async (id: string) => {
        try {
            const details = {
                yemenShipmentDetails: JSON.stringify({ deliveryPersonName: deliveryName, deliveryPersonPhone: deliveryPhone }),
                status: 'SHIPPED_TO_YEMEN'
            };
            await apiService.updateSheinShippingDetails(id, details);
            fetchOrders();
            toast.success("تم تحديث بيانات الشحن");
        } catch (e) {
            toast.error("فشل تحديث بيانات الشحن");
        }
    }

    const getStatusLabel = (value: string) => {
        const status = statuses.find(s => s.value === value);
        return status?.labelAr || value;
    };

    const getStatusColor = (value: string) => {
        const status = statuses.find(s => s.value === value);
        return status?.color || '#6B7280';
    };

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة طلبات شي ان</h1>
        <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="تصفية حسب الحالة" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">الكل</SelectItem>
                    {statuses.filter(s => s.value).map(s => (
                        <SelectItem key={s.id} value={s.value}>{s.labelAr}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الطلبات الحديثة</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا توجد طلبات</div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">رقم الطلب</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">الرابط / الوصف</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">السعر</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}</TableCell>
                  <TableCell>
                      <div className="flex flex-col">
                          <span>{order.user?.name || 'غير معروف'}</span>
                          <span className="text-xs text-muted-foreground">{order.user?.phone || '-'}</span>
                      </div>
                  </TableCell>
                  <TableCell>
                      <div className="flex flex-col">
                          {order.description && <span className="font-semibold text-sm">{order.description}</span>}
                          <a href={order.cartLink} target="_blank" rel="noopener noreferrer" className="text-[#0050D4] underline text-xs truncate max-w-[150px] block">
                              رابط السلة
                          </a>
                      </div>
                  </TableCell>
                  <TableCell>
                      <Select 
                        value={order.status} 
                        onValueChange={(val) => updateStatus(order.id, val)}
                      >
                          <SelectTrigger className="w-[140px] h-8 text-xs">
                              <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                              {statuses.filter(s => s.value).map(s => (
                                  <SelectItem key={s.id} value={s.value}>
                                      <div className="flex items-center gap-2">
                                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                                          {s.labelAr}
                                      </div>
                                  </SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </TableCell>
                  <TableCell>{order.finalPrice ? `${order.finalPrice} ${order.currency}` : '-'}</TableCell>
                  <TableCell>{format(new Date(order.createdAt), "dd MMM yyyy", { locale: ar })}</TableCell>
                  <TableCell>
                      {/* ACTION BUTTONS BASED ON STATUS */}
                      <div className="flex gap-2">
                        {['PENDINGREVIEW', 'PENDINGPAYMENT'].includes(order.status) && (
                             <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="secondary" size="sm" onClick={() => {
                                        setPrice(order.totalPrice?.toString() || "");
                                        setFee(order.appFee?.toString() || "");
                                        setShipFee(order.shippingFee?.toString() || "");
                                    }}>تحديد السعر</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogTitle>تحديد تكلفة الطلب</DialogTitle>
                                    <div className="space-y-4 pt-4">
                                        <div className="grid gap-2">
                                            <label>إجمالي السلة (ريال)</label>
                                            <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
                                        </div>
                                        <div className="grid gap-2">
                                            <label>رسوم الخدمة (ريال)</label>
                                            <Input type="number" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="0.00" />
                                        </div>
                                        <div className="grid gap-2">
                                            <label>رسوم الشحن (ريال)</label>
                                            <Input type="number" value={shipFee} onChange={(e) => setShipFee(e.target.value)} placeholder="0.00" />
                                        </div>
                                        <Button onClick={() => updatePrice(order.id)}>حفظ وإرسال للعميل</Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}

                        {order.status === 'PENDINGPAYMENT' && order.paymentProofUrl && (
                            <div className="flex gap-2">
                                <Button size="sm" onClick={() => window.open(fixImageUrl(order.paymentProofUrl), '_blank')}>عرض الإيصال</Button>
                                <Button size="sm" onClick={() => updateStatus(order.id, 'PAID')}>تأكيد الدفع</Button>
                            </div>
                        )}
                        
                        {order.status === 'PAID' && (
                             <Button size="sm" onClick={() => updateStatus(order.id, 'PURCHASED')}>تم الشراء</Button>
                        )}

                        {order.status === 'IN_KSA' && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button size="sm">شحن لليمن</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogTitle>بيانات الشحن لليمن</DialogTitle>
                                     <div className="space-y-4 pt-4">
                                        <div className="grid gap-2">
                                            <label>اسم المندوب</label>
                                            <Input onChange={(e) => setDeliveryName(e.target.value)} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label>رقم المندوب</label>
                                            <Input onChange={(e) => setDeliveryPhone(e.target.value)} />
                                        </div>
                                        <Button onClick={() => updateShipping(order.id)}>تأكيد الشحن</Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}
                      </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
