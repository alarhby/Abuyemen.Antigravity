'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, Shield, Search, RefreshCw, AlertCircle, Calendar, 
  User, Phone, Mail, Plus, Trash2, Edit2, X, CheckCircle 
} from 'lucide-react';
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
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  
  // Form states
  const [tokenInput, setTokenInput] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Delete Confirmation States
  const [deviceToDelete, setDeviceToDelete] = useState<Device | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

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

  const fetchUsers = async () => {
    try {
      const data = await apiService.getUsers(1000); // fetch all users
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  useEffect(() => {
    fetchDevices();
    fetchUsers();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccessMessage(message);
      setTimeout(() => setSuccessMessage(null), 4000);
    } else {
      setError(message);
      setTimeout(() => setError(null), 5000);
    }
  };

  const filteredDevices = devices.filter((device) => {
    const searchLower = searchQuery.toLowerCase();
    const tokenMatch = device.token.toLowerCase().includes(searchLower);
    const nameMatch = device.user?.name?.toLowerCase().includes(searchLower) || false;
    const emailMatch = device.user?.email?.toLowerCase().includes(searchLower) || false;
    const phoneMatch = device.user?.phone?.includes(searchLower) || false;
    return tokenMatch || nameMatch || emailMatch || phoneMatch;
  });

  const filteredUsers = users.filter((u) => {
    const q = userSearchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.includes(q))
    );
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

  // Open Modal for Add
  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedDevice(null);
    setTokenInput('');
    setSelectedUserId('');
    setUserSearchQuery('');
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (device: Device) => {
    setModalMode('edit');
    setSelectedDevice(device);
    setTokenInput(device.token);
    setSelectedUserId(device.userId || '');
    setUserSearchQuery('');
    setFormError(null);
    setIsModalOpen(true);
  };

  // Submit Add / Edit Form
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!tokenInput.trim()) {
      setFormError('يرجى إدخال رمز جهاز إكسبو (Token)');
      return;
    }

    if (!tokenInput.startsWith('ExponentPushToken[')) {
      setFormError('رمز غير صالح. يجب أن يبدأ بـ ExponentPushToken[...]');
      return;
    }

    setFormLoading(true);
    try {
      const payload = {
        token: tokenInput.trim(),
        userId: selectedUserId || null,
      };

      if (modalMode === 'add') {
        await apiService.createRegisteredDevice(payload);
        showToast('تم تسجيل الجهاز الفوري الجديد بنجاح!', 'success');
      } else if (modalMode === 'edit' && selectedDevice) {
        await apiService.updateRegisteredDevice(selectedDevice.id, payload);
        showToast('تم تعديل بيانات الجهاز بنجاح!', 'success');
      }

      setIsModalOpen(false);
      fetchDevices();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'حدث خطأ أثناء حفظ البيانات، يرجى التحقق من المدخلات.');
    } finally {
      setFormLoading(false);
    }
  };

  // Open Delete Confirmation
  const handleOpenDelete = (device: Device) => {
    setDeviceToDelete(device);
    setIsDeleteConfirmOpen(true);
  };

  // Submit Delete
  const handleDeleteConfirm = async () => {
    if (!deviceToDelete) return;

    setDeleteLoading(true);
    try {
      await apiService.deleteRegisteredDevice(deviceToDelete.id);
      showToast('تم حذف وإلغاء تسجيل الجهاز بنجاح!', 'success');
      setIsDeleteConfirmOpen(false);
      setDeviceToDelete(null);
      fetchDevices();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'فشل حذف الجهاز، يرجى المحاولة لاحقاً.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 relative" style={{ direction: 'rtl' }}>
      
      {/* Dynamic Success Alert toast */}
      {successMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-xl max-w-sm">
            <CheckCircle className="h-5 w-5 stroke-emerald-500" />
            <AlertTitle className="font-bold text-sm">تمت العملية بنجاح</AlertTitle>
            <AlertDescription className="text-xs font-semibold mt-1">
              {successMessage}
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground text-right">إدارة الأجهزة المسجلة</h1>
            <p className="text-sm text-muted-foreground text-right">
              عرض جميع الهواتف والأجهزة الذكية التي سجلت لتلقي الإشعارات الفورية وإدارتها بالكامل
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <Button
            onClick={handleOpenAdd}
            className="h-10 px-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/10 font-bold"
          >
            <Plus className="w-4 h-4 ml-1" />
            تسجيل جهاز جديد
          </Button>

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
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-bold text-sm">خطأ في النظام</AlertTitle>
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
                    <TableHead className="text-right font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground">حالة الاستقبال</TableHead>
                    <TableHead className="text-center font-bold py-3 text-xs uppercase tracking-widest text-muted-foreground pl-6 w-28">العمليات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDevices.map((device) => (
                    <TableRow key={device.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      
                      {/* Token details */}
                      <TableCell className="py-4 font-mono text-xs max-w-xs truncate text-right pr-6">
                        <div className="flex items-center gap-2 justify-start">
                          <Smartphone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="truncate select-all font-semibold" title={device.token}>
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
                      <TableCell className="py-4 text-right">
                        <div className="flex items-center gap-2 justify-start">
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-none hover:bg-emerald-500/20 text-[10px] font-bold py-1 px-2.5 rounded-full flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            نشط ومستعد
                          </Badge>
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-4 text-center pl-6">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleOpenEdit(device)}
                            className="w-8 h-8 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-500/10 transition-colors"
                            title="تعديل الجهاز"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleOpenDelete(device)}
                            className="w-8 h-8 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 transition-colors"
                            title="حذف الجهاز"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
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

      {/* ==================== CREATE / EDIT MODAL OVERLAY ==================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-background dark:bg-zinc-950 border border-border/50 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-scaleIn text-right">
            
            {/* Header */}
            <div className="bg-muted/30 border-b border-border/50 px-6 py-4 flex items-center justify-between">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-500" />
                {modalMode === 'add' ? 'تسجيل جهاز إشعار جديد' : 'تعديل بيانات الجهاز'}
              </h2>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit}>
              <div className="p-6 space-y-5">
                
                {formError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs font-semibold">{formError}</AlertDescription>
                  </Alert>
                )}

                {/* Expo Push Token Input */}
                <div className="space-y-2">
                  <label htmlFor="modal-token" className="text-xs font-bold text-foreground block">
                    رمز دفع الجهاز (Expo Push Token) <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    id="modal-token"
                    type="text"
                    required
                    disabled={modalMode === 'edit'} // Lock token modification on edit for safety, or allow if necessary. Usually it's better to keep it locked to avoid token mismatch.
                    placeholder="ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    className="w-full text-left font-mono text-xs h-10 rounded-xl"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    هذا هو المعرف الفريد للجهاز الذي تولده مكتبة Expo Notifications على الهاتف.
                  </p>
                </div>

                {/* User Linking Autocomplete / Searchable dropdown */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground block">
                    المستخدم المرتبط بالجهاز (اختياري)
                  </label>
                  
                  {/* Small Search input inside dropdown */}
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="ابحث بالاسم أو البريد للربط..."
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      className="w-full text-right h-9 rounded-lg pr-8 text-xs border-border/50"
                    />
                    <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground w-3.5 h-3.5" />
                  </div>

                  {/* Scrollable list */}
                  <div className="border border-border/50 rounded-xl max-h-48 overflow-y-auto bg-muted/20 p-2 space-y-1">
                    
                    {/* Visitor Option */}
                    <div 
                      onClick={() => setSelectedUserId('')}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs transition-all ${
                        selectedUserId === '' 
                          ? 'bg-emerald-500 text-white font-bold' 
                          : 'hover:bg-muted'
                      }`}
                    >
                      <span className="text-[10px] opacity-80">غير مرتبط بحساب</span>
                      <span>زائر (مجهول)</span>
                    </div>

                    {filteredUsers.length === 0 ? (
                      <p className="text-center py-4 text-xs text-muted-foreground">لا يوجد مستخدم متطابق</p>
                    ) : (
                      filteredUsers.slice(0, 50).map((u) => (
                        <div 
                          key={u.id}
                          onClick={() => setSelectedUserId(u.id)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs transition-all ${
                            selectedUserId === u.id 
                              ? 'bg-emerald-500 text-white font-bold' 
                              : 'hover:bg-muted'
                          }`}
                        >
                          <span className="text-[10px] opacity-75 font-mono max-w-[150px] truncate select-all">{u.email}</span>
                          <span className="font-medium">{u.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    اربط هذا التنبيه بعضو معين لإرسال إشعارات مخصصة له، أو اتركه كزائر لتلقي التنبيهات العامة فقط.
                  </p>
                </div>

              </div>

              {/* Actions Footer */}
              <div className="bg-muted/30 border-t border-border/50 px-6 py-4 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl h-10 px-4 text-xs font-semibold"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={formLoading}
                  className="rounded-xl h-10 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/10"
                >
                  {formLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin ml-1" />}
                  {modalMode === 'add' ? 'تسجيل الآن' : 'حفظ التعديلات'}
                </Button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ==================== DELETE CONFIRMATION DIALOG ==================== */}
      {isDeleteConfirmOpen && deviceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-background dark:bg-zinc-950 border border-border/50 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl animate-scaleIn text-right p-6 space-y-4">
            
            <div className="flex items-center gap-3 text-rose-500 justify-start">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold">تأكيد حذف وإلغاء تسجيل الجهاز؟</h3>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              هل أنت متأكد من حذف الرمز <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[10px] select-all">{deviceToDelete.token.substring(0, 25)}...</code>؟
              <br />
              <strong className="text-rose-500">تحذير:</strong> لن يتمكن هذا الهاتف من تلقي أي إشعارات فورية من لوحة التحكم بعد الحذف حتى يقوم بإعادة فتح التطبيق للتسجيل التلقائي مرة أخرى.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="rounded-xl h-10 px-4 text-xs font-semibold"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                disabled={deleteLoading}
                onClick={handleDeleteConfirm}
                className="rounded-xl h-10 px-5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-500/10"
              >
                {deleteLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin ml-1" />}
                تأكيد الحذف
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
