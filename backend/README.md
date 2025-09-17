<!-- docker-compose up --build -->
<!-- npm install class-validator class-transformer -->

<!--
ticket
npx nest g module tickets
npx nest g controller tickets --no-spec
npx nest g service tickets --no-spec -->

<!-- POST /tickets → สร้าง
GET /tickets → list + filter/pagination
GET /tickets/:id → อ่าน
PATCH /tickets/:id → อัปเดต
DELETE /tickets/:id → ลบ -->

<!-- redis Queue
npm install bullmq -->

<!-- flow create_ticker [create_notify , create_sla] -> 15 min === reslove delete_sla -> -->
<!-- flow  Queue Metrics Endpoint -> GET /admin/queues/:name/stats-->

<!-- Job Flow ตรวจสอบ
Create Ticket → enqueue notify + sla
Notify job ทำงานทันที
SLA job delay 15 นาที → ตรวจสอบ Ticket status
ถ้า Ticket status = RESOLVED → ลบ SLA job -->

<!-- docker exec -it my_redis redis-cli -->
<!-- KEYS * -->
<!-- HGETALL bull:tickets:notify:cmfnbzxla0000s3wk339uofvu -->

<!--  Queue Metrics Endpoint
Endpoint: GET /admin/queues/:name/stats
คืนค่า: { waiting, active, completed, failed, delayed }
ใช้ BullMQ API (Queue.getJobCounts() หรือ Queue.getJobMetrics())

npx nest g controller queues/queue --no-spec
