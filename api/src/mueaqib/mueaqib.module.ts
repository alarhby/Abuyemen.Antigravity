import { Module } from '@nestjs/common';
import { MueaqibService } from './mueaqib.service';
import { MueaqibController } from './mueaqib.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MueaqibController],
  providers: [MueaqibService],
})
export class MueaqibModule {}
