import { Controller, Get, Post } from '@nestjs/common';
import { ScraperService } from './scraper.service';

@Controller('scraper')
export class ScraperController {
    constructor(private readonly scraperService: ScraperService) {}

    @Get('projects')
    getProjects() {
        return this.scraperService.getProjects();
    }

    @Get('run')
    runNow() {
        return this.scraperService.runScraper();
    }
}
