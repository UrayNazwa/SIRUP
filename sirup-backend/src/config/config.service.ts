import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateConfigDto } from './config.dto';

@Injectable()
export class ConfigService {
    constructor(private prisma: PrismaService) {}

    async getConfig() {
        let config = await this.prisma.scraperConfig.findUnique({
            where: { id: 1 },
            include: { notificationschedule: true }
        });
        if (!config) {
            config = await this.prisma.scraperConfig.create({
                data: { id: 1 },
                include: { notificationschedule: true }
            });
        }
        const { minPagu, maxPagu, ...rest } = config;
        return {
            ...rest,
            minPagu: Number(minPagu),
            maxPagu: Number(maxPagu)
        };
    }

    async updateConfig(data: UpdateConfigDto) {
    return await this.prisma.scraperConfig.update({
        where: { id: 1 },
        data: {
            minPagu: BigInt(data.minPagu || 0),
            maxPagu: BigInt(data.maxPagu || 0),
            tahunAnggaran: Number(data.tahunAnggaran || 2025),
            telegramToken: (data as any).botToken, 
            telegramChatId: (data as any).telegramChatId,
            isActive: data.isActive
        }
    });
}

    async addSchedule(time: string) {
        return this.prisma.notificationSchedule.create({ data: { configId: 1, time } });
    }

    async removeSchedule(id: number) {
        return this.prisma.notificationSchedule.delete({ where: { id } });
    }
}
