# build docker

docker-compose up --build

# backend nest.js

http://localhost:3000

# frontend nextjs

http://localhost:3001/tickets

# env backend

DATABASE_URL="postgresql://postgres:postgres@postgres:5432/tpop"
REDIS_HOST=redis
REDIS_PORT=6379
DB_HOST=postgres
DB_PORT=5432

# env frontend

NEXT_PUBLIC_API_URL=http://localhost:3000
PORT=3001
