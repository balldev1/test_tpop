#!/bin/sh
# รอ database
until nc -z -v -w30 $DB_HOST $DB_PORT
do
  echo "Waiting for database..."
  sleep 1
done

# migrate db
npx prisma db push

# start backend
node dist/main.js
