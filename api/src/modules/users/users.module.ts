
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [UsersService, ModuleAccessGuard],
  exports: [UsersService],
})
export class UsersModule {}
