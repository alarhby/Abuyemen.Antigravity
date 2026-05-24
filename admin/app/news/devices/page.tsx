'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Smartphone, Shield, Search, RefreshCw, AlertCircle, Calendar, User, Phone, Mail } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { apiService } from '@/lib/api';

interface Device {
  id: string;
  token: string;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    name: string;
    email: string;
    phone: string | null;
  } | null;
}

export default function RegisteredDevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getRegisteredDevices();
      setDevices(data || []);
    } catch (err: any) {
      console.error('Error fetching registered devices:', err);
      setError(err.message || 'فشل تحميل قائمة الأجهزة المسجلة. يرجى محاولة تحديث الصفحة.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const filteredDevices = devices.filter((device) => {
    const searchLower = searchQuery.toLowerCase();
    const tokenMatch = device.token.toLowerCase().includes(searchLower);
    const nameMatch = device.user?.name?.toLowerCase().includes(searchLower) || false;
    const emailMatch = device.user?.email?.toLowerCase().includes(searchLower) || false;
    const phoneMatch = device.user?.phone?.includes(searchLower) || false;
    return tokenMatch || nameMatch || emailMatch || phoneMatch;
  });

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ar-YE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4" style={{ direction: 'rtl' }}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground text-right">إدارة الأجهزة المسجلة</h1>
            <p className="text-sm text-muted-foreground text-right">
              عرض جميع الهواتف والأجهزة الذكية التي سجلت لتلقي الإشعارات الفورية
            </p>
          </div>
        </div>
        <Button
          onClick={fetchDevices}
          disabled={loading}
          variant="outline"
          className="h-10 px-4 rounded-xl flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          تحديث البيانات
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-bold text-sm">خطأ في جلب البيانات</AlertTitle>
          <AlertDescription className="text-xs mt-1">{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="border-border/50 shadow-sm text-right">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-muted-foreground">إجمالي الأجهزة</CardDescription>
            <CardTitle className="text-3xl font-black text-foreground">{devices.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] text-muted-foreground">جميع رموز الدفع (Push Tokens) النشطة في قاعدة البيانات</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm text-right">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-muted-foreground">أجهزة الأعضاء المسجلين</CardDescription>
            <CardTitle className="text-3xl font-black text-emerald-500">
              {devices.filter((d) => d.userId !== null).length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] text-muted-foreground">الأجهزة المرتبطة بحسابات مستخدمين نشطة في التطبيق</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm text-right">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold text-muted-foreground">أجهزة الزوار (المجهولين)</CardDescription>
            <CardTitle className="text-3xl font-black text-blue-500">
              {devices.filter((d) => d.userId === null).length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] text-muted-foreground">الأجهزة التي تستقبل الإشعارات دون الحاجة لتسجيل دخول</p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-6">
        <div className="relative flex-1">
          <Input
            placeholder="البحث عن جهاز بواسطة الرمز، اسم المستخدم، البريد الإلكتروني أو الهاتف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 text-right pr-4 h-11 rounded-xl border-border/50"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
        </div>
      </div>

      {/* Main Table */}
      <Card className="border-border/50 shadow-sm overflow-hidden text-right">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <div className="text-sm font-medium text-muted-foreground animate-pulse">جاري تحميل قائمة الأجهزة...</div>
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Smartphone className="w-12 h-12 text-muted-foreground/30" />
              <h3 className="text-base font-bold text-foreground">لا توجد أجهزة متطابقة</h3>
              <p className="text-xs text-muted-foreground">جرب البحث بكلمات مختلفة أو تأكد من تسجيل الأجهزة.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="border-b border-border/50">
                    <TableHead className="text-right font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground pr-6">الجهاز / رمز الدفع (Token)</TableHead>
                    <TableHead className="text-right font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground">المستخدم المرتبط</TableHead>
                    <TableHead className="text-right font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground">تاريخ التسجيل</TableHead>
                    <TableHead className="text-right font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground pl-6">حالة الاستقبال</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDevices.map((device) => (
                    <TableRow key={device.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      {/* Token details */}
                      <TableCell className="py-4 font-mono text-xs max-w-xs truncate text-right pr-6">
                        <div className="flex items-center gap-2 justify-start">
                          <Smartphone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="truncate select-all" title={device.token}>
                            {device.token}
                          </span>
                        </div>
                      </TableCell>

                      {/* Associated User Details */}
                      <TableCell className="py-4 text-right">
                        {device.user ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 justify-start text-xs font-bold text-foreground">
                              <User className="w-3.5 h-3.5 text-emerald-500" />
                              <span>{device.user.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 justify-start text-[11px] text-muted-foreground">
                              <Mail className="w-3 h-3" />
                              <span>{device.user.email}</span>
                            </div>
                            {device.user.phone && (
                              <div className="flex items-center gap-1.5 justify-start text-[11px] text-muted-foreground">
                                <Phone className="w-3 h-3" />
                                <span>{device.user.phone}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground font-medium bg-muted px-2.5 py-1 rounded-full">
                            زائر (غير مسجل الدخول)
                          </span>
                        )}
                      </TableCell>

                      {/* Registration Date */}
                      <TableCell className="py-4 text-right text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5 justify-start">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(device.createdAt)}</span>
                        </div>
                      </TableCell>

                      {/* Receival status */}
                      <TableCell className="py-4 text-right pl-6">
                        <div className="flex items-center gap-2 justify-start">
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-none hover:bg-emerald-500/20 text-[10px] font-bold py-1 px-2.5 rounded-full flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            نشط ومستعد
                          </Badge>
                        </div>
                      </TableCell>
                    </TableRow>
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
