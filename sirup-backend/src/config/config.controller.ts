import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ConfigService } from './config.service';
import { AddScheduleDto, UpdateConfigDto } from './config.dto';

@Controller('config')
export class ConfigController {
    constructor(private readonly configService: ConfigService) {}

    @Get()
    getConfig() {
        return this.configService.getConfig();
    }

    @Put()
    updateConfig(@Body() data: UpdateConfigDto) {
        return this.configService.updateConfig(data);
    }

    @Post('schedules')
    addSchedule(@Body() body: AddScheduleDto) {
        return this.configService.addSchedule(body.time);
    }

    @Delete('schedules/:id')
    removeSchedule(@Param('id', ParseIntPipe) id: number) {
        return this.configService.removeSchedule(id);
    }
}
