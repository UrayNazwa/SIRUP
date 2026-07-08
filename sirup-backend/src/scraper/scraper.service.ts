import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { firstValueFrom } from 'rxjs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '../config/config.service';
import { TelegramService } from '../notification/telegram.service';
import { EmailService } from '../notification/email.service';
import { Prisma } from '@prisma/client';
import axios from 'axios'; 

@Injectable()
export class ScraperService implements OnModuleInit {
    private readonly logger = new Logger(ScraperService.name);
    private readonly SIRUP_URL = 'https://sirup.inaproc.id/sirup/caripaketctr/search';

    private isScraping = false;

    constructor(
        private prisma: PrismaService,
        private httpService: HttpService,
        private configService: ConfigService,
        private telegramService: TelegramService,
        private emailService: EmailService,
    ) {}

    async onModuleInit() {
        this.logger.log('Checking Telegram connection...');
        await this.sendTelegram('🚀 Backend Sirup Berhasil Aktif & Terhubung!');
    }

    async sendTelegram(message: string) {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;

        console.log('--- DEBUG TELEGRAM ---');
        console.log('Token:', token);
        console.log('ID:', chatId);

        try {
            await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown',
            });
            this.logger.log('✅ Notifikasi Telegram terkirim!');
        } catch (error) {
            this.logger.error('❌ Gagal Telegram:', error.response?.data || error.message);
        }
    }

    @Cron(CronExpression.EVERY_MINUTE)
    async handleCron() {
        const config = await this.configService.getConfig();
        if (!config.isActive) return;

        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const isScheduledTime = config.notificationschedule.some(s => s.time === currentTime);

        if (isScheduledTime) {
            this.logger.log(`⏰ Scheduled trigger at ${currentTime}`);
            await this.runScraper(true);

            await Promise.all([
                this.telegramService.sendDailyReport(),
                this.emailService.sendDailyReport()
            ]);
        }
    }

    @Cron(CronExpression.EVERY_3_HOURS)
    async handleAutoScrape() {
        this.logger.log('🔄 Running periodic background scraping...');
        await this.runScraper();
    }

    @Cron(CronExpression.EVERY_WEEK)
    async handleCleanup() {
        this.logger.log('🧹 Running weekly cleanup...');
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

        try {
            const result = await this.prisma.sirupPacket.deleteMany({
                where: { createdAt: { lt: oneYearAgo } }
            });
            this.logger.log(`Cleanup success: Deleted ${result.count} old packets.`);
        } catch (error) {
            this.logger.error(`Cleanup failed: ${error.message}`);
        }
    }

    async runScraper(isFromSchedule = false) {
        if (this.isScraping) {
            const msg = 'Scraper is already running. Skipping this request to prevent conflicts.';
            this.logger.warn(msg);
            return { message: 'Skipped (Already Running)', newItems: 0 };
        }

        this.isScraping = true;
        const start = Date.now();

        try {
            const config = await this.configService.getConfig();
            this.logger.log(`Starting scraper... (Trigger: ${isFromSchedule ? 'Schedule' : 'Manual'})`);

            const totalNewItems = await this.scrapeAllPages('', config);

            await this.prisma.scraperConfig.update({
                where: { id: 1 },
                data: { lastRun: new Date() },
            });

            const duration = ((Date.now() - start) / 1000).toFixed(1);
            this.logger.log(`Scraper finished in ${duration}s. Total items processed: ${totalNewItems}`);

            return { message: 'Success', newItems: totalNewItems };

        } catch (error) {
            this.logger.error(`Scraper failed: ${error.message}`);
            return { message: 'Failed', error: error.message };
        } finally {
            this.isScraping = false;
        }
    }

    async getProjects() {
        const config = await this.configService.getConfig();
        const keywords = await this.prisma.filterKeyword.findMany();

        const min = BigInt(config.minPagu || 0);
        const max = BigInt(config.maxPagu || 0);

        const where: Prisma.SirupPacketWhereInput = {
            pagu: {
                gte: min,
                lte: max > 0n ? max : undefined
            }
        };

        if (keywords.length > 0) {
            where.OR = keywords.map(k => ({ namaPaket: { contains: k.keyword } }));
        }

        const projects = await this.prisma.sirupPacket.findMany({
            where: where,
            orderBy: { createdAt: 'desc' },
            take: 1000
        });

        return projects.map(p => ({
            ...p,
            pagu: p.pagu.toString()
        }));
    }

    private async scrapeAllPages(keyword: string, config: any): Promise<number> {
        let start = 0;
        const length = 100;
        let hasMoreData = true;
        let totalProcessed = 0;
        let safetyCounter = 0;
        const currentMonthYear = this.getMonthYearString();

        this.logger.log(`Crawling Target: ${config.tahunAnggaran} - ${currentMonthYear}`);

        try {
            while (hasMoreData && safetyCounter < 1000) {
                safetyCounter++;

                const params = {
                    tahunAnggaran: config.tahunAnggaran,
                    draw: 1,
                    start,
                    length,
                    'search[value]': '',
                    'search[regex]': 'false',
                    'columns[1][data]': 'paket',
                    'columns[1][search][value]': keyword,
                    'columns[2][data]': 'pemilihan',
                    'columns[2][search][value]': currentMonthYear,
                    'order[0][column]': 7,
                    'order[0][dir]': 'desc',
                };

                const response = await firstValueFrom(
                    this.httpService.get(this.SIRUP_URL, {
                        params,
                        headers: { 'User-Agent': 'Mozilla/5.0', 'X-Requested-With': 'XMLHttpRequest' }
                    })
                );

                const rows = response.data?.data || [];
                if (rows.length === 0) {
                    hasMoreData = false;
                    break;
                }

                const relevantRows = rows.filter(row =>
                    row.pemilihan?.toLowerCase().includes(currentMonthYear.toLowerCase())
                );

                if (relevantRows.length > 0) {
                    await this.processBatch(relevantRows, config.tahunAnggaran);
                    totalProcessed += relevantRows.length;
                }

                if (start + length >= (response.data?.recordsFiltered || 0) || rows.length < length) {
                    hasMoreData = false;
                } else {
                    start += length;
                    await new Promise(r => setTimeout(r, 500));
                }
            }
        } catch (error) {
            this.logger.error(`Error scraping page: ${error.message}`);
            throw error;
        }
        return totalProcessed;
    }

    private async processBatch(rows: any[], tahunAnggaran: number) {
        const idsToCheck = rows.map(r => String(r.id));

        const existingPackets = await this.prisma.sirupPacket.findMany({
            where: { id: { in: idsToCheck } },
            select: { id: true }
        });

        const existingIds = new Set(existingPackets.map(p => p.id));
        const newPackets: Prisma.SirupPacketCreateManyInput[] = [];
        const updatePromises: any[] = [];

        for (const row of rows) {
            const paguVal = BigInt(row.pagu || 0);

            const packetData = {
                id: String(row.id),
                tahunAnggaran: tahunAnggaran,
                namaPaket: row.paket,
                pagu: paguVal,
                satuanKerja: row.satuanKerja,
                lokasi: row.lokasi,
                metode: row.metode,
                jenisPengadaan: row.jenisPengadaan,
                kldi: row.kldi,
                sumberDana: row.sumberDana,
                pemilihan: row.pemilihan,
                isPDN: row.isPDN,
                isUMK: row.isUMK,
                idBulan: row.idBulan,
                idlokasi: row.idlokasi,
                idKldi: row.idKldi,
                idsLokasi: row.idsLokasi,
                id_referensi: row.id_referensi,
                idSatker: row.idSatker,
                idMetode: row.idMetode,
                idJenisPengadaan: row.idJenisPengadaan,
                pds: row.pds,
                updatedAt: new Date()
            };

            if (existingIds.has(String(row.id))) {
                updatePromises.push(
                    this.prisma.sirupPacket.update({
                        where: { id: String(row.id) },
                        data: packetData
                    })
                );
            } else {
                newPackets.push({
                    ...packetData,
                    createdAt: new Date()
                });
            }
        }

        if (newPackets.length > 0) {
            await this.prisma.sirupPacket.createMany({
                data: newPackets,
                skipDuplicates: true
            });
        }

        if (updatePromises.length > 0) {
            await this.prisma.$transaction(updatePromises);
        }
    }

    private getMonthYearString(): string {
        const date = new Date();
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return `${months[date.getMonth()]} ${date.getFullYear()}`;
    }
}