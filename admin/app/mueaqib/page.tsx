'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash, FileText, ClipboardList, Clock, CheckCircle, User, Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function MueaqibAdmin() {
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [newService, setNewService] = useState({ name: '', description: '', icon: '' });
  const [loading, setLoading] = useState(false);
  
  const [moaqebs, setMoaqebs] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedMoaqebId, setSelectedMoaqebId] = useState<string>('');
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchAllRequests();
    fetchMoaqebs();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch(`${API_URL}/mueaqib/services`);
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    }
  };

  const fetchAllRequests = async () => {
      try {
          const res = await fetch(`${API_URL}/mueaqib/admin/requests`);
          const data = await res.json();
          setRequests(Array.isArray(data) ? data : []);
      } catch (error) {
          console.error('Failed to fetch requests:', error);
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

  const addService = async () => {
    if (!newService.name) return;
    setLoading(true);
    try {
      await fetch(`${API_URL}/mueaqib/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      });
      setNewService({ name: '', description: '', icon: '' });
      fetchServices();
    } catch (error) {
      console.error('Failed to add service:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignRequest = async () => {
    if (!selectedRequest || !selectedMoaqebId) return;
    setAssignLoading(true);
    try {
      const res = await fetch(`${API_URL}/mueaqib/admin/requests/${selectedRequest.id}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moaqebId: selectedMoaqebId })
      });
      
      if (res.ok) {
        setIsDetailsOpen(false);
        setSelectedRequest(null);
        setSelectedMoaqebId('');
        fetchAllRequests();
      }
    } catch (error) {
      console.error('Failed to assign request:', error);
    } finally {
      setAssignLoading(false);
    }
  };

  const openDetails = (req: any) => {
    setSelectedRequest(req);
    setSelectedMoaqebId(req.moaqebId || '');
    setIsDetailsOpen(true);
  };

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'PENDING': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">قيد الانتظار</Badge>;
          case 'ACCEPTED': return <Badge variant="outline" className="bg-[#EAF1FF] dark:bg-[#0050D4]/15 text-blue-700 border-blue-200">تم القبول</Badge>;
          case 'IN_PROGRESS': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">قيد التنفيذ</Badge>;
          case 'COMPLETED': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">مكتمل</Badge>;
          case 'CANCELLED': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">ملغي</Badge>;
          default: return <Badge>{status}</Badge>;
      }
  };

  return (
    <div className="p-8 space-y-6" dir="rtl">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold gradient-heading">نظام التعقيب</h1>
      </div>

      <Tabs defaultValue="requests" className="w-full">
        <TabsList className="bg-background/50 backdrop-blur-md mb-6 p-1 border border-border/40 rounded-xl inline-flex">
          <TabsTrigger value="requests" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all px-6 py-2">
            <ClipboardList className="ml-2 h-4 w-4" /> جميع الطلبات
          </TabsTrigger>
          <TabsTrigger value="services" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all px-6 py-2">
            <FileText className="ml-2 h-4 w-4" /> إدارة الخدمات
          </TabsTrigger>
        </TabsList>

        <TabsContent value="services">
          <Card className="border-border/40 bg-background/50 backdrop-blur-md shadow-xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/30">
              <CardTitle className="text-xl font-bold flex items-center">
                <FileText className="ml-2 h-5 w-5 text-primary" /> إضافة خدمة جديدة
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4 mb-8 items-end">
                <div className="flex-1 space-y-2 w-full">
                  <label className="text-sm font-bold text-muted-foreground mr-1">اسم الخدمة</label>
                  <Input 
                    value={newService.name} 
                    onChange={(e) => setNewService({...newService, name: e.target.value})}
                    placeholder="مثال: الجوازات، البلدية..."
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="flex-1 space-y-2 w-full">
                  <label className="text-sm font-bold text-muted-foreground mr-1">الوصف</label>
                  <Input 
                    value={newService.description} 
                    onChange={(e) => setNewService({...newService, description: e.target.value})}
                    placeholder="شرح موجز للخدمة"
                    className="h-11 rounded-xl"
                  />
                </div>
                <Button onClick={addService} disabled={loading} className="emerald-gradient hover:opacity-90 h-11 px-8 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95">
                  <Plus className="ml-2 h-5 w-5" /> إضافة خدمة
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((s) => (
                  <div key={s.id} className="flex justify-between items-center p-5 border border-border/40 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all duration-300 group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 emerald-gradient rounded-xl flex items-center justify-center text-white shadow-inner">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{s.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">{s.description || 'لا يوجد وصف'}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-[#B90035] hover:text-red-700 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
                {services.length === 0 && (
                  <div className="col-span-full text-center p-12 text-muted-foreground bg-muted/20 border-2 border-dashed border-border/40 rounded-3xl">
                    <FileText className="mx-auto h-12 w-12 opacity-20 mb-4" />
                    <p className="font-medium">لا توجد خدمات مضافة بعد</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card className="border-border/40 bg-background/50 backdrop-blur-md shadow-xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/30">
              <CardTitle className="text-xl font-bold flex items-center">
                <ClipboardList className="ml-2 h-5 w-5 text-primary" /> الطلبات المتاحة في السوق
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground">
                      <th className="p-4 font-bold border-b border-border/40">الخدمة</th>
                      <th className="p-4 font-bold border-b border-border/40">العميل</th>
                      <th className="p-4 font-bold border-b border-border/40">المعقب</th>
                      <th className="p-4 font-bold border-b border-border/40">الحالة</th>
                      <th className="p-4 font-bold border-b border-border/40">التاريخ</th>
                      <th className="p-4 font-bold border-b border-border/40 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req) => (
                      <tr key={req.id} className="border-b border-border/40 hover:bg-muted/10 transition-colors">
                        <td className="p-4 font-bold">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-primary/15 text-emerald-800">
                                {req.service?.name}
                            </Badge>
                          </div>
                        </td>
                        <td className="p-4 font-medium">{req.user?.name || 'غير معروف'}</td>
                        <td className="p-4">
                          {req.moaqeb ? (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-primary" />
                              <span className="font-medium">{req.moaqeb.name}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">--</span>
                          )}
                        </td>
                        <td className="p-4">{getStatusBadge(req.status)}</td>
                        <td className="p-4 text-xs text-muted-foreground">
                          {format(new Date(req.createdAt), 'dd MMMM yyyy HH:mm', { locale: ar })}
                        </td>
                        <td className="p-4 text-center">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="rounded-lg h-9"
                            onClick={() => openDetails(req)}
                          >
                            تفاصيل
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {requests.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-muted-foreground">
                            <Clock className="mx-auto h-12 w-12 opacity-20 mb-4" />
                            <p className="font-medium">لا توجد طلبات نشطة حالياً</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
               تفاصيل الطلب 
               {selectedRequest && getStatusBadge(selectedRequest.status)}
            </DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-muted-foreground block">الخدمة المطلوبة</label>
                  <div className="flex items-center gap-2 text-lg font-medium p-3 bg-muted/40 rounded-lg border border-border/50">
                    <FileText className="h-5 w-5 text-primary" />
                    {selectedRequest.service?.name}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="text-sm font-bold text-muted-foreground block">العميل</label>
                  <div className="flex items-center gap-2 text-lg font-medium p-3 bg-muted/40 rounded-lg border border-border/50">
                    <User className="h-5 w-5 text-primary" />
                    {selectedRequest.user?.name}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-muted-foreground block">وصف الطلب</label>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/50 text-base leading-relaxed">
                  {selectedRequest.description}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-1">
                  <label className="text-sm font-bold text-muted-foreground block">تاريخ الطلب</label>
                  <div className="flex items-center gap-2 text-sm p-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {format(new Date(selectedRequest.createdAt), 'PPP p', { locale: ar })}
                  </div>
                </div>
                {selectedRequest.moaqeb && (
                   <div className="space-y-1">
                    <label className="text-sm font-bold text-muted-foreground block">المعقب المسؤول</label>
                    <div className="flex items-center gap-2 text-sm p-2 font-bold text-primary">
                      <CheckCircle className="h-4 w-4" />
                      {selectedRequest.moaqeb.name}
                    </div>
                  </div>
                )}
              </div>

              {/* Assignment Section */}
              {!selectedRequest.moaqeb && selectedRequest.status === 'PENDING' && (
                <div className="bg-[#EAF1FF] dark:bg-[#0050D4]/15/50 border border-blue-100 p-4 rounded-xl space-y-3">
                  <label className="text-sm font-bold text-blue-800 flex items-center gap-2">
                    <User className="h-4 w-4" /> إسناد الطلب لمعقب
                  </label>
                  <div className="flex gap-2">
                    <Select value={selectedMoaqebId} onValueChange={setSelectedMoaqebId}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="اختر المعقب..." />
                      </SelectTrigger>
                      <SelectContent>
                        {moaqebs.map((m) => (
                           <SelectItem key={m.id} value={m.id}>{m.name || m.phone}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={assignRequest} disabled={!selectedMoaqebId || assignLoading} className="bg-[#0050D4] hover:bg-blue-700 text-white">
                      إسناد
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mt-6 sm:justify-start">
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
