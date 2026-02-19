import { Module } from '@nestjs/common';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [ContentController],
  providers: [ContentService, ModuleAccessGuard],
})
export class ContentModule {}
