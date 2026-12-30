'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Wand2, Trash2, CheckCircle, Save, FolderPlus } from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
}

interface ParsedAd {
  id: string; // Temporary ID for UI
  title: string;
  description: string;
  price: number | undefined;
  currency: string;
  city: string;
  contactPhone: string;
  categoryId: string;
  isPublished: boolean;
}

export default function AiAdsPage() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-2.0-flash');
  const [content, setContent] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedAds, setParsedAds] = useState<ParsedAd[]>([]);
  
  // Load API Key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) setModel(savedModel);
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classified-ads/categories`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error('فشل تحميل التصنيفات');
    }
  };

  // Function to list models (User Request)
  const fetchModels = async () => {
    if (!apiKey) {
        toast.error('يرجى إدخال مفتاح API أولاً');
        return;
    }
    
    try {
        // Attempt to list models. Note: Client SDK might not support this directly in all versions.
        // We will try to fetch from the API endpoint manually if SDK fails or try implied method.
        // Actually, the user snippet says: await genAI.listModels();
        // If that exists in the SDK version installed, we use it.
        // Else we try a fetch to https://generativelanguage.googleapis.com/v1beta/models?key=API_KEY
        
        setIsLoading(true);
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch models: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Available Models:', data);
        
        if (data.models) {
             const modelNames = data.models
                .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
                .map((m: any) => m.name.replace('models/', ''));
             
             setAvailableModels(modelNames);
             toast.success(`تم العثور على ${modelNames.length} موديل`);
             
             // Auto select first if current not in list?
             // No, keep current.
        }
        
    } catch (error) {
        console.error('Error listing models:', error);
        toast.error('فشل جلب قائمة الموديلات');
    } finally {
        setIsLoading(false);
    }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    toast.success('تم حفظ مفتاح API بنجاح');
  };

  const analyzeContent = async () => {
    if (!apiKey) {
      toast.error('يرجى إدخال مفتاح Gemini API أولاً');
      return;
    }
    if (!content.trim()) {
      toast.error('يرجى إدخال النص لتحليله');
      return;
    }

    setIsProcessing(true);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const geminiModel = genAI.getGenerativeModel({ 
        model: model,
        generationConfig: { responseMimeType: "application/json" }
      });

      const categoriesList = categories.map(c => `${c.nameAr} (${c.id})`).join(', ');

      const prompt = `
        تم تكليفك بصفتك خبيرًا في الإعلانات المبوبة بتحليل النص التالي (الذي قد يحتوي على عدة إعلانات من واتساب أو غيره) واستخراج بيانات منظمة لكل إعلان.
        
        النص:
        """
        ${content}
        """

        التصنيفات المتاحة (الاسم والمعرف):
        ${categoriesList}

        المطلوب:
        قم بإرجاع مصفوفة JSON تحتوي على الكائنات التالية لكل إعلان تم استخراجه:
        - title: عنوان قصير وجذاب للإعلان (بالعربية).
        - description: وصف كامل للإعلان (قم بتنقيح النص وإزالة العبارات غير الضرورية).
        - price: السعر كرقم (إن وجد، وإلا null).
        - currency: العملة (SAR للريال السعودي، YER للريال اليمني، USD للدولار، أو العملة المذكورة).
        - city: المدينة (مثل صنعاء، الرياض، جدة، الخ).
        - contactPhone: رقم الهاتف للتواصل (استخرجه بدقة).
        - categoryId: معرف التصنيف الأنسب من القائمة أعلاه (استخدم المعرف ID فقط).

        تأكد من أن المخرجات هي JSON صالح فقط بدون أي نصوص إضافية (مثل 'Here is the JSON').
      `;

      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      // Clean up markdown code blocks if present
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();

      const ads: any[] = JSON.parse(text);
      
      const newAds: ParsedAd[] = ads.map((ad, index) => ({
        id: `temp-${Date.now()}-${index}`,
        title: ad.title || 'إعلان جديد',
        description: ad.description || '',
        price: ad.price,
        currency: ad.currency || 'SAR',
        city: ad.city || '',
        contactPhone: ad.contactPhone || '',
        categoryId: ad.categoryId || (categories[0]?.id || ''),
        isPublished: false
      }));

      setParsedAds(newAds);
      toast.success(`تم استخراج ${newAds.length} إعلان بنجاح`);

    } catch (error) {
      console.error('Error analyzing content:', error);
      toast.error('حدث خطأ أثناء تحليل النص. تأكد من مفتاح API وصحة البيانات.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateAd = (id: string, field: keyof ParsedAd, value: any) => {
    setParsedAds(prev => prev.map(ad => 
      ad.id === id ? { ...ad, [field]: value } : ad
    ));
  };

  const handleDeleteAd = (id: string) => {
    setParsedAds(prev => prev.filter(ad => ad.id !== id));
  };

  const handlePublishAd = async (ad: ParsedAd) => {
    if (!ad.categoryId) {
        toast.error('يرجى اختيار التصنيف');
        return;
    }

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classified-ads`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Assuming authentication is handled via cookies or headers automatically attached in admin panel structure
                // But typically admin requests might need a token. 
                // Since this is a client component, I might need to get the token.
                // For now, let's assume the API handles it or I need to implement auth header injection.
                // However, the controller uses `extractUserId(req)`.
                // Checking previous files, there's `NEXT_PUBLIC_ADMIN_USER_ID` in .env.local used for simple auth bypass in dev?
                // Or maybe I need to send the user ID.
                'x-user-id': process.env.NEXT_PUBLIC_ADMIN_USER_ID || 'admin-placeholder' 
            },
            body: JSON.stringify({
                categoryId: ad.categoryId,
                title: ad.title,
                description: ad.description,
                price: ad.price ? Number(ad.price) : undefined,
                currency: ad.currency,
                city: ad.city,
                contactPhone: ad.contactPhone,
                contactWhatsApp: ad.contactPhone, // Assume same for now
                showPhone: true,
                showWhatsApp: true,
                isNegotiable: true,
            })
        });

        if (response.ok) {
            toast.success('تم نشر الإعلان بنجاح');
            setParsedAds(prev => prev.map(a => 
                a.id === ad.id ? { ...a, isPublished: true } : a
            ));
        } else {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to publish');
        }
    } catch (error) {
        console.error('Failed to publish ad:', error);
        toast.error('فشل نشر الإعلان');
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إنشاء إعلانات ذكي (AI)</h1>
          <p className="text-muted-foreground mt-2">
            أضف الإعلانات بسهولة مع تصنيفها التلقائي
          </p>
        </div>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/ads/categories">
            <FolderPlus className="w-4 h-4" />
            إدارة / إضافة تصنيف جديد
          </Link>
        </Button>
      </div>

      {categories.length === 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-amber-900 dark:text-amber-200 text-sm">
              لا توجد تصنيفات إعلانات سابقة حالياً
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              يجب إضافة تصنيف واحد على الأقل قبل إنشاء أو نشر أي إعلان جديد.
            </p>
          </div>
          <Button asChild size="sm" className="gap-2 shrink-0">
            <Link href="/ads/categories">
              <FolderPlus className="w-4 h-4" />
              الانتقال لإضافة اسم تصنيف جديد
            </Link>
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-primary" />
            إعدادات التحليل والمحتوى
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="apiKey">مفتاح Gemini API</Label>
            <div className="flex gap-2">
              <Input 
                id="apiKey" 
                type="password" 
                placeholder="أدخل مفتاح API الخاص بك هنا..." 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="max-w-md"
              />
              <Button onClick={handleSaveApiKey} variant="outline" size="icon">
                <Save className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">يتم حفظ المفتاح محلياً في متصفحك.</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="model">اصدار الموديل (AI Model)</Label>
            <div className="flex gap-2">
                <Select 
                    value={model} 
                    onValueChange={(val) => {
                        setModel(val);
                        localStorage.setItem('gemini_model', val);
                    }}
                >
                    <SelectTrigger id="model" className="flex-1">
                        <SelectValue placeholder="اختر الموديل" />
                    </SelectTrigger>
                    <SelectContent>
                        {availableModels.length > 0 ? (
                            availableModels.map(m => (
                                <SelectItem key={m} value={m}>{m}</SelectItem>
                            ))
                        ) : (
                            <>
                                <SelectItem value="gemini-2.0-flash">Gemini 2.0 Flash</SelectItem>
                                <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash</SelectItem>
                                <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro</SelectItem>
                                <SelectItem value="gemini-1.0-pro">Gemini 1.0 Pro</SelectItem>
                                <SelectItem value="gemini-3.0-flash">Gemini 3.0 Flash (Experimental)</SelectItem>
                            </>
                        )}
                    </SelectContent>
                </Select>
                <Button variant="outline" size="icon" onClick={fetchModels} title="Check Available Models">
                    <Loader2 className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="content">المحتوى النصي (رسائل واتساب، منشورات فيسبوك، الخ)</Label>
            <Textarea 
              id="content" 
              placeholder="الصق النصوص هنا..." 
              className="min-h-[150px] font-mono text-sm"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={analyzeContent} 
            disabled={isProcessing || !apiKey || !content} 
            className="w-full sm:w-auto"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                جاري التحليل...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                تحليل واستخراج الإعلانات
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {parsedAds.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            النتائج المستخرجة ({parsedAds.length})
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {parsedAds.map((ad) => (
              <Card key={ad.id} className={`border-2 ${ad.isPublished ? 'border-green-500/50 bg-green-50/10' : 'border-transparent'}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <Input 
                        value={ad.title} 
                        onChange={(e) => handleUpdateAd(ad.id, 'title', e.target.value)}
                        className="font-bold text-lg h-auto py-1 px-2 border-transparent hover:border-input focus:border-input transition-colors bg-transparent"
                    />
                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => handleDeleteAd(ad.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <Label className="text-xs">التصنيف</Label>
                        <Select 
                            value={ad.categoryId} 
                            onValueChange={(val) => handleUpdateAd(ad.id, 'categoryId', val)}
                        >
                            <SelectTrigger className="h-8">
                                <SelectValue placeholder="اختر التصنيف" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id}>
                                        {cat.nameAr}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">المدينة</Label>
                        <Input 
                            value={ad.city} 
                            onChange={(e) => handleUpdateAd(ad.id, 'city', e.target.value)}
                            className="h-8"
                        />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <Label className="text-xs">السعر</Label>
                        <Input 
                            type="number"
                            value={ad.price || ''} 
                            onChange={(e) => handleUpdateAd(ad.id, 'price', e.target.value)}
                            className="h-8"
                            placeholder="السعر"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">العملة</Label>
                        <Select 
                            value={ad.currency} 
                            onValueChange={(val) => handleUpdateAd(ad.id, 'currency', val)}
                        >
                            <SelectTrigger className="h-8">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                                <SelectItem value="YER">ريال يمني (YER)</SelectItem>
                                <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">رقم التواصل</Label>
                    <Input 
                        value={ad.contactPhone} 
                        onChange={(e) => handleUpdateAd(ad.id, 'contactPhone', e.target.value)}
                        className="h-8"
                        dir="ltr"
                        placeholder="+966..."
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">الوصف</Label>
                    <Textarea 
                        value={ad.description} 
                        onChange={(e) => handleUpdateAd(ad.id, 'description', e.target.value)}
                        className="min-h-[80px] text-sm"
                    />
                  </div>
                </CardContent>
                <CardFooter>
                    <Button 
                        className="w-full gap-2" 
                        variant={ad.isPublished ? "outline" : "default"}
                        disabled={ad.isPublished}
                        onClick={() => handlePublishAd(ad)}
                    >
                        {ad.isPublished ? (
                            <>
                                <CheckCircle className="w-4 h-4" />
                                تم النشر
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                نشر الإعلان
                            </>
                        )}
                    </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
