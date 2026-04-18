'use client';

import { useEffect, useState } from 'react';
import { apiService } from '@/lib/api';
import { MainLayout } from '@/components/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import {
  GraduationCap,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Star,
  StarOff,
  Loader2,
  Globe,
  Users,
  Clock,
  ExternalLink,
  Search,
} from 'lucide-react';

interface Scholarship {
  id: string;
  titleEn: string;
  titleAr: string | null;
  countryEn: string | null;
  countryAr: string | null;
  fundingEn: string | null;
  degreeEn: string | null;
  deadline: string | null;
  sourceUrl: string;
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
  scholarship: {
    id: string;
    titleEn: string;
    titleAr: string | null;
    countryEn: string | null;
  };
}

interface Stats {
  total: number;
  active: number;
  featured: number;
  totalRequests: number;
  pendingRequests: number;
}

export default function LearningPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [requests, setRequests] = useState<ScholarshipRequest[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'scholarships' | 'requests'>('scholarships');

  // Add scholarship dialog
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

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
    try {
      const data = await apiService.getScholarshipRequests();
      setRequests(data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'requests') {
      fetchRequests();
    }
  }, [activeTab]);

  const handleScrape = async () => {
    if (!scrapeUrl.trim()) return;
    setScraping(true);
    setScrapeError('');
    try {
      await apiService.scrapeScholarship(scrapeUrl.trim());
      setScrapeUrl('');
      setShowAddDialog(false);
      fetchData();
    } catch (error: any) {
      setScrapeError(error.message || 'فشل في جلب البيانات من الرابط');
    }
    setScraping(false);
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await apiService.toggleScholarshipStatus(id, !isActive);
      setScholarships((prev) =>
        prev.map((s) => (s.id === id ? { ...s, isActive: !isActive } : s)),
      );
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  const handleToggleFeatured = async (id: string, isFeatured: boolean) => {
    try {
      await apiService.toggleScholarshipFeatured(id, !isFeatured);
      setScholarships((prev) =>
        prev.map((s) => (s.id === id ? { ...s, isFeatured: !isFeatured } : s)),
      );
    } catch (error) {
      console.error('Failed to toggle featured:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المنحة؟')) return;
    try {
      await apiService.deleteScholarship(id);
      setScholarships((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handleUpdateRequestStatus = async (id: string, status: string) => {
    try {
      await apiService.updateScholarshipRequestStatus(id, status);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r)),
      );
    } catch (error) {
      console.error('Failed to update request:', error);
    }
  };

  const filteredScholarships = scholarships.filter(
    (s) =>
      s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.titleAr && s.titleAr.includes(searchQuery)) ||
      (s.countryEn && s.countryEn.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">قيد الانتظار</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">قيد التنفيذ</Badge>;
      case 'COMPLETED':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">مكتمل</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <GraduationCap className="h-7 w-7 text-emerald-500" />
              إدارة المنح الدراسية
            </h1>
            <p className="text-muted-foreground mt-1">
              إضافة وإدارة المنح الدراسية والطلبات
            </p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="bg-emerald-500 hover:bg-emerald-600">
            <Plus className="ml-2 h-4 w-4" />
            إضافة منحة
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

        {/* Tabs */}
        <div className="flex gap-2 border-b pb-2">
          <button
            className={`px-4 py-2 rounded-t-lg font-medium ${activeTab === 'scholarships' ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-500' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('scholarships')}
          >
            المنح الدراسية ({scholarships.length})
          </button>
          <button
            className={`px-4 py-2 rounded-t-lg font-medium ${activeTab === 'requests' ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-500' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('requests')}
          >
            طلبات المساعدة {stats?.pendingRequests ? `(${stats.pendingRequests})` : ''}
          </button>
        </div>

        {/* Scholarships Tab */}
        {activeTab === 'scholarships' && (
          <>
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن منحة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
              </div>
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
                    {filteredScholarships.map((scholarship) => (
                      <TableRow key={scholarship.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{scholarship.titleAr || scholarship.titleEn}</p>
                            {scholarship.titleAr && (
                              <p className="text-xs text-muted-foreground mt-1">{scholarship.titleEn}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{scholarship.countryAr || scholarship.countryEn || '-'}</TableCell>
                        <TableCell className="text-sm">{scholarship.fundingEn || '-'}</TableCell>
                        <TableCell className="text-sm">{scholarship.deadline || '-'}</TableCell>
                        <TableCell className="text-sm">{scholarship.viewCount}</TableCell>
                        <TableCell className="text-sm">{scholarship._count?.requests || 0}</TableCell>
                        <TableCell>
                          <Badge variant={scholarship.isActive ? 'default' : 'secondary'} className={scholarship.isActive ? 'bg-emerald-100 text-emerald-700' : ''}>
                            {scholarship.isActive ? 'نشط' : 'معطل'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleActive(scholarship.id, scholarship.isActive)}
                              title={scholarship.isActive ? 'إخفاء' : 'إظهار'}
                            >
                              {scholarship.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleFeatured(scholarship.id, scholarship.isFeatured)}
                              title={scholarship.isFeatured ? 'إلغاء التمييز' : 'تمييز'}
                            >
                              {scholarship.isFeatured ? <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> : <StarOff className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => window.open(scholarship.sourceUrl, '_blank')}
                              title="فتح المصدر"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDelete(scholarship.id)}
                              title="حذف"
                            >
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
                    <TableCell dir="ltr" className="text-sm">{req.userPhone}</TableCell>
                    <TableCell className="text-sm">{req.userEmail || '-'}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">
                      {req.scholarship.titleAr || req.scholarship.titleEn}
                    </TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{req.message || '-'}</TableCell>
                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                    <TableCell className="text-sm">{new Date(req.createdAt).toLocaleDateString('ar')}</TableCell>
                    <TableCell>
                      <Select value={req.status} onValueChange={(val) => handleUpdateRequestStatus(req.id, val)}>
                        <SelectTrigger className="w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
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
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      لا توجد طلبات مساعدة حالياً
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Add Scholarship Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-emerald-500" />
                إضافة منحة جديدة
              </DialogTitle>
              <DialogDescription>
                أدخل رابط صفحة المنحة وسيقوم النظام بجلب البيانات وترجمتها تلقائياً
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-2">رابط المنحة</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="https://www.darrabeducation.com/scholarship/..."
                    value={scrapeUrl}
                    onChange={(e) => setScrapeUrl(e.target.value)}
                    dir="ltr"
                    className="flex-1"
                  />
                  <Button variant="outline" size="icon" onClick={() => setScrapeUrl('')}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {scrapeError && (
                <p className="text-sm text-destructive">{scrapeError}</p>
              )}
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
              <Button variant="ghost" onClick={() => setShowAddDialog(false)}>
                إلغاء
              </Button>
              <Button
                onClick={handleScrape}
                disabled={!scrapeUrl.trim() || scraping}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                {scraping ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري الجلب...
                  </>
                ) : (
                  <>
                    <Globe className="ml-2 h-4 w-4" />
                    جلب وإضافة
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  return (
    <div className={`rounded-xl border p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
