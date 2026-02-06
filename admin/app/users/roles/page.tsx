
'use client';

import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Edit, 
  Trash2, 
  RefreshCw,
  MoreVertical,
  Lock,
  Users
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { apiService, Role } from '@/lib/api';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

const roleSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  description: z.string().optional(),
  modules: z.array(z.string()).optional(),
});

const MODULE_OPTIONS = [
  { key: 'NEWS', label: 'إدارة الأخبار' },
  { key: 'SHEIN', label: 'سوق شي إن' },
  { key: 'SANDRYLA', label: 'متجر Sandryla' },
  { key: 'CLASSIFIED_ADS', label: 'الإعلانات المبوبة' },
  { key: 'USERS', label: 'إدارة المستخدمين' },
  { key: 'ROLES', label: 'الأدوار والصلاحيات' },
  { key: 'STATS', label: 'الإحصائيات' },
  { key: 'CONTENT', label: 'المحتوى' },
  { key: 'LISTINGS', label: 'القوائم والإعلانات' },
  { key: 'TRIPS', label: 'الرحلات' },
  { key: 'PARCELS', label: 'الطرود' },
  { key: 'DRIVER_PROFILES', label: 'ملفات السائقين' },
  { key: 'HOME_BUSINESSES', label: 'الأعمال المنزلية' },
  { key: 'SERVICE_FACILITIES', label: 'الخدمات والمرافق' },
  { key: 'UPLOAD', label: 'الرفع والملفات' },
];

