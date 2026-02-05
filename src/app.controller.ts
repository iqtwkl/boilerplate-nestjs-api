import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Healthcheck',
    description: 'Healthcheck',
    tags: ['healthcheck']
  })
  healthCheck(): string {
    return this.appService.healthCheck();
  }
}
