import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '../config/config.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TelegramService {
    private readonly logger = new Logger(TelegramService.name);

    constructor(
        private prisma: PrismaService,
        private httpService: HttpService,
        private configService: ConfigService
    ) {}

    async sendDailyReport() {
        const config = await this.configService.getConfig();
        if (!config?.telegramToken || !config?.telegramChatId) {
            return { message: 'Telegram configuration missing' };
        }

        const keywords = await this.prisma.filterKeyword.findMany();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let whereCondition: any = { createdAt: { gte: today } };

        if (keywords.length > 0) {
            whereCondition.OR = keywords.map(k => ({ namaPaket: { contains: k.keyword } }));
        }

        const rawPackets = await this.prisma.sirupPacket.findMany({ where: whereCondition });

        const min = Number(config.minPagu);
        const max = Number(config.maxPagu);

        const filteredPackets = rawPackets.filter(p => {
            // FIX: Gunakan Number() karena p.pagu sekarang BigInt
            const paguVal = Number(p.pagu);
            if (paguVal < min) return false;
            if (max > 0 && paguVal > max) return false;
            return true;
        });

        if (filteredPackets.length === 0) {
            await this.sendMessage(config, "🔕 <b>Laporan Harian SIRUP</b>\n\nTidak ada data baru hari ini.");
            return { message: 'No data to send' };
        }

        const topPackets = filteredPackets
            // FIX: Sorting menggunakan Number()
            .sort((a, b) => Number(b.pagu) - Number(a.pagu))
            .slice(0, 10);

        const dateStr = today.toLocaleDateString('id-ID', { dateStyle: 'full' });
        let msg = `🔔 <b>Laporan Harian SIRUP</b>\n📅 ${dateStr}\n🔎 Total: <b>${filteredPackets.length} Paket</b>\n\n`;

        await this.sendMessage(config, msg);

        for (const p of topPackets) {
            const link = `https://sirup.inaproc.id/sirup/rup/detailPaketPenyedia2020?idPaket=${p.id}`;
            let itemMsg = `📦 <b>${this.escapeHtml(p.namaPaket)}</b>\n`;
            // FIX: Konversi ke Number untuk format mata uang
            itemMsg += `💰 <b>${this.formatRupiah(Number(p.pagu))}</b>\n`;
            itemMsg += `🏢 ${this.escapeHtml(p.satuanKerja || p.kldi || '-')}\n`;
            itemMsg += `🔗 <a href="${link}">Lihat Detail</a>`;

            await this.sendMessage(config, itemMsg);
            await new Promise(r => setTimeout(r, 300));
        }

        return { message: 'Report sent' };
    }

    private async sendMessage(config: any, text: string) {
        try {
            const url = `https://api.telegram.org/bot${config.telegramToken}/sendMessage`;
            await firstValueFrom(this.httpService.post(url, {
                chat_id: config.telegramChatId,
                text: text,
                parse_mode: 'HTML',
                disable_web_page_preview: true
            }));
        } catch (e) {
            this.logger.error('Failed to send Telegram', e.message);
        }
    }

    private escapeHtml(unsafe: string) {
        return unsafe ? unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : '';
    }

    private formatRupiah(num: number): string {
        return 'Rp ' + num.toLocaleString('id-ID');
    }
}
