import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import buildSqlFromConditions from './utils/condition-to-sql';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return this.appService.getHello();
  }

  @Post('query-from-conditions')
  queryFromConditions(@Body() body: { conditions: any[] }) {
    const conditions = Array.isArray(body?.conditions) ? body.conditions : [];
    // Build parameterized SQL WHERE clause
    const { sql, params } = buildSqlFromConditions(conditions as any);
    // In a real app we'd map UI field names to safe column names and execute
    // the parameterized query against DB. For now return SQL & params for review.
    return { sql, params };
  }
}
