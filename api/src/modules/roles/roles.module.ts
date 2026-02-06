
import { Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [RolesController],
  providers: [RolesService, ModuleAccessGuard],
  exports: [RolesService],
})
export class RolesModule {}
