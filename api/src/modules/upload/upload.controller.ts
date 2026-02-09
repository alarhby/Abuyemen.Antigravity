import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { SupabaseService } from '../../supabase/supabase.service';
import { Request } from 'express';

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer?: Buffer;
}

@Controller('upload')
export class UploadController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage:
        process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
          ? memoryStorage()
          : diskStorage({
              destination: (req: Request, file: MulterFile, cb) => {
                const uploadPath = join(process.cwd(), 'public', 'uploads');
                if (!existsSync(uploadPath)) {
                  mkdirSync(uploadPath, { recursive: true });
                }
                cb(null, uploadPath);
              },
              filename: (req: Request, file: MulterFile, cb) => {
                const uniqueSuffix =
                  Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
              },
            }),
      fileFilter: (req: Request, file: MulterFile, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp|pdf)$/)) {
          return cb(
            new HttpException(
              'Only image and PDF files are allowed!',
              HttpStatus.BAD_REQUEST,
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(@UploadedFile() file: MulterFile) {
    if (!file) {
      throw new HttpException('File upload failed', HttpStatus.BAD_REQUEST);
    }

    if (this.supabaseService.isEnabled()) {
      const uploaded = await this.supabaseService.uploadImage({
        originalname: file.originalname,
        mimetype: file.mimetype,
        buffer: file.buffer as Buffer,
      });
      return {
        url: uploaded.url,
        filename: uploaded.filename,
        path: uploaded.path,
        bucket: uploaded.bucket,
      };
    }

    // In both local and production, use the API_URL environment variable if available
    const baseUrl = process.env.API_URL || 'https://abuyemen-api.vercel.app';
    const finalUrl = `${baseUrl}/public/uploads/${file.filename}`;

    return {
      url: finalUrl,
      filename: file.filename,
    };
  }
}
