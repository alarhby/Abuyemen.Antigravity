import { Module } from '@nestjs/common';
import { DriverProfilesController } from './driver-profiles.controller';
import { DriverProfilesService } from './driver-profiles.service';

@Module({
  controllers: [DriverProfilesController],
  providers: [DriverProfilesService],
})
export class DriverProfilesModule {}
