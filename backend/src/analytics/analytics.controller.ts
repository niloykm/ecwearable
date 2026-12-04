import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AdminAuthGuard } from '../auth/admin-auth.guard';

@UseGuards(AdminAuthGuard)
@Controller('api/admin/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  getMetrics() {
    return this.analyticsService.getExecutiveMetrics();
  }
}
