// import { Queue } from 'bullmq';

// export const ticketQueue = new Queue('tickets', {
//   connection: {
//     host: 'localhost',
//     port: 6379,
//   },
// });

import { Queue } from 'bullmq';

export const ticketQueue = new Queue('tickets', {
  connection: {
    host: process.env.REDIS_HOST || 'redis',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
});
