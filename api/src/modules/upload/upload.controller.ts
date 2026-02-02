import { Controller, Post, UseInterceptors, UploadedFile, HttpException, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { SupabaseService } from '../../supabase/supabase.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('image', {
    storage: (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
      ? memoryStorage()
      : diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = join(process.cwd(), 'public', 'uploads');
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
        return cb(new HttpException('Only image files are allowed!', HttpStatus.BAD_REQUEST), false);
      }
      cb(null, true);
    },
  }))
  async uploadImage(@UploadedFile() file: any) {
    if (!file) {
      throw new HttpException('File upload failed', HttpStatus.BAD_REQUEST);
    }

    if (this.supabaseService.isEnabled()) {
      const uploaded = await this.supabaseService.uploadImage(file);
      return {
        url: uploaded.url,
        filename: uploaded.filename,
        path: uploaded.path,
        bucket: uploaded.bucket,
      };
    }

    // In local development, return the URL pointing to the local static server
    // We assume the API is running on localhost:3001
    const port = process.env.PORT || 3001;
    const baseUrl = process.env.API_URL || `http://localhost:${port}`;

    return {
      url: `${baseUrl}/public/uploads/${file.filename}`,
      filename: file.filename,
    };
  }
}
