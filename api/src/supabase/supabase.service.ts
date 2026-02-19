import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { extname } from 'path';

@Injectable()
export class SupabaseService {
  private client: SupabaseClient | null = null;
  private readonly bucket: string;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    this.bucket = process.env.SUPABASE_STORAGE_BUCKET || 'uploads';

    // Only initialize Supabase if both URL and key are provided and valid
    if (url && key && url.trim() !== '' && key.trim() !== '') {
      try {
        this.client = createClient(url, key, {
          auth: { persistSession: false },
        });
        console.log('✅ Supabase client initialized successfully');
      } catch (error) {
        console.error(
          '❌ Failed to initialize Supabase client:',
          error.message,
        );
        this.client = null;
      }
    } else {
      console.warn(
        '⚠️ Supabase not configured - SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing',
      );
    }
  }

  isEnabled(): boolean {
    return !!this.client;
  }

  async uploadImage(file: {
    originalname: string;
    mimetype: string;
    buffer: Buffer;
  }) {
    if (!this.client) {
      throw new Error('Supabase is not configured');
    }

    const ext = extname(file.originalname || '').toLowerCase();
    const safeExt = ext && ext.length <= 10 ? ext : '';
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
    const path = `images/${filename}`;

    const { error: uploadError } = await this.client.storage
      .from(this.bucket)
      .upload(path, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = this.client.storage.from(this.bucket).getPublicUrl(path);

    return {
      url: data.publicUrl,
      path,
      filename,
      bucket: this.bucket,
    };
  }
}
