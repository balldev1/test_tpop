# Dockerfile (frontend)
FROM node:20-alpine

WORKDIR /usr/src/app

# copy package.json และ lock file แล้วติดตั้ง dependencies
COPY package*.json ./
RUN npm install

# copy source code ทั้งหมด
COPY . .

# build production
RUN npm run build

# expose port Next.js
EXPOSE 3001

# run Next.js server
CMD ["npm", "start"]
