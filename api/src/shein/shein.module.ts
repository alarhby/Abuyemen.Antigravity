import { Module } from '@nestjs/common';
import { SheinController } from './shein.controller';
import { SheinService } from './shein.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SheinController],
  providers: [SheinService],
})
export class SheinModule {}
