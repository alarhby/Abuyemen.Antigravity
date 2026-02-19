import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsIn,
} from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsIn(['مقالات', 'أخبار', 'فعاليات'])
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  thumbnail_url?: string;

  @IsString()
  @IsOptional()
  internal_slug?: string;

  @IsDateString()
  @IsOptional()
  event_date?: string;

  @IsBoolean()
  @IsOptional()
  is_featured?: boolean;
}

export class UpdatePostDto {
  @IsString()
  @IsIn(['مقالات', 'أخبار', 'فعاليات'])
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  thumbnail_url?: string;

  @IsString()
  @IsOptional()
  internal_slug?: string;

  @IsDateString()
  @IsOptional()
  event_date?: string;

  @IsBoolean()
  @IsOptional()
  is_featured?: boolean;
}
