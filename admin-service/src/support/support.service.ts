import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupportTicket, TicketStatus } from './entities/support-ticket.entity';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(SupportTicket)
    private readonly ticketRepo: Repository<SupportTicket>,
  ) {}

  async getTickets(status?: string, priority?: string, search?: string) {
    const qb = this.ticketRepo.createQueryBuilder('ticket');

    if (status && status !== 'ALL') {
      qb.andWhere('ticket.status = :status', { status });
    }

    if (priority && priority !== 'ALL') {
      qb.andWhere('ticket.priority = :priority', { priority });
    }

    if (search) {
      qb.andWhere(
        '(LOWER(ticket.subject) LIKE :search OR LOWER(ticket.customer_name) LIKE :search OR LOWER(ticket.id) LIKE :search OR LOWER(ticket.booking_reference) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    qb.orderBy('ticket.created_at', 'DESC');
    const items = await qb.getMany();

    // Compute live stats
    const all = await this.ticketRepo.find();
    const openCount = all.filter((t) => t.status === TicketStatus.OPEN || t.status === TicketStatus.IN_PROGRESS).length;
    const resolvedCount = all.filter((t) => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED).length;

    return {
      items,
      total: items.length,
      stats: {
        openTickets: openCount,
        resolvedMonth: resolvedCount,
        avgResponseTime: '3.8 min',
      },
    };
  }

  async getTicketById(id: string) {
    const ticket = await this.ticketRepo.findOne({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async createTicket(data: Partial<SupportTicket>) {
    const count = await this.ticketRepo.count();
    const newId = `TCK-${8100 + count}`;
    const ticket = this.ticketRepo.create({
      id: newId,
      ...data,
      status: data.status || TicketStatus.OPEN,
      priority: data.priority || 'MEDIUM',
    });
    return this.ticketRepo.save(ticket);
  }

  async updateTicket(id: string, updates: Partial<SupportTicket>) {
    const ticket = await this.getTicketById(id);
    Object.assign(ticket, updates);
    return this.ticketRepo.save(ticket);
  }

  async resolveTicket(id: string, resolution_notes?: string) {
    return this.updateTicket(id, {
      status: TicketStatus.RESOLVED,
      resolution_notes: resolution_notes || 'Resolved by admin support staff',
    });
  }
}
