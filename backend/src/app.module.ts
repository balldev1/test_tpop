import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { PrismaService } from './prisma/prisma.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TicketsModule } from './tickets/tickets.module';
import { QueueController } from './queues/queue/queue.controller';

@Module({
  imports: [TicketsModule],
  controllers: [AppController, HealthController, QueueController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
