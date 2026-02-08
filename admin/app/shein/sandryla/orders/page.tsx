"use client";

import { useEffect, useState, useMemo, useCallback, memo } from "react";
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
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { MessageCircle, CreditCard, RefreshCw, Search, Filter, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

// Memoized Order Row Component
const OrderRow = memo(({ 
  order, 
  onStatusUpdate, 
  onWhatsAppClick 
}: { 
  order: any; 
  onStatusUpdate: (id: string, status: string) => void;
  onWhatsAppClick: (order: any) => void;
}) => {
  return (
    <TableRow className="hover:bg-muted/50 transition-colors">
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
          {order.items.slice(0, 2).map((item: any, i: number) => (
            <span key={i} className="text-xs truncate max-w-[150px]">
              {item.product.name} (x{item.quantity})
            </span>
          ))}
          {order.items.length > 2 && (
            <span className="text-xs text-muted-foreground">+{order.items.length - 2} المزيد</span>
          )}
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
          onValueChange={(val) => onStatusUpdate(order.id, val)}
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
        <Button 
          size="sm" 
          variant="secondary" 
          className="gap-2 bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100"
          onClick={() => onWhatsAppClick(order)}
        >
          <MessageCircle className="w-4 h-4" />
          واتساب
        </Button>
      </TableCell>
    </TableRow>
  );
});

OrderRow.displayName = "OrderRow";

// Loading Skeleton Component
const OrdersLoadingSkeleton = () => (
  <div className="space-y-3">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex gap-4 items-center">
        <Skeleton className="h-12 w-20" />
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 w-24" />
        <Skeleton className="h-12 w-24" />
      </div>
    ))}
  </div>
);

export default function SandrylaOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const debouncedSearch = useDebounce(searchQuery, 300);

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

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchOrders();
    setIsRefreshing(false);
    toast.success("تم تحديث الطلبات");
  }, []);

  const updateStatus = useCallback(async (id: string, status: string) => {
    try {
      await apiService.updateSandrylaOrderStatus(id, status);
      toast.success("تم تحديث الحالة بنجاح");
      // Optimistic update
      setOrders(prev => prev.map(order => 
        order.id === id ? { ...order, status } : order
      ));
    } catch (e) {
      toast.error("فشل تحديث الحالة");
      // Revert on error
      fetchOrders();
    }
  }, []);

  const handleWhatsAppClick = useCallback((order: any) => {
    const msg = `مرحباً ${order.customerName}، بخصوص طلبك رقم #${order.id.slice(0, 8)}`;
    window.open(`https://wa.me/${order.customerPhone.replace('+', '')}?text=${encodeURIComponent(msg)}`, '_blank');
  }, []);

  // Filtered and searched orders with memoization
  const filteredOrders = useMemo(() => {
    let result = orders;

    // Filter by status
    if (statusFilter !== "ALL") {
      result = result.filter(order => order.status === statusFilter);
    }

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(order => 
        order.customerName.toLowerCase().includes(query) ||
        order.customerPhone.includes(query) ||
        order.id.toLowerCase().includes(query) ||
        order.city.toLowerCase().includes(query)
      );
    }

    return result;
  }, [orders, statusFilter, debouncedSearch]);

  // Statistics
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'PENDING').length;
    const paid = orders.filter(o => o.status === 'PAID').length;
    const shipped = orders.filter(o => o.status === 'SHIPPED').length;
    const totalRevenue = orders
      .filter(o => o.status !== 'CANCELED')
      .reduce((sum, o) => sum + (parseFloat(o.finalPrice) || 0), 0);

    return { total, pending, paid, shipped, totalRevenue };
  }, [orders]);

  const exportOrders = useCallback(() => {
    const csv = [
      ['رقم الطلب', 'العميل', 'الهاتف', 'المدينة', 'الحالة', 'الإجمالي', 'التاريخ'].join(','),
      ...filteredOrders.map(order => [
        order.id,
        order.customerName,
        order.customerPhone,
        order.city,
        order.status,
        order.finalPrice,
        format(new Date(order.createdAt), "yyyy-MM-dd HH:mm")
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `orders_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    toast.success("تم تصدير الطلبات");
  }, [filteredOrders]);

  return (
    <div className="p-4 md:p-8 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">إدارة طلبات المتجر</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filteredOrders.length} من {orders.length} طلب
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRefresh} 
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
          <Button 
            variant="outline" 
            onClick={exportOrders}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الطلبات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">بانتظار التأكيد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">تم الدفع</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{stats.paid}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">تم الشحن</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.shipped}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الإيرادات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{stats.totalRevenue.toFixed(2)} ر.س</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم، الهاتف، رقم الطلب، أو المدينة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="w-4 h-4 ml-2" />
                <SelectValue placeholder="تصفية حسب الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">جميع الحالات</SelectItem>
                <SelectItem value="PENDING">بانتظار التأكيد</SelectItem>
                <SelectItem value="PAID">تم الدفع</SelectItem>
                <SelectItem value="SHIPPED">تم الشحن</SelectItem>
                <SelectItem value="DELIVERED">مكتمل</SelectItem>
                <SelectItem value="CANCELED">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>كافة الطلبات</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <OrdersLoadingSkeleton />
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg">لا توجد طلبات {searchQuery || statusFilter !== "ALL" ? "تطابق البحث" : "حتى الآن"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
                  {filteredOrders.map((order) => (
                    <OrderRow
                      key={order.id}
                      order={order}
                      onStatusUpdate={updateStatus}
                      onWhatsAppClick={handleWhatsAppClick}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
