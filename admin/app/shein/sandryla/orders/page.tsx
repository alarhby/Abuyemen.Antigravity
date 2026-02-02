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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { MessageCircle, ShoppingBag, MapPin, CreditCard } from "lucide-react";

export default function SandrylaOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await apiService.getSandrylaAdminOrders();
      setOrders(data);
    } catch (e) {
      console.error(e);
      toast.error("فشل تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await apiService.updateSandrylaOrderStatus(id, status);
      toast.success("تم تحديث الحالة بنجاح");
      fetchOrders();
    } catch (e) {
      toast.error("فشل تحديث الحالة");
    }
  };

  const getStatusBadge = (status: string) => {
    const labels: any = {
      'PENDING': { label: 'بانتظار التأكيد', color: 'bg-amber-100 text-amber-700' },
      'PAID': { label: 'تم الدفع', color: 'bg-emerald-100 text-emerald-700' },
      'SHIPPED': { label: 'تم الشحن', color: 'bg-blue-100 text-blue-700' },
      'DELIVERED': { label: 'مكتمل', color: 'bg-slate-100 text-slate-700' },
      'CANCELED': { label: 'ملغي', color: 'bg-rose-100 text-rose-700' },
    };
    const config = labels[status] || { label: status, color: 'bg-gray-100' };
    return <Badge className={`${config.color} border-none`}>{config.label}</Badge>;
  };

  return (
    <div className="p-8 space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة طلبات المتجر</h1>
        <Button variant="outline" onClick={fetchOrders} className="gap-2">
            جاري التحديث...
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>كافة الطلبات</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">جاري التحميل...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا توجد طلبات حتى الآن</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">رقم الطلب</TableHead>
                  <TableHead className="text-right">العميل</TableHead>
                  <TableHead className="text-right">العنوان</TableHead>
                  <TableHead className="text-right">المنتجات</TableHead>
                  <TableHead className="text-right">طريقة الدفع</TableHead>
                  <TableHead className="text-right">الإجمالي</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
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
                        <span className="font-medium">{order.customerName}</span>
                        <span className="text-xs text-muted-foreground">{order.customerPhone}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-xs max-w-[200px]">
                        <span>{order.city}، {order.district}</span>
                        <span className="text-muted-foreground">{order.street}، {order.houseNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                       <div className="flex flex-col gap-1">
                          {order.items.map((item: any, i: number) => (
                            <span key={i} className="text-xs truncate max-w-[150px]">
                               {item.product.name} (x{item.quantity})
                            </span>
                          ))}
                       </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        <CreditCard className="w-3 h-3" />
                        {order.paymentMethod === 'BANK_TRANSFER' ? 'بطاقة/تحويل' : 'نقداً'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold text-emerald-600">{order.finalPrice} ر.س</TableCell>
                    <TableCell>
                      <Select 
                        value={order.status} 
                        onValueChange={(val) => updateStatus(order.id, val)}
                      >
                         <SelectTrigger className="w-[130px] h-8 text-xs">
                           <SelectValue placeholder="الحالة" />
                         </SelectTrigger>
                         <SelectContent>
                            <SelectItem value="PENDING">بانتظار التأكيد</SelectItem>
                            <SelectItem value="PAID">تم الدفع</SelectItem>
                            <SelectItem value="SHIPPED">تم الشحن</SelectItem>
                            <SelectItem value="DELIVERED">مكتمل</SelectItem>
                            <SelectItem value="CANCELED">ملغي</SelectItem>
                         </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-xs">
                      {format(new Date(order.createdAt), "dd MMM HH:mm", { locale: ar })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="gap-2 bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100"
                          onClick={() => {
                            const msg = `مرحباً ${order.customerName}، بخصوص طلبك رقم #${order.id.slice(0, 8)}`;
                            window.open(`https://wa.me/${order.customerPhone.replace('+', '')}?text=${encodeURIComponent(msg)}`, '_blank');
                          }}
                        >
                          <MessageCircle className="w-4 h-4" />
                          واتساب
                        </Button>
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
