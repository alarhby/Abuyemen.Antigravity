'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Save, AlertCircle, Zap, Clock, ListOrdered, RefreshCw, Moon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { Switch } from '@/components/ui/switch';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface BreakingNewsSettings {
  breakingKeywords: string[];
  breakingTimeWindow: number;
  maxBreakingNews: number;
  autoFetchInterval: number;
  enableNightMode: boolean;
  nightStartHour: number;
  nightEndHour: number;
  nightInterval: number;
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

export default function BreakingNewsSettingsPage() {
  const [settings, setSettings] = useState<BreakingNewsSettings>({
    breakingKeywords: ['عاجل', 'هام', 'خطير', 'طارئ'],
    breakingTimeWindow: 30,
    maxBreakingNews: 5,
    autoFetchInterval: 15,
    enableNightMode: false,
    nightStartHour: 22,
    nightEndHour: 8,
    nightInterval: 60,
  });
  const [newKeyword, setNewKeyword] = useState('');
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
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      setMessage({ type: 'error', text: 'فشل في تحميل الإعدادات' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح' });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: 'فشل في حفظ الإعدادات' });
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء الحفظ' });
    } finally {
      setSaving(false);
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !settings.breakingKeywords.includes(newKeyword.trim())) {
      setSettings({
        ...settings,
        breakingKeywords: [...settings.breakingKeywords, newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setSettings({
      ...settings,
      breakingKeywords: settings.breakingKeywords.filter((k) => k !== keyword),
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-medium text-muted-foreground animate-pulse">جاري تحميل الإعدادات...</div>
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
          <h1 className="text-4xl font-black tracking-tight gradient-heading">إعدادات الأخبار العاجلة</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            تحكم في تجربة الأخبار العاجلة وتخصيص كيفية ظهورها للمستخدمين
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
          <span className="text-lg font-bold">{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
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
            <Alert className={`border-2 ${message.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-600 dark:text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-600 dark:text-red-400'} rounded-2xl`}>
              <AlertCircle className="h-5 w-5" />
              <AlertDescription className="text-base font-bold mr-2">{message.text}</AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Keywords Management */}
        <motion.div variants={itemVariants} className="md:col-span-2">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="border-b border-border/10 bg-primary/5 pb-8 pt-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">الكلمات المفتاحية</CardTitle>
                  <CardDescription className="text-base mt-1">المصطلحات التي تحدد ماهية "الخبر العاجل" تلقائياً</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence>
                    {settings.breakingKeywords.map((keyword) => (
                      <motion.div
                        key={keyword}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        whileHover={{ y: -2 }}
                      >
                        <Badge variant="secondary" className="text-lg py-2.5 px-5 rounded-xl bg-primary/10 text-primary border-primary/20 hover:bg-primary hover:text-white transition-colors cursor-default">
                          {keyword}
                          <button
                            onClick={() => removeKeyword(keyword)}
                            className="mr-3 hover:scale-125 transition-transform"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="flex gap-3">
                  <div className="relative flex-1 group">
                    <Input
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      placeholder="مثال: خبر عاجل، تنبيه، هام جداً..."
                      onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                      className="h-14 pr-12 text-lg rounded-2xl border-2 border-border/50 focus:border-primary focus:ring-0 transition-all bg-background/50"
                    />
                    <Plus className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors" />
                  </div>
                  <Button onClick={addKeyword} className="h-14 px-8 rounded-2xl text-lg font-bold shadow-md hover:shadow-xl transition-all">
                    إضافة
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Display Duration */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-primary" />
                <CardTitle className="text-xl font-bold">مدة العرض</CardTitle>
              </div>
              <CardDescription>فترة بقاء الخبر في حالة العاجل</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                <Input
                  type="number"
                  value={settings.breakingTimeWindow}
                  onChange={(e) =>
                    setSettings({ ...settings, breakingTimeWindow: parseInt(e.target.value) || 30 })
                  }
                  className="h-12 w-24 text-center text-xl font-bold rounded-xl border-none shadow-inner"
                  min="1"
                />
                <span className="text-lg font-medium text-muted-foreground">دقيقة من وقت النشر</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Max Count */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <ListOrdered className="w-6 h-6 text-primary" />
                <CardTitle className="text-xl font-bold">الحد الأقصى</CardTitle>
              </div>
              <CardDescription>عدد الأخبار العاجلة النشطة في آن واحد</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                <Input
                  type="number"
                  value={settings.maxBreakingNews}
                  onChange={(e) =>
                    setSettings({ ...settings, maxBreakingNews: parseInt(e.target.value) || 5 })
                  }
                  className="h-12 w-24 text-center text-xl font-bold rounded-xl border-none shadow-inner"
                  min="1"
                  max="50"
                />
                <span className="text-lg font-medium text-muted-foreground">خبر متزامن كحد أقصى</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Update Logic */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <RefreshCw className="w-6 h-6 text-primary" />
                <CardTitle className="text-xl font-bold">فترة التحديث</CardTitle>
              </div>
              <CardDescription>تكرار جلب البيانات تلقائياً</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                <Input
                  type="number"
                  value={settings.autoFetchInterval}
                  onChange={(e) =>
                    setSettings({ ...settings, autoFetchInterval: parseInt(e.target.value) || 15 })
                  }
                  className="h-12 w-24 text-center text-xl font-bold rounded-xl border-none shadow-inner"
                  min="5"
                />
                <span className="text-lg font-medium text-muted-foreground">دقيقة بين كل تحديث</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Night Mode */}
        <motion.div variants={itemVariants}>
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Moon className="w-6 h-6 text-primary" />
                  <CardTitle className="text-xl font-bold">الوضع الليلي</CardTitle>
                </div>
                <Switch 
                  checked={settings.enableNightMode}
                  onCheckedChange={(checked) => setSettings({ ...settings, enableNightMode: checked })}
                  className="scale-125"
                />
              </div>
              <CardDescription>تقليل تكرار التحديث خلال ساعات النوم</CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`grid grid-cols-2 gap-4 transition-all duration-300 ${settings.enableNightMode ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                 <div className="space-y-2 text-center">
                    <Label className="text-sm font-bold opacity-70">من الساعة</Label>
                    <Input 
                      type="number" 
                      value={settings.nightStartHour} 
                      onChange={(e) => setSettings({...settings, nightStartHour: parseInt(e.target.value)})}
                      className="text-center font-bold h-10 rounded-xl"
                    />
                 </div>
                 <div className="space-y-2 text-center">
                    <Label className="text-sm font-bold opacity-70">إلى الساعة</Label>
                    <Input 
                      type="number" 
                      value={settings.nightEndHour} 
                      onChange={(e) => setSettings({...settings, nightEndHour: parseInt(e.target.value)})}
                      className="text-center font-bold h-10 rounded-xl"
                    />
                 </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Save Button Floating (Mobile) */}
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
