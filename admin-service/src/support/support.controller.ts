import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SupportService } from './support.service';

@Controller('api/v1/admin/support')
@UseGuards(AuthGuard('jwt'))
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get('tickets')
  async getTickets(
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
  ) {
    return this.supportService.getTickets(status, priority, search);
  }

  @Get('tickets/:id')
  async getTicket(@Param('id') id: string) {
    return this.supportService.getTicketById(id);
  }

  @Post('tickets')
  async createTicket(@Body() body: any) {
    return this.supportService.createTicket(body);
  }

  @Patch('tickets/:id')
  async updateTicket(@Param('id') id: string, @Body() body: any) {
    return this.supportService.updateTicket(id, body);
  }

  @Post('tickets/:id/resolve')
  async resolveTicket(@Param('id') id: string, @Body() body: { notes?: string }) {
    return this.supportService.resolveTicket(id, body.notes);
  }
}
