import { Module } from '@nestjs/common';
import { ServiceFacilitiesController } from './service-facilities.controller';
import { ServiceFacilitiesService } from './service-facilities.service';

@Module({
  controllers: [ServiceFacilitiesController],
  providers: [ServiceFacilitiesService],
})
export class ServiceFacilitiesModule {}
