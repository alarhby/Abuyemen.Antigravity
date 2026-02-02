import { Module } from '@nestjs/common';
import { SandrylaService } from './sandryla.service';
import { SandrylaController } from './sandryla.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SandrylaController],
  providers: [SandrylaService],
  exports: [SandrylaService],
})
export class SandrylaModule {}
