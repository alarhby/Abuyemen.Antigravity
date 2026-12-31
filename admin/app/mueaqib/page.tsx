'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  ClipboardList,
  Clock,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  Search,
  Eye,
  EyeOff,
  Briefcase,
  RefreshCw,
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const ICON_OPTIONS = [
  { value: 'business-outline', label: 'وزارة التجارة / شركات' },
  { value: 'people-outline', label: 'الموارد البشرية / العمل' },
  { value: 'airplane-outline', label: 'الجوازات / التأشيرات' },
  { value: 'car-outline', label: 'المرور / المركبات' },
  { value: 'shield-checkmark-outline', label: 'التأمينات / التوثيق' },
  { value: 'receipt-outline', label: 'الزكاة والضريبة والجمارك' },
  { value: 'flash-outline', label: 'الكهرباء والمياه' },
  { value: 'laptop-outline', label: 'خدمات إلكترونية' },
  { value: 'document-text-outline', label: 'معاملات عامة' },
  { value: 'briefcase-outline', label: 'أعمال ومؤسسات' },
  { value: 'card-outline', label: 'هويات وإقامات' },
  { value: 'globe-outline', label: 'خارجية وسفارات' },
];

export default function MueaqibAdmin() {
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [moaqebs, setMoaqebs] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingRequests, setLoadingRequests] = useState(false);

  // Filters for requests
  const [requestSearch, setRequestSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Request details modal
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedMoaqebId, setSelectedMoaqebId] = useState<string>('');
  const [assignLoading, setAssignLoading] = useState(false);

  // Service Add / Edit modal
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<any | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    icon: 'document-text-outline',
    isActive: true,
  });
  const [savingService, setSavingService] = useState(false);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchAllRequests();
    fetchMoaqebs();
  }, []);

  const fetchServices = async () => {
    setLoadingServices(true);
    try {
      const res = await fetch(`${API_URL}/mueaqib/admin/services`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    } catch {
      // Fallback to public services endpoint if needed
      try {
        const res = await fetch(`${API_URL}/mueaqib/services`);
        const data = await res.json();
        setServices(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Failed to fetch services:', e);
      }
    } finally {
      setLoadingServices(false);
    }
  };

  const fetchAllRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await fetch(`${API_URL}/mueaqib/admin/requests`);
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const fetchMoaqebs = async () => {
    try {
      const res = await fetch(`${API_URL}/users?isMoaqeb=true`);
      const data = await res.json();
      setMoaqebs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch moaqebs:', error);
    }
  };

  const openCreateService = () => {
    setEditingService(null);
    setServiceForm({
      name: '',
      description: '',
      icon: 'document-text-outline',
      isActive: true,
    });
    setIsServiceDialogOpen(true);
  };

  const openEditService = (svc: any) => {
    setEditingService(svc);
    setServiceForm({
      name: svc.name || '',
      description: svc.description || '',
      icon: svc.icon || 'document-text-outline',
      isActive: svc.isActive !== false,
    });
    setIsServiceDialogOpen(true);
  };

  const handleSaveService = async () => {
    if (!serviceForm.name.trim()) {
      toast.error('يرجى إدخال اسم الخدمة');
      return;
    }
    setSavingService(true);
    try {
      const url = editingService
        ? `${API_URL}/mueaqib/services/${editingService.id}`
        : `${API_URL}/mueaqib/services`;
      const method = editingService ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceForm),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success(editingService ? 'تم تحديث الخدمة بنجاح' : 'تمت إضافة الخدمة بنجاح');
      setIsServiceDialogOpen(false);
      await fetchServices();
    } catch {
      toast.error('حدث خطأ أثناء حفظ الخدمة');
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceActive = async (svc: any) => {
    try {
      const res = await fetch(`${API_URL}/mueaqib/services/${svc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !svc.isActive }),
      });
      if (!res.ok) throw new Error('Toggle failed');
      toast.success(!svc.isActive ? 'تم تفعيل ظهور الخدمة في التطبيق' : 'تم إخفاء الخدمة من التطبيق');
      await fetchServices();
    } catch {
      toast.error('فشل تحديث حالة الخدمة');
    }
  };

  const handleDeleteService = async (svc: any) => {
    if (!confirm(`هل أنت متأكد من حذف خدمة "${svc.name}"؟`)) return;
    try {
      const res = await fetch(`${API_URL}/mueaqib/services/${svc.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      const result = await res.json().catch(() => ({}));
      if (result.deactivated) {
        toast.info(result.message || 'تم إخفاء الخدمة لارتباطها بطلبات سابقة');
      } else {
        toast.success('تم حذف الخدمة بنجاح');
      }
      await fetchServices();
    } catch {
      toast.error('فشل حذف الخدمة');
    }
  };

  const handleMoveService = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length || reordering) return;

    const next = [...services];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setServices(next);
    setReordering(true);

    try {
      const res = await fetch(`${API_URL}/mueaqib/services/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: next.map((s) => s.id) }),
      });
      if (!res.ok) throw new Error('Reorder failed');
      toast.success('تم حفظ الترتيب الجديد للخدمات');
    } catch {
      toast.error('فشل حفظ الترتيب');
      await fetchServices();
    } finally {
      setReordering(false);
    }
  };

  const assignRequest = async () => {
    if (!selectedRequest || !selectedMoaqebId) return;
    setAssignLoading(true);
    try {
      const res = await fetch(`${API_URL}/mueaqib/admin/requests/${selectedRequest.id}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moaqebId: selectedMoaqebId }),
      });
      if (res.ok) {
        toast.success('تم إسناد الطلب للمعقب بنجاح');
        setIsDetailsOpen(false);
        setSelectedRequest(null);
        setSelectedMoaqebId('');
        fetchAllRequests();
      } else {
        toast.error('فشل إسناد الطلب');
      }
    } catch {
      toast.error('حدث خطأ أثناء إسناد الطلب');
    } finally {
      setAssignLoading(false);
    }
  };

  const openDetails = (req: any) => {
    setSelectedRequest(req);
    setSelectedMoaqebId(req.moaqebId || '');
    setIsDetailsOpen(true);
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
      if (requestSearch.trim()) {
        const q = requestSearch.trim().toLowerCase();
        const hay = [
          req.service?.name,
          req.contactName,
          req.contactPhone,
          req.contactCity,
          req.user?.name,
          req.user?.phone,
          req.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [requests, statusFilter, requestSearch]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'PENDING').length;
    const completed = requests.filter((r) => r.status === 'COMPLETED').length;
    const activeServices = services.filter((s) => s.isActive !== false).length;
    return {
      totalRequests: requests.length,
      pending,
      completed,
      activeServices,
    };
  }, [requests, services]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="outline" className="bg-[#FFDCC3] text-[#904D00] border-[#904D00]/20">قيد الانتظار</Badge>;
      case 'ACCEPTED':
        return <Badge variant="outline" className="bg-[#EAF1FF] text-[#0050D4] border-[#0050D4]/20">تم القبول</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="outline" className="bg-[#EADDFF] text-[#732EE4] border-[#732EE4]/20">قيد التنفيذ</Badge>;
      case 'COMPLETED':
        return <Badge variant="outline" className="bg-[#C9FFDF] text-[#005C3C] border-[#006945]/20">مكتمل</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline" className="bg-[#FFEFEF] text-[#B90035] border-[#B90035]/20">ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">نظام التعقيب والخدمات العامة</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            إدارة خدمات التعقيب، ترتيب ظهورها في التطبيق، ومتابعة طلبات العملاء (المسجلين والزوار)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              fetchServices();
              fetchAllRequests();
            }}
          >
            <RefreshCw className="w-4 h-4 ml-1.5" />
            تحديث
          </Button>
          <Button size="sm" onClick={openCreateService}>
            <Plus className="w-4 h-4 ml-1.5" />
            إضافة خدمة جديدة
          </Button>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">إجمالي الطلبات</p>
              <p className="text-2xl font-mono font-bold mt-1">{stats.totalRequests}</p>
            </div>
            <div className="w-10 h-10 rounded-[12px] bg-[#EAF1FF] text-[#0050D4] flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">قيد الانتظار</p>
              <p className="text-2xl font-mono font-bold mt-1 text-[#904D00]">{stats.pending}</p>
            </div>
            <div className="w-10 h-10 rounded-[12px] bg-[#FFDCC3] text-[#904D00] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">الطلبات المكتملة</p>
              <p className="text-2xl font-mono font-bold mt-1 text-primary">{stats.completed}</p>
            </div>
            <div className="w-10 h-10 rounded-[12px] bg-[#C9FFDF] text-[#005C3C] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">الخدمات النشطة</p>
              <p className="text-2xl font-mono font-bold mt-1">
                {stats.activeServices} <span className="text-xs font-normal text-muted-foreground">/ {services.length}</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-[12px] bg-[#E2DFFF] text-[#4D44E3] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="services" className="w-full space-y-4">
        <TabsList className="bg-card border border-border/80 p-1 rounded-[12px] inline-flex">
          <TabsTrigger value="services" className="rounded-[9px] px-5 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <FileText className="ml-2 h-4 w-4" />
            إدارة الخدمات والترتيب ({services.length})
          </TabsTrigger>
          <TabsTrigger value="requests" className="rounded-[9px] px-5 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <ClipboardList className="ml-2 h-4 w-4" />
            طلبات العملاء ({requests.length})
          </TabsTrigger>
        </TabsList>

        {/* SERVICES MANAGEMENT TAB */}
        <TabsContent value="services">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/60">
              <div>
                <CardTitle className="text-lg">قائمة خدمات التعقيب</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  استخدم أزرار الأسهم (↑ ↓) لتحديد ترتيب ظهور البطاقات في شاشة التعقيب بالتطبيق مباشرة
                </p>
              </div>
              <Button size="sm" onClick={openCreateService}>
                <Plus className="w-4 h-4 ml-1.5" />
                خدمة جديدة
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {loadingServices ? (
                <div className="py-12 text-center text-muted-foreground">جاري تحميل الخدمات...</div>
              ) : services.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">لا توجد خدمات مضافة حالياً</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-28 text-right">الترتيب</TableHead>
                      <TableHead className="text-right">اسم الخدمة</TableHead>
                      <TableHead className="text-right">الوصف والتفاصيل</TableHead>
                      <TableHead className="text-right w-24">الطلبات</TableHead>
                      <TableHead className="text-right w-28">الحالة</TableHead>
                      <TableHead className="text-right w-40">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {services.map((svc, idx) => (
                      <TableRow key={svc.id} className={svc.isActive === false ? 'opacity-60' : ''}>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-xs font-bold w-6 text-center text-muted-foreground">
                              #{idx + 1}
                            </span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              disabled={idx === 0 || reordering}
                              onClick={() => handleMoveService(idx, -1)}
                              title="تحريك للأعلى"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              disabled={idx === services.length - 1 || reordering}
                              onClick={() => handleMoveService(idx, 1)}
                              title="تحريك للأسفل"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-foreground whitespace-nowrap">
                          {svc.name}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-md">
                          <p className="line-clamp-2">{svc.description || 'لا يوجد وصف'}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-mono">
                            {svc._count?.requests ?? 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {svc.isActive !== false ? (
                            <Badge variant="outline" className="bg-[#C9FFDF] text-[#005C3C] border-[#006945]/20">
                              ظاهرة
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-secondary text-muted-foreground">
                              مخفية
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleToggleServiceActive(svc)}
                              title={svc.isActive !== false ? 'إخفاء من التطبيق' : 'إظهار في التطبيق'}
                            >
                              {svc.isActive !== false ? (
                                <Eye className="w-4 h-4 text-primary" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                              )}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => openEditService(svc)}
                              title="تعديل الخدمة"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-[#B90035] hover:bg-[#FFEFEF]"
                              onClick={() => handleDeleteService(svc)}
                              title="حذف الخدمة"
                            >
                              <Trash2 className="w-4 h-4" />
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
        </TabsContent>

        {/* REQUESTS TAB */}
        <TabsContent value="requests">
          <Card>
            <CardHeader className="pb-4 border-b border-border/60">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-lg">طلبات التعقيب الواردة</CardTitle>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative w-64">
                    <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={requestSearch}
                      onChange={(e) => setRequestSearch(e.target.value)}
                      placeholder="بحث بالاسم، الجوال، أو الخدمة..."
                      className="pr-9"
                    />
                  </div>
                  <div className="w-40">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="الحالة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">جميع الحالات</SelectItem>
                        <SelectItem value="PENDING">قيد الانتظار</SelectItem>
                        <SelectItem value="ACCEPTED">تم القبول</SelectItem>
                        <SelectItem value="IN_PROGRESS">قيد التنفيذ</SelectItem>
                        <SelectItem value="COMPLETED">مكتمل</SelectItem>
                        <SelectItem value="CANCELLED">ملغي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loadingRequests ? (
                <div className="py-12 text-center text-muted-foreground">جاري تحميل الطلبات...</div>
              ) : filteredRequests.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">لا توجد طلبات مطابقة حالياً</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">الخدمة</TableHead>
                      <TableHead className="text-right">العميل وبيانات التواصل</TableHead>
                      <TableHead className="text-right">تفاصيل الطلب</TableHead>
                      <TableHead className="text-right">المعقب المسند</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">الإجراء</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((req) => {
                      const clientName = req.contactName || req.user?.name || 'عميل';
                      const clientPhone = req.contactPhone || req.user?.phone || '—';
                      const isGuest = !req.userId;
                      return (
                        <TableRow key={req.id}>
                          <TableCell className="font-bold whitespace-nowrap">
                            {req.service?.name || 'خدمة عامة'}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 font-semibold text-sm">
                                <span>{clientName}</span>
                                {isGuest && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                    زائر
                                  </Badge>
                                )}
                              </div>
                              <div className="text-xs font-mono text-muted-foreground">{clientPhone}</div>
                              {req.contactCity && (
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {req.contactCity}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <p className="text-sm text-muted-foreground line-clamp-2">{req.description}</p>
                          </TableCell>
                          <TableCell>
                            {req.moaqeb ? (
                              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                                {req.moaqeb.name}
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">غير مسند</span>
                            )}
                          </TableCell>
                          <TableCell>{getStatusBadge(req.status)}</TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {req.createdAt
                              ? format(new Date(req.createdAt), 'dd MMM yyyy', { locale: ar })
                              : '—'}
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline" onClick={() => openDetails(req)}>
                              التفاصيل والإسناد
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add / Edit Service Dialog */}
      <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
        <DialogContent className="sm:max-w-[520px]" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editingService ? 'تعديل الخدمة' : 'إضافة خدمة تعقيب جديدة'}</DialogTitle>
            <DialogDescription>
              أدخل اسم الخدمة وتفاصيلها والأيقونة المناسبة لتظهر للمستخدمين في التطبيق.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>اسم الخدمة *</Label>
              <Input
                value={serviceForm.name}
                onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                placeholder="مثال: خدمات الجوازات"
              />
            </div>
            <div className="space-y-1.5">
              <Label>وصف وتفاصيل الخدمة</Label>
              <Textarea
                rows={4}
                value={serviceForm.description}
                onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                placeholder="اذكر تفاصيل المعاملات المشمولة في هذه الخدمة..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>الأيقونة في التطبيق</Label>
                <Select
                  value={serviceForm.icon}
                  onValueChange={(val) => setServiceForm({ ...serviceForm, icon: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر أيقونة" />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>حالة الظهور</Label>
                <Select
                  value={serviceForm.isActive ? 'active' : 'hidden'}
                  onValueChange={(val) =>
                    setServiceForm({ ...serviceForm, isActive: val === 'active' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">ظاهرة في التطبيق</SelectItem>
                    <SelectItem value="hidden">مخفية مؤقتاً</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsServiceDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSaveService} disabled={savingService}>
              {savingService ? 'جاري الحفظ...' : editingService ? 'حفظ التعديلات' : 'إضافة الخدمة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Details & Assign Moaqeb Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[540px]" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل طلب التعقيب</DialogTitle>
            <DialogDescription>
              مراجعة بيانات العميل وتفاصيل المعاملة وإسنادها لأحد المعقّبين.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-[12px] bg-secondary/60 border border-border/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base">{selectedRequest.service?.name}</span>
                  {getStatusBadge(selectedRequest.status)}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-primary" />
                    <span>{selectedRequest.contactName || selectedRequest.user?.name || 'زائر'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <Phone className="w-4 h-4 text-primary" />
                    <span>{selectedRequest.contactPhone || selectedRequest.user?.phone || '—'}</span>
                  </div>
                  {selectedRequest.contactCity && (
                    <div className="flex items-center gap-1.5 col-span-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedRequest.contactCity}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">تفاصيل الطلب</Label>
                <div className="p-3 rounded-[10px] border border-border bg-card text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedRequest.description}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>إسناد إلى معقّب</Label>
                <Select value={selectedMoaqebId} onValueChange={setSelectedMoaqebId}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر معقّباً لتنفيذ الطلب..." />
                  </SelectTrigger>
                  <SelectContent>
                    {moaqebs.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name} {m.phone ? `(${m.phone})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              إغلاق
            </Button>
            <Button onClick={assignRequest} disabled={assignLoading || !selectedMoaqebId}>
              {assignLoading ? 'جاري الإسناد...' : 'حفظ الإسناد'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
