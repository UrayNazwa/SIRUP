import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { FilterModule } from './filter/filter.module';
import { ScraperModule } from './scraper/scraper.module';
import { AppConfigModule } from './config/config.module';
import { NotificationModule } from './notification/notification.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        PrismaModule,
        AuthModule,
        FilterModule,
        AppConfigModule,
        NotificationModule,
        DashboardModule,
        ScraperModule
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
