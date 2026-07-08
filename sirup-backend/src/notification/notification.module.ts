import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TelegramService } from './telegram.service';
import { EmailService } from './email.service';
import { NotificationController } from './notification.controller';
import { AppConfigModule } from '../config/config.module';

@Module({
    imports: [HttpModule, AppConfigModule],
    controllers: [NotificationController],
    providers: [TelegramService, EmailService],
    exports: [TelegramService, EmailService] // Export agar bisa dipakai di ScraperModule
})
export class NotificationModule {}
