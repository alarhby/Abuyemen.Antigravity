import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class CreateMueaqibRequestDto {
  @IsString()
  @IsNotEmpty()
  serviceId: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @IsOptional()
  attachments?: string[];
}
