'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Save, Home, CheckCircle2, AlertCircle, RefreshCw, Smartphone } from 'lucide-react';
import { API_URL } from '@/lib/api';

interface HomeScreenOption {
  route: string;
  labelAr: string;
  labelEn: string;
  description: string;
}

const DEFAULT_PAGES: HomeScreenOption[] = [
  {
    route: '/',
    labelAr: 'الصفحة الرئيسية الشاملة',
    labelEn: 'Super App Home',
    description: 'الواجهة الرئيسية التي تعرض جميع أقسام وخدمات تطبيق أبو يمن',
  },
  {
    route: '/news',
    labelAr: 'أخبار اليمن',
    labelEn: 'Yemen News',
    description: 'آخر الأخبار العاجلة والمصادر الإخبارية المباشرة',
  },
  {
    route: '/ads',
    labelAr: 'الإعلانات المبوبة',
    labelEn: 'Classified Ads',
    description: 'سوق الإعلانات المبوبة والبيع والشراء',
  },
  {
    route: '/rafeeq',
    labelAr: 'رفيق (السفر والطرود)',
    labelEn: 'Rafeeq Travel & Parcels',
    description: 'حجز الرحلات وإرسال الطرود بين المدن',
  },
  {
    route: '/shein',
    labelAr: 'متجر شي إن وسندريلا',
    labelEn: 'Shein & Sandryla Store',
    description: 'التسوق والطلبات من شي إن وسوق سندريلا',
  },
  {
    route: '/mueaqib',
    labelAr: 'خدمات المعقبين',
    labelEn: 'Mueaqib Services',
    description: 'إنجاز المعاملات الحكومية والخدمات العامة',
  },
  {
    route: '/place',
    labelAr: 'دليل الأماكن',
    labelEn: 'Places Directory',
    description: 'دليل المطاعم والخدمات والأماكن المهمة',
  },
  {
    route: '/learning',
    labelAr: 'المنح الدراسية',
    labelEn: 'Scholarships',
    description: 'فرص المنح الدراسية والتعليمية',
  },
  {
    route: '/lms',
    labelAr: 'الدورات التعليمية',
    labelEn: 'LMS Courses',
    description: 'منصة الدورات والتدريب الإلكتروني',
  },
  {
    route: '/posts',
    labelAr: 'المنشورات والمقالات',
    labelEn: 'Posts & Articles',
    description: 'المقالات والمنشورات المجتمعية',
  },
  {
    route: '/embassy',
    labelAr: 'خدمات السفارة',
    labelEn: 'Embassy Services',
    description: 'معلومات وخدمات السفارة والمغتربين',
  },
];

export default function HomeScreenSettingsPage() {
  const [enabled, setEnabled] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState('/');
  const [pages, setPages] = useState<HomeScreenOption[]>(DEFAULT_PAGES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (typeof window !== 'undefined') {
      const userId = localStorage.getItem('admin_user_id') || process.env.NEXT_PUBLIC_ADMIN_USER_ID;
      if (userId) headers['X-User-Id'] = userId;
    }
    return headers;
  };

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/settings/home-screen`, {
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setEnabled(data.enabled !== false);
        setSelectedRoute(data.configuredPage || data.homeScreenPage || '/');
        if (Array.isArray(data.availablePages) && data.availablePages.length > 0) {
          setPages(data.availablePages);
        }
      } else {
        setMessage({ type: 'error', text: 'فشل في تحميل إعدادات الشاشة الرئيسية من الخادم' });
      }
    } catch (error) {
      console.error('Error fetching home screen config:', error);
      setMessage({ type: 'error', text: 'تعذر الاتصال بالخادم لتحميل إعدادات الشاشة الرئيسية' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          homeScreenEnabled: enabled,
          homeScreenPage: selectedRoute,
        }),
      });

      if (response.ok) {
        setMessage({
          type: 'success',
          text: enabled
            ? 'تم حفظ وتفعيل الشاشة الرئيسية بنجاح — سيتم توجيه جميع مستخدمي تطبيق الأندرويد إليها تلقائياً'
            : 'تم تعطيل التوجيه المخصص — سيفتح التطبيق على الصفحة الرئيسية الافتراضية',
        });
      } else {
        const err = await response.json().catch(() => null);
        setMessage({
          type: 'error',
          text: err?.message || 'فشل في حفظ إعدادات الشاشة الرئيسية',
        });
      }
    } catch (error) {
      console.error('Error saving home screen settings:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء الاتصال بالخادم لحفظ الإعدادات' });
    } finally {
      setSaving(false);
    }
  };

  const activePage = pages.find((p) => p.route === selectedRoute) || pages[0];

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Home className="h-8 w-8 text-primary" />
            إعدادات الشاشة الرئيسية للتطبيق
          </h1>
          <p className="text-muted-foreground mt-1">
            اختر الصفحة الافتراضية التي يفتح عليها تطبيق الأندرويد مباشرة لجميع المستخدمين، مع إمكانية تفعيلها أو تعطيلها من الخادم.
          </p>
        </div>
        <Button variant="outline" onClick={fetchConfig} disabled={loading} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          تحديث
        </Button>
      </div>

      {message && (
        <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
          {message.type === 'error' ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          )}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-primary" />
                تفعيل التوجيه من الخادم (Backend Home Screen)
              </CardTitle>
              <CardDescription>
                عند التفعيل، يقرأ تطبيق الأندرويد الصفحة المختارة أدناه من الـ VPS ويفتحها كشاشة رئيسية. عند التعطيل، يفتح على الواجهة الشاملة (/).
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={enabled ? 'default' : 'secondary'}>
                {enabled ? 'مفعّل' : 'معطّل'}
              </Badge>
              <Switch
                id="home-screen-enabled"
                checked={enabled}
                onCheckedChange={setEnabled}
                disabled={loading}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-muted/50 p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">الصفحة النشطة حالياً للتطبيق:</span>
            <div className="flex items-center gap-2 font-semibold">
              <span>{enabled ? activePage?.labelAr : 'الصفحة الرئيسية الشاملة (الافتراضية)'}</span>
              <Badge variant="outline" className="font-mono" dir="ltr">
                {enabled ? selectedRoute : '/'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>اختر صفحة البداية (Home Screen Page)</CardTitle>
          <CardDescription>
            انقر على القسم الذي ترغب في تعيينه كشاشة رئيسية للتطبيق ثم اضغط حفظ.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((page) => {
              const isSelected = selectedRoute === page.route;
              return (
                <button
                  key={page.route}
                  type="button"
                  disabled={!enabled || loading}
                  onClick={() => setSelectedRoute(page.route)}
                  className={`text-right rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                      : 'border-border hover:border-primary/50 hover:bg-muted/40'
                  } ${!enabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Label className="text-base font-bold cursor-pointer">
                      {page.labelAr}
                    </Label>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    {page.description}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{page.labelEn}</span>
                    <Badge variant="secondary" className="font-mono text-[11px]" dir="ltr">
                      {page.route}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end">
            <Button onClick={handleSave} disabled={saving || loading} size="lg" className="gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'جاري الحفظ...' : 'حفظ وتطبيق الإعدادات'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
