'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://abuyemen-api.vercel.app';

export default function MueaqibAdmin() {
  const [services, setServices] = useState<any[]>([]);
  const [newService, setNewService] = useState({ name: '', description: '', icon: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchServices();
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

  return (
    <div className="p-8 space-y-6" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle>إدارة خدمات التعقيب</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">اسم الخدمة</label>
              <Input 
                value={newService.name} 
                onChange={(e) => setNewService({...newService, name: e.target.value})}
                placeholder="مثال: الجوازات"
              />
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">الوصف</label>
              <Input 
                value={newService.description} 
                onChange={(e) => setNewService({...newService, description: e.target.value})}
                placeholder="وصف الخدمة"
              />
            </div>
            <Button onClick={addService} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="ml-2 h-4 w-4" /> إضافة خدمة
            </Button>
          </div>

          <div className="grid gap-4 mt-6">
            {services.map((s) => (
              <div key={s.id} className="flex justify-between items-center p-4 border rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                    {s.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{s.name}</h3>
                    <p className="text-sm text-gray-500">{s.description || 'لا يوجد وصف'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <div className="text-center p-8 text-gray-500 bg-gray-50 rounded-lg">
                لا توجد خدمات مضافة بعد
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
