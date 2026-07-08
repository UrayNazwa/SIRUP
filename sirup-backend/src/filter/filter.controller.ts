import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { FilterService } from './filter.service';
import { CreateKeywordDto } from './filter.dto';

@Controller('filter')
export class FilterController {
    constructor(private readonly filterService: FilterService) {}

    @Get()
    findAll() {
        return this.filterService.findAll();
    }

    @Post()
    create(@Body() createKeywordDto: CreateKeywordDto) {
        return this.filterService.create(createKeywordDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.filterService.remove(id);
    }
}
