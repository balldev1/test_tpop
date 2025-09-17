FROM node:20-alpine

WORKDIR /usr/src/app

# copy package.json + install deps
COPY package*.json ./
RUN npm install

# copy source code
COPY . .

COPY .env .
COPY start.sh .

RUN chmod +x start.sh

# prisma generate
RUN npx prisma generate

# build project
RUN npm run build

EXPOSE 3000

# run backend via start.sh
CMD ["./start.sh"]