type RoleFormValues = z.infer<typeof roleSchema>;

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: '',
      description: '',
      modules: [],
    },
  });

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const data = await apiService.getRoles();
      setRoles(data);
    } catch (error) {
      toast.error('فشل في جلب قائمة الأدوار');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async (values: RoleFormValues) => {
    try {
      await apiService.createRole(values);
      toast.success('تم إضافة الدور بنجاح');
      fetchRoles();
      setIsAddDialogOpen(false);
      form.reset();
    } catch (error) {
      toast.error('فشل في إضافة الدور');
    }
  };

  const handleUpdateRole = async (values: RoleFormValues) => {
    if (!selectedRole) return;
    try {
      await apiService.updateRole(selectedRole.id, values);
      toast.success('تم تحديث الدور بنجاح');
      fetchRoles();
      setIsEditDialogOpen(false);
      setSelectedRole(null);
    } catch (error) {
      toast.error('فشل في تحديث الدور');
    }
  };

  const handleDeleteRole = async () => {
    if (!selectedRole) return;
    try {
      await apiService.deleteRole(selectedRole.id);
      toast.success('تم حذف الدور بنجاح');
      fetchRoles();
      setIsDeleteDialogOpen(false);
      setSelectedRole(null);
    } catch (error) {
      toast.error('فشل في حذف الدور');
    }
  };

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (role.description && role.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8 animate-fade-in" dir="rtl">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-heading leading-tight">إدارة الأدوار والصلاحيات</h1>
          <p className="text-muted-foreground mt-1">تعريف وإدارة أدوار المستخدمين في النظام.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={fetchRoles} 
            disabled={loading}
            className="rounded-xl border-border/50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="emerald-gradient text-white rounded-xl shadow-lg shadow-primary/20 hover:opacity-90">
                <Plus className="ml-2 h-4 w-4" />
                إضافة دور جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] border-border/50 flex flex-col max-h-[90vh]">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>إضافة دور جديد</DialogTitle>
                <DialogDescription>قم بتعريف اسم الدور ووصفه والوحدات المسموح بها.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCreateRole)} className="space-y-4 pt-4 text-right overflow-y-auto flex-1" dir="rtl">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم الدور</FormLabel>
                        <FormControl>
                          <Input placeholder="مثلاً: مدير، تاجر..." className="text-right" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الوصف</FormLabel>
                        <FormControl>
                          <Input placeholder="شرح مختصر للصلاحيات" className="text-right" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="modules"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الوحدات المسموح بها</FormLabel>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {MODULE_OPTIONS.map((option) => (
                            <label key={option.key} className="flex items-center gap-2">
                              <Checkbox
                                checked={(field.value || []).includes(option.key)}
                                onCheckedChange={(checked) => {
                                  const current = new Set(field.value || []);
                                  if (checked === true) {
                                    current.add(option.key);
                                  } else {
                                    current.delete(option.key);
                                  }
                                  field.onChange(Array.from(current));
                                }}
                              />
                              <span className="text-sm text-muted-foreground">{option.label}</span>
                            </label>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter className="pt-6 sm:justify-start gap-2 flex-shrink-0">
                    <Button type="submit" className="emerald-gradient text-white">إضافة الدور</Button>
                    <Button type="button" variant="ghost" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid gap-6">
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="p-4 md:p-6 border-b border-border/50 bg-muted/20">
            <div className="relative w-full md:w-96">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="بحث في الأدوار..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 bg-background/50"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="text-right">الدور</TableHead>
                  <TableHead className="text-right">الوصف</TableHead>
                  <TableHead className="text-right">الوحدات</TableHead>
                  <TableHead className="text-right">تاريخ الإضافة</TableHead>
                  <TableHead className="text-left">التحكم</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">جاري التحميل...</TableCell>
                    </TableRow>
                  ) : filteredRoles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">لا يوجد نتائج</TableCell>
                    </TableRow>
                  ) : (
                    filteredRoles.map((role) => (
                      <motion.tr 
                        key={role.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="group border-b border-border/40 hover:bg-muted/10 transition-colors"
                      >
                        <TableCell className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Shield className="h-5 w-5 text-primary" />
                            </div>
                            <span className="font-bold">{role.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {role.description || 'لا يوجد وصف'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {role.modules && role.modules.length > 0
                            ? `${role.modules.length} وحدة`
                            : 'لا يوجد'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(role.createdAt).toLocaleDateString('ar-YE')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-emerald-500"
                              onClick={() => {
                                setSelectedRole(role);
                                form.reset({
                                  name: role.name,
                                  description: role.description || '',
                                  modules: role.modules || [],
                                });
                                setIsEditDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                setSelectedRole(role);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] border-border/50 flex flex-col max-h-[90vh]">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>تعديل بيانات الدور</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleUpdateRole)} className="space-y-4 pt-4 text-right overflow-y-auto flex-1" dir="rtl">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم الدور</FormLabel>
                    <FormControl>
                      <Input className="text-right" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الوصف</FormLabel>
                    <FormControl>
                      <Input className="text-right" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="modules"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الوحدات المسموح بها</FormLabel>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {MODULE_OPTIONS.map((option) => (
                        <label key={option.key} className="flex items-center gap-2">
                          <Checkbox
                            checked={(field.value || []).includes(option.key)}
                            onCheckedChange={(checked) => {
                              const current = new Set(field.value || []);
                              if (checked === true) {
                                current.add(option.key);
                              } else {
                                current.delete(option.key);
                              }
                              field.onChange(Array.from(current));
                            }}
                          />
                          <span className="text-sm text-muted-foreground">{option.label}</span>
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="pt-6 sm:justify-start gap-2 flex-shrink-0">
                <Button type="submit" className="emerald-gradient text-white">تحديث</Button>
                <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)}>إلغاء</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px] border-border/50">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              تأكيد حذف الدور
            </DialogTitle>
            <DialogDescription className="text-right py-4" dir="rtl">
              هل أنت متأكد من حذف الدور <span className="font-bold text-foreground">"{selectedRole?.name}"</span>؟ قد يؤثر هذا على المستخدمين المرتبطين بهذا الدور.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start gap-2">
            <Button variant="destructive" onClick={handleDeleteRole}>حذف الدور</Button>
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
