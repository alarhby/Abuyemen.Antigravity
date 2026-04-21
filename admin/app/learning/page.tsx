'use client';

import { useEffect, useState } from 'react';
import { apiService } from '@/lib/api';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from '@/components/ui/tabs';
import {
  GraduationCap, Plus, Trash2, Eye, EyeOff, Star, StarOff,
  Loader2, Globe, Users, Clock, ExternalLink, Search, Pencil, MessageCircle
} from 'lucide-react';

interface Scholarship {
  id: string;
  titleEn: string;
  titleAr: string | null;
  countryEn: string | null;
  countryAr: string | null;
  fundingEn: string | null;
  fundingAr: string | null;
  nationalityEn: string | null;
  nationalityAr: string | null;
  degreeEn: string | null;
  degreeAr: string | null;
  overviewEn: string | null;
  overviewAr: string | null;
  benefitsEn: string | null;
  benefitsAr: string | null;
  eligibilityEn: string | null;
  eligibilityAr: string | null;
  documentsEn: string | null;
  documentsAr: string | null;
  howToApplyEn: string | null;
  howToApplyAr: string | null;
  faqEn: string | null;
  faqAr: string | null;
  imageUrl: string | null;
  sourceUrl: string;
  applyUrl: string | null;
  deadline: string | null;
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  _count?: { requests: number };
}

interface ScholarshipRequest {
  id: string;
  userName: string;
  userPhone: string;
  userEmail: string | null;
  message: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
  scholarship: { id: string; titleEn: string; titleAr: string | null; countryEn: string | null };
}

interface Stats {
  total: number; active: number; featured: number; totalRequests: number; pendingRequests: number;
}

