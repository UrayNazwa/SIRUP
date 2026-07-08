import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) {}

    async getStats() {
        const totalPackets = await this.prisma.sirupPacket.count();
        const totalKeywords = await this.prisma.filterKeyword.count();
        const config = await this.prisma.scraperConfig.findUnique({ where: { id: 1 } });

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const totalToday = await this.prisma.sirupPacket.count({
            where: { createdAt: { gte: today } }
        });

        const byType = await this.prisma.sirupPacket.groupBy({
            by: ['jenisPengadaan'],
            _count: { jenisPengadaan: true },
            orderBy: { _count: { jenisPengadaan: 'desc' } },
            take: 5
        });

        const recentPackets = await this.prisma.sirupPacket.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' }
        });

        return {
            totalPackets,
            totalKeywords,
            totalToday,
            lastRun: config?.lastRun,
            byType,
            recentPackets
        };
    }
}
