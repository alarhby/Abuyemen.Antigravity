import { api } from './api';

export interface Post {
  id: string;
  category: 'مقالات' | 'أخبار' | 'فعاليات';
  title: string;
  content: string;
  thumbnail_url?: string;
  internal_slug: string;
  event_date?: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export const postsService = {
  /**
   * Get all posts with optional filters
   */
  getPosts: async (category?: string, featured?: boolean, q?: string): Promise<Post[]> => {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (featured !== undefined) params.append('featured', String(featured));
      if (q) params.append('q', q);

      const response = await api.get(`/posts?${params.toString()}`);
      return response.data || [];
    } catch (error) {
      console.error('Fetch Posts Error:', error);
      return [];
    }
  },

  /**
   * Get featured posts for banners
   */
  getFeaturedPosts: async (): Promise<Post[]> => {
    return postsService.getPosts(undefined, true);
  },

  /**
   * Get post by slug (for deep linking)
   */
  getPostBySlug: async (slug: string): Promise<Post | null> => {
    try {
      const response = await api.get(`/posts/slug/${slug}`);
      return response.data;
    } catch (error) {
      console.error('Fetch Post by Slug Error:', error);
      return null;
    }
  },

  /**
   * Get post by ID
   */
  getPostById: async (id: string): Promise<Post | null> => {
    try {
      const response = await api.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error('Fetch Post by ID Error:', error);
      return null;
    }
  },
};
