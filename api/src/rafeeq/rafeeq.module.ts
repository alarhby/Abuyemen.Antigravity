import { Module } from '@nestjs/common';
import { RafeeqService } from './rafeeq.service';
import { RafeeqController } from './rafeeq.controller';
import { PrismaModule } from '../prisma/prisma.module';
// If I need to authenticate, maybe AuthModule?
// import { AuthModule } from '../auth/auth.module'; // Check if exists

@Module({
  imports: [PrismaModule],
  controllers: [RafeeqController],
  providers: [RafeeqService],
  exports: [RafeeqService],
})
export class RafeeqModule {}
