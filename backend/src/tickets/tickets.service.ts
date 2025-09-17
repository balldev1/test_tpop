import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Status, Priority } from '@prisma/client';
import { ticketQueue } from '../queues/ticket.queue';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  // function create
  async create(data: {
    title: string;
    description: string;
    priority: Priority;
  }) {
    // 1. สร้าง ticket ใน DB
    const ticket = await this.prisma.ticket.create({ data });

    // 2. enqueue job แจ้งเตือน
    await ticketQueue.add(
      'notify',
      { ticketId: ticket.id },
      {
        jobId: `notify:${ticket.id}`,
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
      },
    );

    // enqueue SLA job (delay 15 นาที)
    await ticketQueue.add(
      'sla',
      { ticketId: ticket.id },
      {
        jobId: `sla:${ticket.id}`,
        delay: 15 * 60 * 1000,
      },
    );

    return ticket;
  }

  //   function findall
  async findAll(params: {
    status?: Status;
    priority?: Priority;
    search?: string;
    page?: number | string;
    pageSize?: number | string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    let {
      status,
      priority,
      search,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    // แปลงเป็น number
    const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
    const pageSizeNum =
      typeof pageSize === 'string' ? parseInt(pageSize, 10) : pageSize;

    // ตรวจสอบ sortBy ว่าเป็น column ที่อนุญาต
    const allowedSortBy: Array<keyof Prisma.TicketOrderByWithRelationInput> = [
      'createdAt',
      'title',
      'priority',
      'status',
    ];
    const orderKey: keyof Prisma.TicketOrderByWithRelationInput =
      allowedSortBy.includes(sortBy as any) ? (sortBy as any) : 'createdAt';

    const where: Prisma.TicketWhereInput = {
      AND: [
        status ? { status } : {},
        priority ? { priority } : {},
        search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    };

    const tickets = await this.prisma.ticket.findMany({
      where,
      skip: (pageNum - 1) * pageSizeNum,
      take: pageSizeNum,
      orderBy: { [orderKey]: sortOrder },
    });

    const total = await this.prisma.ticket.count({ where });

    return { data: tickets, total, page: pageNum, pageSize: pageSizeNum };
  }

  //   function find {id}
  async findOne(id: string) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  //   function update
  async update(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      priority: Priority;
      status: Status;
    }>,
  ) {
    try {
      const ticket = await this.prisma.ticket.update({ where: { id }, data });

      // ถ้ามีการเปลี่ยน status เป็น RESOLVED → ลบ SLA job
      if (data.status === 'RESOLVED') {
        const job = await ticketQueue.getJob(`sla:${id}`);
        if (job) await job.remove();
      }

      return ticket;
    } catch {
      throw new NotFoundException('Ticket not found');
    }
  }

  //   function deletet
  async remove(id: string) {
    try {
      return await this.prisma.ticket.delete({ where: { id } });
    } catch {
      throw new NotFoundException('Ticket not found');
    }
  }
}
