'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Send, Sparkles, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { apiService } from '@/lib/api';

export default function BroadcastNotificationPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    setLoading(true);
    setStatus(null);

    try {
      const response = await apiService.sendBroadcastNotification(title, body);
      
      setStatus({
        type: 'success',
        message: `تم إرسال الإشعار بنجاح! تم استهداف ${response?.recipientCount || 0} من الهواتف المسجلة.`,
      });
      setTitle('');
      setBody('');
    } catch (error: any) {
      console.error('Error broadcasting notification:', error);
      setStatus({
        type: 'error',
        message: error.message || 'فشل إرسال الإشعار. يرجى التحقق من اتصال الخادم.',
      });
    } finally {
      setLoading(false);
    }
  };

  const titleLimit = 50;
  const bodyLimit = 150;

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4" style={{ direction: 'rtl' }}>
      <div className="flex items-center gap-3 mb-6">
        <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
          <Send className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">إرسال إشعار عام للمستخدمين</h1>
          <p className="text-sm text-muted-foreground">بث إشعارات فورية إلى جميع الهواتف والأجهزة الذكية المسجلة عبر الخدمة</p>
        </div>
      </div>

      <Card className="border-border/50 shadow-md">
        <CardHeader className="bg-emerald-500/5 border-b border-border/50 py-4 px-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-foreground">إنشاء إشعار البث</CardTitle>
              <CardDescription className="text-xs mt-1 text-muted-foreground">
                يرجى كتابة عنوان ونص الإشعار. سيتم دفعه فورياً لجميع الأجهزة النشطة.
              </CardDescription>
            </div>
            <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="title" className="font-bold text-sm">عنوان الإشعار</Label>
                <span className={`text-[11px] font-medium ${title.length > titleLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {title.length} / {titleLimit} حرف
                </span>
              </div>
              <Input
                id="title"
                type="text"
                placeholder="مثال: تحديث عاجل لأخبار الصرف والعملات اليوم"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={titleLimit + 20}
                required
                className="w-full text-right"
              />
              <p className="text-[11px] text-muted-foreground">
                يفضل ألا يتجاوز العنوان {titleLimit} حرفاً ليظهر بالكامل في شريط التنبيهات بالهاتف.
              </p>
            </div>

            {/* Body field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="body" className="font-bold text-sm">نص الإشعار</Label>
                <span className={`text-[11px] font-medium ${body.length > bodyLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {body.length} / {bodyLimit} حرف
                </span>
              </div>
              <Textarea
                id="body"
                placeholder="اكتب هنا تفاصيل الخبر أو الإشعار الذي ترغب في بثه للمشتركين..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={bodyLimit + 50}
                rows={5}
                required
                className="w-full text-right resize-none"
              />
              <p className="text-[11px] text-muted-foreground">
                يفضل ألا يتجاوز النص {bodyLimit} حرفاً لضمان عدم اقتصاصه من قبل نظام تشغيل الهاتف (iOS / Android).
              </p>
            </div>

            {/* Notification preview */}
            {(title.trim() || body.trim()) && (
              <div className="border border-border/50 bg-muted/40 rounded-xl p-4 space-y-2">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold block mb-1">
                  معاينة مظهر التنبيه على شاشة الهاتف:
                </span>
                <div className="bg-background dark:bg-zinc-900 border border-border/50 rounded-lg p-3 shadow-sm max-w-sm mx-auto flex items-start gap-3">
                  <div className="aspect-square size-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-[10px]">أب</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-foreground truncate block">
                        {title.trim() || 'أبو يمن'}
                      </span>
                      <span className="text-[9px] text-muted-foreground">الآن</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 break-words line-clamp-3">
                      {body.trim() || 'سيظهر نص الإشعار هنا...'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={loading || !title.trim() || !body.trim()}
              className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 transition-all duration-200"
            >
              <Send className="w-4 h-4 ml-1" />
              {loading ? 'جاري بث الإشعار الآن...' : 'إرسال الإشعار لجميع الهواتف'}
            </Button>
          </form>

          {/* Status Alert */}
          {status && (
            <div className="mt-6">
              {status.type === 'success' ? (
                <Alert className="border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 stroke-emerald-500" />
                  <AlertTitle className="font-bold text-sm">تم البث بنجاح</AlertTitle>
                  <AlertDescription className="text-xs mt-1">
                    {status.message}
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="font-bold text-sm">خطأ في البث</AlertTitle>
                  <AlertDescription className="text-xs mt-1">
                    {status.message}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
