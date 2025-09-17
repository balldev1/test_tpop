import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ticketQueue } from '../ticket.queue';

@Controller('admin/queues')
export class QueueController {
  constructor() {}

  @Get(':name/stats')
  async getQueueStats(@Param('name') name: string) {
    let queue: Queue;

    // เลือก queue ตามชื่อ
    if (name === 'tickets') queue = ticketQueue;
    else throw new NotFoundException('Queue not found');

    // ดึงจำนวน job ตามสถานะ
    const counts = await queue.getJobCounts(); // { waiting, active, completed, failed, delayed }

    return counts;
  }
}
