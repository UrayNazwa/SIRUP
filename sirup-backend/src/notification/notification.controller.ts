import { Controller, Get, Post, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { EmailService } from './email.service';

@Controller('notification')
export class NotificationController {
    constructor(
        private readonly telegramService: TelegramService,
        private readonly emailService: EmailService
    ) {}

    @Post('send')
    async sendNotificationNow() {
        // Kirim keduanya secara paralel saat trigger manual
        const [tele, email] = await Promise.all([
            this.telegramService.sendDailyReport(),
            this.emailService.sendDailyReport()
        ]);
        return { telegram: tele, email: email };
    }

    @Post('send-email')
    async sendEmailManual() {
        return this.emailService.sendDailyReport();
    }

    @Get('emails')
    getEmails() {
        return this.emailService.getSubscribers();
    }

    @Post('emails')
    addEmail(@Body('email') email: string) {
        return this.emailService.addSubscriber(email);
    }

    @Delete('emails/:id')
    removeEmail(@Param('id', ParseIntPipe) id: number) {
        return this.emailService.removeSubscriber(id);
    }
}
