import { Processor, Worker, Job } from 'bullmq';

// conect
const worker = new Worker(
  'tickets',
  async (job: Job) => {
    if (job.name === 'notify') {
      console.log(` Notify Ticket ID=${job.data.ticketId}`);
    }
  },
  // {
  //   connection: {
  //     host: 'localhost',
  //     port: 6379,
  //   },
  {
    connection: {
      host: process.env.REDIS_HOST || 'redis',
      port: Number(process.env.REDIS_PORT) || 6379,
    },
  },
);

// log error
worker.on('failed', (job: any, err) => {
  console.error(`Job ${job.id} failed`, err);
});
