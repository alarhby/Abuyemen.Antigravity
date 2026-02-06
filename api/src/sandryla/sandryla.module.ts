import { Module } from '@nestjs/common';
import { SandrylaService } from './sandryla.service';
import { SandrylaController } from './sandryla.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [SandrylaController],
  providers: [SandrylaService, ModuleAccessGuard],
  exports: [SandrylaService],
})
export class SandrylaModule {}
