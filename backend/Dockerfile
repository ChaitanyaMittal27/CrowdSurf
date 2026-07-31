FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --ignore-scripts

COPY . .
RUN npx prisma generate --generator client

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npm run dev"]
