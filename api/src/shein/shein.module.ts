import { Module } from '@nestjs/common';
import { SheinController } from './shein.controller';
import { SheinService } from './shein.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [SheinController],
  providers: [SheinService, ModuleAccessGuard],
})
export class SheinModule {}
