'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, AlertCircle, RefreshCw, Smartphone, Apple, Link2, Download } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { API_URL } from '@/lib/api';

interface SoftwareUpdateSettings {
  androidMinVersion: string;
  androidStoreUrl: string;
  iosMinVersion: string;
  iosStoreUrl: string;
}

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 }
};

export default function SoftwareUpdateSettingsPage() {
  const [settings, setSettings] = useState<SoftwareUpdateSettings>({
    androidMinVersion: '1.0.0',
    androidStoreUrl: 'market://details?id=com.abuyemen.app',
    iosMinVersion: '1.0.0',
    iosStoreUrl: 'itms-apps://itunes.apple.com/app/id6470000000',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/settings`);
      if (response.ok) {
        const data = await response.json();
        setSettings({
          androidMinVersion: data.androidMinVersion || '1.0.0',
          androidStoreUrl: data.androidStoreUrl || 'market://details?id=com.abuyemen.app',
          iosMinVersion: data.iosMinVersion || '1.0.0',
          iosStoreUrl: data.iosStoreUrl || 'itms-apps://itunes.apple.com/app/id6470000000',
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      setMessage({ type: 'error', text: 'فشل في تحميل إعدادات التحديث من الخادم' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Basic SemVer format validation (e.g. 1.0.2)
    const semverRegex = /^\d+\.\d+\.\d+$/;
    if (!semverRegex.test(settings.androidMinVersion) || !semverRegex.test(settings.iosMinVersion)) {
      setMessage({ type: 'error', text: 'صيغة الإصدار غير صحيحة. يرجى استخدام صيغة الأرقام الثلاثية (مثال: 1.0.2)' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'تم حفظ إعدادات التحديث بنجاح وسيتم تطبيقها على الأجهزة فوراً' });
        setTimeout(() => setMessage(null), 4000);
      } else {
        setMessage({ type: 'error', text: 'فشل في حفظ إعدادات التحديث' });
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء الاتصال بالخادم لحفظ الإعدادات' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-medium text-muted-foreground animate-pulse">جاري تحميل إعدادات التحديث...</div>
      </div>
    );
  }

  return (
    <motion.div 
      className="container mx-auto max-w-5xl"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight gradient-heading">إدارة تحديث التطبيق</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            إجبار أو تنبيه المستخدمين على تحديث التطبيق عند توفر إصدارات جديدة
          </p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving} 
          size="lg" 
          className="emerald-gradient shadow-lg shadow-primary/20 hover:scale-105 transition-all duration-300 h-14 px-8 rounded-2xl shrink-0"
        >
          {saving ? (
            <RefreshCw className="ml-2 h-5 w-5 animate-spin" />
          ) : (
            <Save className="ml-2 h-5 w-5" />
          )}
          <span className="text-lg font-bold">{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
        </Button>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            className="mb-6 overflow-hidden"
          >
            <Alert className={`border-2 ${message.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-600 dark:text-green-400' : 'bg-[#B90035]/10 border-red-500/50 text-[#B90035] dark:text-red-400'} rounded-2xl`}>
              <AlertCircle className="h-5 w-5" />
              <AlertDescription className="text-base font-bold mr-2">{message.text}</AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Android Update Card */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card overflow-hidden">
            <CardHeader className="border-b border-border/10 bg-primary/5 pb-6 pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">تحديث أندرويد (Android)</CardTitle>
                  <CardDescription className="text-base mt-1">التحكم في إصدارات أندرويد على متجر Google Play</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="android-version" className="text-base font-bold">الإصدار الأدنى المطلوب (Minimum Version)</Label>
                <div className="relative">
                  <Input
                    id="android-version"
                    value={settings.androidMinVersion}
                    onChange={(e) => setSettings({ ...settings, androidMinVersion: e.target.value })}
                    placeholder="مثال: 1.0.2"
                    className="h-12 pl-12 text-lg rounded-xl border-2 border-border/50 focus:border-primary bg-background/50"
                  />
                  <Download className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                </div>
                <p className="text-xs text-muted-foreground">أي مستخدم لديه إصدار أقدم من هذا الرقم سيظهر له شاشة تحديث إجبارية.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="android-url" className="text-base font-bold">رابط تطبيق متجر Google Play (Store Link)</Label>
                <div className="relative">
                  <Input
                    id="android-url"
                    value={settings.androidStoreUrl}
                    onChange={(e) => setSettings({ ...settings, androidStoreUrl: e.target.value })}
                    placeholder="market://details?id=..."
                    className="h-12 pl-12 text-base rounded-xl border-2 border-border/50 focus:border-primary bg-background/50 ltr-input"
                  />
                  <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                </div>
                <p className="text-xs text-muted-foreground">رابط إعادة التوجيه لمتجر أندرويد (يمكن استخدام رابط market:// أو https://).</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* iOS Update Card */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card overflow-hidden">
            <CardHeader className="border-b border-border/10 bg-primary/5 pb-6 pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-500/10 flex items-center justify-center text-zinc-400">
                  <Apple className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">تحديث آيفون (iOS)</CardTitle>
                  <CardDescription className="text-base mt-1">التحكم في إصدارات الآيفون على متجر App Store</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="ios-version" className="text-base font-bold">الإصدار الأدنى المطلوب (Minimum Version)</Label>
                <div className="relative">
                  <Input
                    id="ios-version"
                    value={settings.iosMinVersion}
                    onChange={(e) => setSettings({ ...settings, iosMinVersion: e.target.value })}
                    placeholder="مثال: 1.0.2"
                    className="h-12 pl-12 text-lg rounded-xl border-2 border-border/50 focus:border-primary bg-background/50"
                  />
                  <Download className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                </div>
                <p className="text-xs text-muted-foreground">أي مستخدم لديه إصدار أقدم من هذا الرقم سيظهر له شاشة تحديث إجبارية.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ios-url" className="text-base font-bold">رابط تطبيق متجر App Store (Store Link)</Label>
                <div className="relative">
                  <Input
                    id="ios-url"
                    value={settings.iosStoreUrl}
                    onChange={(e) => setSettings({ ...settings, iosStoreUrl: e.target.value })}
                    placeholder="itms-apps://itunes.apple.com/app/id..."
                    className="h-12 pl-12 text-base rounded-xl border-2 border-border/50 focus:border-primary bg-background/50 ltr-input"
                  />
                  <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                </div>
                <p className="text-xs text-muted-foreground">رابط إعادة التوجيه لمتجر آبل (يمكن استخدام رابط itms-apps:// أو https://).</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Floating Save Button on Mobile */}
      <div className="fixed bottom-8 left-8 md:hidden">
        <Button 
          onClick={handleSave} 
          disabled={saving} 
          size="icon" 
          className="w-16 h-16 rounded-full shadow-2xl emerald-gradient animate-bounce"
        >
          <Save className="h-8 w-8 text-white" />
        </Button>
      </div>
    </motion.div>
  );
}
