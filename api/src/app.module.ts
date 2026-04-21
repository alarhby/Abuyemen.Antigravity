import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { DriverProfilesModule } from './driver-profiles/driver-profiles.module';
import { ServiceFacilitiesModule } from './service-facilities/service-facilities.module';
import { HomeBusinessesModule } from './home-businesses/home-businesses.module';
import { ListingsModule } from './listings/listings.module';
import { TripsModule } from './trips/trips.module';
import { ParcelsModule } from './parcels/parcels.module';
import { ContentModule } from './content/content.module';
import { PrismaModule } from './prisma/prisma.module';
import { NewsModule } from './modules/news/news.module';
import { RolesModule } from './modules/roles/roles.module';
import { SheinModule } from './shein/shein.module';
import { ClassifiedAdsModule } from './classified-ads/classified-ads.module';
import { SandrylaModule } from './sandryla/sandryla.module';
import { UploadModule } from './modules/upload/upload.module';
import { StatsModule } from './stats/stats.module';
import { MueaqibModule } from './mueaqib/mueaqib.module';
import { PromotionsModule } from './promotions/promotions.module';
import { PostsModule } from './posts/posts.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { RafeeqModule } from './rafeeq/rafeeq.module';
import { PlacesModule } from './modules/places/places.module';
import { LearningModule } from './learning/learning.module';
import { LmsModule } from './lms/lms.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    UsersModule,
    DriverProfilesModule,
    ServiceFacilitiesModule,
    HomeBusinessesModule,
    ListingsModule,
    TripsModule,
    ParcelsModule,
    ContentModule,
    PrismaModule,
    NewsModule,
    RolesModule,
    SheinModule,
    ClassifiedAdsModule,
    SandrylaModule,
    UploadModule,
    StatsModule,
    MueaqibModule,
    PromotionsModule,
    PostsModule,
    WebhooksModule,
    RafeeqModule,
    PlacesModule,
    LearningModule,
    LmsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
