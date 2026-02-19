import { Module } from '@nestjs/common';
import { HomeBusinessesController } from './home-businesses.controller';
import { HomeBusinessesService } from './home-businesses.service';

@Module({
  controllers: [HomeBusinessesController],
  providers: [HomeBusinessesService],
})
export class HomeBusinessesModule {}
