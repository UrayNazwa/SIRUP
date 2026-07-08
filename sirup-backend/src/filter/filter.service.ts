import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKeywordDto } from './filter.dto';

@Injectable()
export class FilterService {
    constructor(private prisma: PrismaService) {}

    async findAll() {
        return this.prisma.filterKeyword.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }

    async create(dto: CreateKeywordDto) {
        return this.prisma.filterKeyword.create({
            data: { keyword: dto.keyword },
        });
    }

    async remove(id: number) {
        return this.prisma.filterKeyword.delete({
            where: { id },
        });
    }
}