export default function LearningPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [requests, setRequests] = useState<ScholarshipRequest[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'scholarships' | 'requests'>('scholarships');

  // Add dialog
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');

  // Edit dialog
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editData, setEditData] = useState<Scholarship | null>(null);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [scholarshipsData, statsData] = await Promise.all([
        apiService.getScholarshipsAdmin(),
        apiService.getScholarshipStats(),
      ]);
      setScholarships(scholarshipsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
    setLoading(false);
  };

  const fetchRequests = async () => {
    try { setRequests(await apiService.getScholarshipRequests()); } catch (e) { console.error(e); }
  };

  useEffect(() => { if (activeTab === 'requests') fetchRequests(); }, [activeTab]);

  const handleScrape = async () => {
    if (!scrapeUrl.trim()) return;
    setScraping(true); setScrapeError('');
    try {
      await apiService.scrapeScholarship(scrapeUrl.trim());
      setScrapeUrl(''); setShowAddDialog(false); fetchData();
    } catch (error: any) {
      setScrapeError(error.message || 'فشل في جلب البيانات من الرابط');
    }
    setScraping(false);
  };

  const handleEdit = (scholarship: Scholarship) => {
    setEditData({ ...scholarship });
    setShowEditDialog(true);
  };

  const handleSaveEdit = async () => {
    if (!editData) return;
    setSaving(true);
    try {
      const { id, _count, createdAt, viewCount, ...updateData } = editData as any;
      await apiService.updateScholarship(editData.id, updateData);
      setShowEditDialog(false);
      fetchData();
    } catch (error) {
      console.error('Failed to save:', error);
    }
    setSaving(false);
  };

  const updateEditField = (field: string, value: string) => {
    if (!editData) return;
    setEditData({ ...editData, [field]: value });
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await apiService.toggleScholarshipStatus(id, !isActive);
      setScholarships(prev => prev.map(s => s.id === id ? { ...s, isActive: !isActive } : s));
    } catch (e) { console.error(e); }
  };

  const handleToggleFeatured = async (id: string, isFeatured: boolean) => {
    try {
      await apiService.toggleScholarshipFeatured(id, !isFeatured);
      setScholarships(prev => prev.map(s => s.id === id ? { ...s, isFeatured: !isFeatured } : s));
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المنحة؟')) return;
    try {
      await apiService.deleteScholarship(id);
      setScholarships(prev => prev.filter(s => s.id !== id));
    } catch (e) { console.error(e); }
  };

  const handleUpdateRequestStatus = async (id: string, status: string) => {
    try {
      await apiService.updateScholarshipRequestStatus(id, status);
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch (e) { console.error(e); }
  };

  const filteredScholarships = scholarships.filter(s =>
    s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.titleAr && s.titleAr.includes(searchQuery)) ||
    (s.countryEn && s.countryEn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      PENDING: { label: 'قيد الانتظار', cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      IN_PROGRESS: { label: 'قيد التنفيذ', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
      COMPLETED: { label: 'مكتمل', cls: 'bg-green-50 text-green-700 border-green-200' },
      CANCELLED: { label: 'ملغي', cls: 'bg-red-50 text-red-700 border-red-200' },
    };
    const info = map[status] || { label: status, cls: '' };
    return <Badge variant="outline" className={info.cls}>{info.label}</Badge>;
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <GraduationCap className="h-7 w-7 text-emerald-500" />
              إدارة المنح الدراسية
            </h1>
            <p className="text-muted-foreground mt-1">إضافة وإدارة المنح الدراسية والطلبات</p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="bg-emerald-500 hover:bg-emerald-600">
            <Plus className="ml-2 h-4 w-4" />إضافة منحة
          </Button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard icon={<GraduationCap className="h-5 w-5" />} label="إجمالي المنح" value={stats.total} color="emerald" />
            <StatCard icon={<Eye className="h-5 w-5" />} label="منح نشطة" value={stats.active} color="blue" />
            <StatCard icon={<Star className="h-5 w-5" />} label="منح مميزة" value={stats.featured} color="yellow" />
            <StatCard icon={<Users className="h-5 w-5" />} label="إجمالي الطلبات" value={stats.totalRequests} color="purple" />
            <StatCard icon={<Clock className="h-5 w-5" />} label="طلبات معلقة" value={stats.pendingRequests} color="orange" />
          </div>
        )}

        {/* Tab buttons */}
        <div className="flex gap-2 border-b pb-2">
          <button className={`px-4 py-2 rounded-t-lg font-medium ${activeTab === 'scholarships' ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-500' : 'text-muted-foreground'}`} onClick={() => setActiveTab('scholarships')}>
            المنح الدراسية ({scholarships.length})
          </button>
          <button className={`px-4 py-2 rounded-t-lg font-medium ${activeTab === 'requests' ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-500' : 'text-muted-foreground'}`} onClick={() => setActiveTab('requests')}>
            طلبات المساعدة {stats?.pendingRequests ? `(${stats.pendingRequests})` : ''}
          </button>
        </div>

        {/* Scholarships Tab */}
        {activeTab === 'scholarships' && (
          <>
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="بحث عن منحة..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pr-10" />
            </div>
            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-emerald-500" /></div>
            ) : (
              <div className="border rounded-xl overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">المنحة</TableHead>
                      <TableHead className="text-right">الدولة</TableHead>
                      <TableHead className="text-right">التمويل</TableHead>
                      <TableHead className="text-right">الموعد النهائي</TableHead>
                      <TableHead className="text-right">المشاهدات</TableHead>
                      <TableHead className="text-right">الطلبات</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredScholarships.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{s.titleAr || s.titleEn}</p>
                            {s.titleAr && <p className="text-xs text-muted-foreground mt-1">{s.titleEn}</p>}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{s.countryAr || s.countryEn || '-'}</TableCell>
                        <TableCell className="text-sm">{s.fundingEn || '-'}</TableCell>
                        <TableCell className="text-sm">{s.deadline || '-'}</TableCell>
                        <TableCell className="text-sm">{s.viewCount}</TableCell>
                        <TableCell className="text-sm">{s._count?.requests || 0}</TableCell>
                        <TableCell>
                          <Badge variant={s.isActive ? 'default' : 'secondary'} className={s.isActive ? 'bg-emerald-100 text-emerald-700' : ''}>
                            {s.isActive ? 'نشط' : 'معطل'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(s)} title="تعديل">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleToggleActive(s.id, s.isActive)} title={s.isActive ? 'إخفاء' : 'إظهار'}>
                              {s.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleToggleFeatured(s.id, s.isFeatured)} title={s.isFeatured ? 'إلغاء التمييز' : 'تمييز'}>
                              {s.isFeatured ? <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> : <StarOff className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => window.open(s.sourceUrl, '_blank')} title="فتح المصدر">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(s.id)} title="حذف">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredScholarships.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                          {searchQuery ? 'لا توجد نتائج' : 'لا توجد منح دراسية. أضف منحة جديدة!'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="border rounded-xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الاسم</TableHead>
                  <TableHead className="text-right">الهاتف</TableHead>
                  <TableHead className="text-right">البريد</TableHead>
                  <TableHead className="text-right">المنحة</TableHead>
                  <TableHead className="text-right">الرسالة</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">التاريخ</TableHead>
                  <TableHead className="text-right">الإجراء</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">{req.userName}</TableCell>
                    <TableCell dir="ltr" className="text-sm">
                      <div className="flex items-center gap-2 justify-end">
                        <span>{req.userPhone}</span>
                        <a 
                          href={`https://wa.me/${req.userPhone.replace(/[^0-9+]/g, '')}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="bg-green-100 text-green-600 p-1.5 rounded-md hover:bg-green-200 transition-colors"
                          title="مراسلة عبر واتساب"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{req.userEmail || '-'}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{req.scholarship.titleAr || req.scholarship.titleEn}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{req.message || '-'}</TableCell>
                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                    <TableCell className="text-sm">{new Date(req.createdAt).toLocaleDateString('ar')}</TableCell>
                    <TableCell>
                      <Select value={req.status} onValueChange={(val) => handleUpdateRequestStatus(req.id, val)}>
                        <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDING">قيد الانتظار</SelectItem>
                          <SelectItem value="IN_PROGRESS">قيد التنفيذ</SelectItem>
                          <SelectItem value="COMPLETED">مكتمل</SelectItem>
                          <SelectItem value="CANCELLED">ملغي</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
                {requests.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">لا توجد طلبات مساعدة حالياً</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* ===== Add Scholarship Dialog ===== */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-emerald-500" />إضافة منحة جديدة</DialogTitle>
              <DialogDescription>أدخل رابط صفحة المنحة وسيقوم النظام بجلب البيانات وترجمتها تلقائياً</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="mb-2 block">رابط المنحة</Label>
                <div className="flex gap-2">
                  <Input placeholder="https://www.darrabeducation.com/scholarship/..." value={scrapeUrl} onChange={(e) => setScrapeUrl(e.target.value)} dir="ltr" className="flex-1" />
                  <Button variant="outline" size="icon" onClick={() => setScrapeUrl('')}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              {scrapeError && <p className="text-sm text-destructive">{scrapeError}</p>}
              <div className="bg-muted/50 p-3 rounded-lg text-sm text-muted-foreground">
                <p className="font-medium mb-1">ℹ️ كيف يعمل؟</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>يقوم النظام بزيارة الرابط وجلب معلومات المنحة</li>
                  <li>يتم ترجمة المحتوى تلقائياً إلى العربية</li>
                  <li>يمكنك تعديل البيانات لاحقاً</li>
                </ul>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setShowAddDialog(false)}>إلغاء</Button>
              <Button onClick={handleScrape} disabled={!scrapeUrl.trim() || scraping} className="bg-emerald-500 hover:bg-emerald-600">
                {scraping ? <><Loader2 className="ml-2 h-4 w-4 animate-spin" />جاري الجلب...</> : <><Globe className="ml-2 h-4 w-4" />جلب وإضافة</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ===== Edit Scholarship Dialog ===== */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Pencil className="h-5 w-5 text-emerald-500" />تعديل المنحة</DialogTitle>
              <DialogDescription>تعديل جميع تفاصيل المنحة الدراسية</DialogDescription>
            </DialogHeader>

            {editData && (
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">معلومات أساسية</TabsTrigger>
                  <TabsTrigger value="content-en">المحتوى (EN)</TabsTrigger>
                  <TabsTrigger value="content-ar">المحتوى (عربي)</TabsTrigger>
                  <TabsTrigger value="links">الروابط</TabsTrigger>
                </TabsList>

                {/* Basic Info Tab */}
                <TabsContent value="basic" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="mb-1.5 block">Title (English)</Label>
                      <Input value={editData.titleEn} onChange={(e) => updateEditField('titleEn', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">العنوان (عربي)</Label>
                      <Input value={editData.titleAr || ''} onChange={(e) => updateEditField('titleAr', e.target.value)} />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Country (English)</Label>
                      <Input value={editData.countryEn || ''} onChange={(e) => updateEditField('countryEn', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">الدولة (عربي)</Label>
                      <Input value={editData.countryAr || ''} onChange={(e) => updateEditField('countryAr', e.target.value)} />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Funding</Label>
                      <Input value={editData.fundingEn || ''} onChange={(e) => updateEditField('fundingEn', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">التمويل (عربي)</Label>
                      <Input value={editData.fundingAr || ''} onChange={(e) => updateEditField('fundingAr', e.target.value)} />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Degree</Label>
                      <Input value={editData.degreeEn || ''} onChange={(e) => updateEditField('degreeEn', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">الدرجة (عربي)</Label>
                      <Input value={editData.degreeAr || ''} onChange={(e) => updateEditField('degreeAr', e.target.value)} />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Nationality</Label>
                      <Input value={editData.nationalityEn || ''} onChange={(e) => updateEditField('nationalityEn', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">الجنسية (عربي)</Label>
                      <Input value={editData.nationalityAr || ''} onChange={(e) => updateEditField('nationalityAr', e.target.value)} />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Deadline</Label>
                      <Input value={editData.deadline || ''} onChange={(e) => updateEditField('deadline', e.target.value)} dir="ltr" />
                    </div>
                    <div>
                      <Label className="mb-1.5 block">Image URL</Label>
                      <Input value={editData.imageUrl || ''} onChange={(e) => updateEditField('imageUrl', e.target.value)} dir="ltr" />
                    </div>
                  </div>
                  {editData.imageUrl && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">معاينة الصورة:</p>
                      <img src={editData.imageUrl} alt="Preview" className="h-24 rounded-lg object-cover border" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    </div>
                  )}
                </TabsContent>

                {/* English Content Tab */}
                <TabsContent value="content-en" className="space-y-4 mt-4">
                  <div>
                    <Label className="mb-1.5 block">Overview</Label>
                    <Textarea value={editData.overviewEn || ''} onChange={(e) => updateEditField('overviewEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Benefits</Label>
                    <Textarea value={editData.benefitsEn || ''} onChange={(e) => updateEditField('benefitsEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Eligibility Criteria</Label>
                    <Textarea value={editData.eligibilityEn || ''} onChange={(e) => updateEditField('eligibilityEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Required Documents</Label>
                    <Textarea value={editData.documentsEn || ''} onChange={(e) => updateEditField('documentsEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">How to Apply</Label>
                    <Textarea value={editData.howToApplyEn || ''} onChange={(e) => updateEditField('howToApplyEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">FAQ</Label>
                    <Textarea value={editData.faqEn || ''} onChange={(e) => updateEditField('faqEn', e.target.value)} rows={5} dir="ltr" />
                  </div>
                </TabsContent>

                {/* Arabic Content Tab */}
                <TabsContent value="content-ar" className="space-y-4 mt-4">
                  <div>
                    <Label className="mb-1.5 block">نظرة عامة</Label>
                    <Textarea value={editData.overviewAr || ''} onChange={(e) => updateEditField('overviewAr', e.target.value)} rows={5} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">المزايا</Label>
                    <Textarea value={editData.benefitsAr || ''} onChange={(e) => updateEditField('benefitsAr', e.target.value)} rows={5} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">شروط الأهلية</Label>
                    <Textarea value={editData.eligibilityAr || ''} onChange={(e) => updateEditField('eligibilityAr', e.target.value)} rows={5} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">المستندات المطلوبة</Label>
                    <Textarea value={editData.documentsAr || ''} onChange={(e) => updateEditField('documentsAr', e.target.value)} rows={5} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">كيفية التقديم</Label>
                    <Textarea value={editData.howToApplyAr || ''} onChange={(e) => updateEditField('howToApplyAr', e.target.value)} rows={5} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">أسئلة شائعة</Label>
                    <Textarea value={editData.faqAr || ''} onChange={(e) => updateEditField('faqAr', e.target.value)} rows={5} />
                  </div>
                </TabsContent>

                {/* Links Tab */}
                <TabsContent value="links" className="space-y-4 mt-4">
                  <div>
                    <Label className="mb-1.5 block">Source URL</Label>
                    <Input value={editData.sourceUrl} onChange={(e) => updateEditField('sourceUrl', e.target.value)} dir="ltr" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Apply URL</Label>
                    <Input value={editData.applyUrl || ''} onChange={(e) => updateEditField('applyUrl', e.target.value)} dir="ltr" />
                  </div>
                  <div className="flex items-center gap-4 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={editData.isActive} onChange={(e) => setEditData({ ...editData, isActive: e.target.checked })} className="w-4 h-4" />
                      <span>نشط</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={editData.isFeatured} onChange={(e) => setEditData({ ...editData, isFeatured: e.target.checked })} className="w-4 h-4" />
                      <span>مميز</span>
                    </label>
                  </div>
                </TabsContent>
              </Tabs>
            )}

            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setShowEditDialog(false)}>إلغاء</Button>
              <Button onClick={handleSaveEdit} disabled={saving} className="bg-emerald-500 hover:bg-emerald-600">
                {saving ? <><Loader2 className="ml-2 h-4 w-4 animate-spin" />جاري الحفظ...</> : 'حفظ التغييرات'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs font-medium">{label}</span></div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
