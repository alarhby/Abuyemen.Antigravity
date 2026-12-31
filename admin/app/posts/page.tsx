'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Pencil, Trash2, Plus, Eye, Upload, Loader2 } from 'lucide-react';
import { apiService } from '@/lib/api';

interface Post {
  id: string;
  category: string;
  title: string;
  content: string;
  thumbnail_url?: string;
  internal_slug: string;
  event_date?: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    category: 'مقالات',
    title: '',
    content: '',
    thumbnail_url: '',
    internal_slug: '',
    event_date: '',
    is_featured: false,
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_URL}/posts`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setPosts(data);
      } else {
        console.error('API returned non-array data:', data);
        setPosts([]);
        toast.error('تنسيق بيانات غير صالح من الخادم');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('فشل في تحميل المنشورات');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingPost
        ? `${API_URL}/posts/${editingPost.id}`
        : `${API_URL}/posts`;

      const method = editingPost ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('فشل في حفظ المنشور');
      }

      toast.success(editingPost ? 'تم تحديث المنشور' : 'تم إنشاء المنشور');
      setShowForm(false);
      setEditingPost(null);
      resetForm();
      fetchPosts();
    } catch (error) {
      console.error('Error saving post:', error);
      toast.error('فشل في حفظ المنشور');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('يرجى اختيار ملف صورة صالح');
      return;
    }

    setUploading(true);
    try {
      const result = await apiService.uploadImage(file);
      setFormData((prev) => ({ ...prev, thumbnail_url: result.url }));
      toast.success('تم رفع الصورة بنجاح');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('فشل في رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنشور؟')) return;

    try {
      const response = await fetch(`${API_URL}/posts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('فشل في حذف المنشور');
      }

      toast.success('تم حذف المنشور');
      fetchPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('فشل في حذف المنشور');
    }
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setFormData({
      category: post.category,
      title: post.title,
      content: post.content,
      thumbnail_url: post.thumbnail_url || '',
      internal_slug: post.internal_slug,
      event_date: post.event_date || '',
      is_featured: post.is_featured,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      category: 'مقالات',
      title: '',
      content: '',
      thumbnail_url: '',
      internal_slug: '',
      event_date: '',
      is_featured: false,
    });
  };



  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      مقالات: 'bg-blue-100 text-blue-800',
      أخبار: 'bg-green-100 text-green-800',
      فعاليات: 'bg-purple-100 text-purple-800',
    };

    return (
      <Badge className={colors[category] || 'bg-secondary text-foreground'}>
        {category}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6" dir="rtl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة المحتوى</h1>
          <p className="text-muted-foreground mt-1">
            إدارة المقالات والأخبار والفعاليات
          </p>
        </div>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingPost(null);
            resetForm();
          }}
        >
          <Plus className="ml-2 h-4 w-4" />
          {showForm ? 'إلغاء' : 'إضافة منشور'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>
              {editingPost ? 'تعديل المنشور' : 'إضافة منشور جديد'}
            </CardTitle>
            <CardDescription>
              املأ النموذج أدناه لإنشاء منشور جديد
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">الفئة</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="مقالات">مقالات</SelectItem>
                      <SelectItem value="أخبار">أخبار</SelectItem>
                      <SelectItem value="فعاليات">فعاليات</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="title">العنوان</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        title: e.target.value,
                      });
                    }}
                    required
                  />
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="thumbnail_url">رابط الصورة</Label>
                  <div className="flex gap-2">
                    <Input
                      id="thumbnail_url"
                      type="url"
                      value={formData.thumbnail_url}
                      onChange={(e) =>
                        setFormData({ ...formData, thumbnail_url: e.target.value })
                      }
                      placeholder="https://..."
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>رفع صورة</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                      id="image-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      asChild
                      disabled={uploading}
                    >
                      <label htmlFor="image-upload" className="cursor-pointer">
                        {uploading ? (
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="ml-2 h-4 w-4" />
                        )}
                        {uploading ? 'جاري الرفع...' : 'اختر صورة'}
                      </label>
                    </Button>
                  </div>
                </div>
              </div>

              {formData.thumbnail_url && (
                <div className="mt-2 relative w-40 h-24 rounded-lg overflow-hidden border">
                  <img 
                    src={formData.thumbnail_url} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6"
                    onClick={() => setFormData({ ...formData, thumbnail_url: '' })}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}

              <div>
                <Label htmlFor="content">
                  المحتوى (Markdown)
                  <a
                    href="https://www.markdownguide.org/basic-syntax/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#0050D4] mr-2"
                  >
                    دليل Markdown
                  </a>
                </Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  required
                  rows={10}
                  placeholder="# عنوان رئيسي&#10;&#10;محتوى المقال..."
                />
              </div>

              {formData.category === 'فعاليات' && (
                <div>
                  <Label htmlFor="event_date">تاريخ الفعالية</Label>
                  <Input
                    id="event_date"
                    type="datetime-local"
                    value={formData.event_date}
                    onChange={(e) =>
                      setFormData({ ...formData, event_date: e.target.value })
                    }
                  />
                </div>
              )}

              <div className="flex items-center space-x-2 space-x-reverse">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_featured: checked })
                  }
                />
                <Label htmlFor="is_featured">
                  منشور مميز (سيظهر في البنرات)
                </Label>
              </div>

              <div className="flex gap-2">
                <Button type="submit">
                  {editingPost ? 'تحديث' : 'إنشاء'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPost(null);
                    resetForm();
                  }}
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>المنشورات ({posts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">العنوان</TableHead>
                <TableHead className="text-right">الفئة</TableHead>
                <TableHead className="text-right">Slug</TableHead>
                <TableHead className="text-right">مميز</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{post.title}</TableCell>
                  <TableCell>{getCategoryBadge(post.category)}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-secondary px-2 py-1 rounded">
                      {post.internal_slug}
                    </code>
                  </TableCell>
                  <TableCell>
                    {post.is_featured ? (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        ⭐ مميز
                      </Badge>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(post.created_at).toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(post)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(post.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {posts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              لا توجد منشورات. قم بإضافة منشور جديد للبدء.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
