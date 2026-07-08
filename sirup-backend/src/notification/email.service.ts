import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '../config/config.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private transporter;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService
    ) {
        this.initTransporter();
    }

    private initTransporter() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async getSubscribers() {
        return this.prisma.emailSubscriber.findMany({ orderBy: { createdAt: 'desc' } });
    }

    async addSubscriber(email: string) {
        return this.prisma.emailSubscriber.create({ data: { email } });
    }

    async removeSubscriber(id: number) {
        return this.prisma.emailSubscriber.delete({ where: { id } });
    }

    async sendDailyReport() {
        const subscribers = await this.prisma.emailSubscriber.findMany({ where: { isActive: true } });
        if (subscribers.length === 0) return { message: 'No subscribers found' };

        const config = await this.configService.getConfig();
        const keywords = await this.prisma.filterKeyword.findMany();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const whereCondition: any = { createdAt: { gte: today } };
        if (keywords.length > 0) {
            whereCondition.OR = keywords.map(k => ({ namaPaket: { contains: k.keyword } }));
        }

        const min = BigInt(config.minPagu || 0);
        const max = BigInt(config.maxPagu || 0);

        const rawPackets = await this.prisma.sirupPacket.findMany({
            where: whereCondition,
            orderBy: { pagu: 'desc' },
            take: 50
        });

        const packets = rawPackets.filter(p => {
            const val = BigInt(p.pagu);
            if (val < min) return false;
            if (max > 0n && val > max) return false;
            return true;
        });

        if (packets.length === 0) return { message: 'No data to send' };

        const htmlContent = this.generateModernHtml(packets, today);

        this.logger.log(`Sending email report to ${subscribers.length} subscribers...`);

        for (const sub of subscribers) {
            try {
                await this.transporter.sendMail({
                    from: `"SIRUP Notifier" <${process.env.SMTP_USER}>`,
                    to: sub.email,
                    subject: `📦 Laporan Lengkap: ${packets.length} Paket Baru (${today.toLocaleDateString('id-ID')})`,
                    html: htmlContent,
                });
            } catch (e) {
                this.logger.error(`Failed to send email to ${sub.email}: ${e.message}`);
            }
        }

        return { message: `Email sent to ${subscribers.length} recipients` };
    }

    private generateModernHtml(packets: any[], date: Date): string {
        const dateStr = date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

        const itemsHtml = packets.map(p => {
            const paguFormatted = 'Rp ' + Number(p.pagu).toLocaleString('id-ID');
            const link = `https://sirup.inaproc.id/sirup/rup/detailPaketPenyedia2020?idPaket=${p.id}`;

            // Badge Indicators
            let badges = '';
            if (p.isPDN) badges += `<span style="background-color: #dbeafe; color: #1e40af; font-size: 10px; padding: 3px 8px; border-radius: 12px; margin-right: 4px; font-weight: 700; letter-spacing: 0.5px;">PDN</span>`;
            if (p.isUMK) badges += `<span style="background-color: #ffedd5; color: #9a3412; font-size: 10px; padding: 3px 8px; border-radius: 12px; margin-right: 4px; font-weight: 700; letter-spacing: 0.5px;">UMK</span>`;

            return `
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 20px; padding: 0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); overflow: hidden;">
                <div style="background-color: #f8fafc; padding: 10px 20px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-family: monospace; font-size: 12px; color: #64748b; font-weight: 600;">ID: ${p.id}</span>
                    <div>${badges}</div>
                </div>

                <div style="padding: 20px;">
                    <h3 style="margin: 0 0 16px 0; color: #1e293b; font-size: 16px; line-height: 1.5; font-weight: 700;">
                        ${p.namaPaket}
                    </h3>

                    <table style="width: 100%; font-size: 13px; color: #475569; border-collapse: collapse;">
                        <tr>
                            <td style="padding-bottom: 12px; width: 50%; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Instansi (KLDI)</div>
                                <div style="color: #334155;">${p.kldi || '-'}</div>
                            </td>
                            <td style="padding-bottom: 12px; width: 50%; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Satuan Kerja</div>
                                <div style="color: #334155;">${p.satuanKerja || '-'}</div>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding-bottom: 12px; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Lokasi</div>
                                <div style="color: #334155;">${p.lokasi || '-'}</div>
                            </td>
                            <td style="padding-bottom: 12px; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Metode</div>
                                <div style="color: #334155;">${p.metode || '-'}</div>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding-bottom: 12px; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Jenis Pengadaan</div>
                                <div style="color: #334155;">${p.jenisPengadaan || '-'}</div>
                            </td>
                            <td style="padding-bottom: 12px; vertical-align: top;">
                                <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8; font-weight: 600; margin-bottom: 2px;">Jadwal Pemilihan</div>
                                <div style="color: #334155;">${p.pemilihan || '-'}</div>
                            </td>
                        </tr>
                    </table>

                    <div style="border-top: 1px dashed #cbd5e1; margin: 16px 0;"></div>
                    
                    <div style="display: flex; justify-content: space-between; align-items: flex-end;">
                        <div>
                            <div style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 600;">
                                Nilai Pagu <span style="background-color: #f1f5f9; padding: 2px 4px; border-radius: 4px; font-weight: normal; color: #475569;">${p.sumberDana || 'Non-APBN'}</span>
                            </div>
                            <div style="margin-top: 4px; color: #059669; font-weight: 800; font-size: 18px; font-family: monospace;">${paguFormatted}</div>
                        </div>
                        <a href="${link}" target="_blank" style="background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: 600; display: inline-block; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2);">
                            Lihat Detail &rarr;
                        </a>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Laporan Harian SIRUP</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 40px 0; color: #334155;">
            <div style="max-width: 640px; margin: 0 auto; padding: 0 20px;">
                
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="margin: 0; color: #1e293b; font-size: 26px; letter-spacing: -0.5px;">Laporan Harian SIRUP</h1>
                    <p style="margin: 8px 0 0 0; color: #64748b; font-size: 16px;">${dateStr}</p>
                </div>

                <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; margin-bottom: 30px; border-radius: 4px;">
                    <p style="margin: 0; color: #1e40af; font-size: 14px;">
                        <strong>Ringkasan:</strong> Ditemukan <span style="background-color: #ffffff; padding: 2px 6px; border-radius: 4px; font-weight: bold; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">${packets.length}</span> paket baru yang sesuai dengan kriteria pencarian Anda hari ini.
                    </p>
                </div>

                <div>
                    ${itemsHtml}
                </div>

                <div style="text-align: center; margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 30px;">
                    <p style="margin: 0; color: #94a3b8; font-size: 13px;">
                        Sistem Notifikasi SIRUP Otomatis
                    </p>
                    <p style="margin: 6px 0 0 0; color: #cbd5e1; font-size: 11px;">
                        Jika Anda tidak ingin menerima email ini lagi, silakan hubungi administrator.
                    </p>
                </div>

            </div>
        </body>
        </html>
        `;
    }
}
