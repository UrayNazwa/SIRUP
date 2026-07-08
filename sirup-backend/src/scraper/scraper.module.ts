import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { ScraperService } from './scraper.service';
import { ScraperController } from './scraper.controller';
import { AppConfigModule } from '../config/config.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
    imports: [
        HttpModule,
        ScheduleModule.forRoot(),
        AppConfigModule,
        NotificationModule
    ],
    controllers: [ScraperController],
    providers: [ScraperService]
})
export class ScraperModule {}
