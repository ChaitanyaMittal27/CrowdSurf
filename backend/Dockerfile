# 1 base
FROM node:22-alpine AS base
WORKDIR /app

# apparently prisma needs these
RUN apk add --no-cache libc6-compat openssl

# 2 build
FROM base AS build
COPY package.json package-lock.json ./

RUN npm ci --ignore-scripts


COPY . .
RUN npm run build

# 3 app
FROM base AS app
ENV NODE_ENV=production

COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./
COPY ./prisma /app/prisma
COPY prisma.config.ts ./

RUN npm ci --omit=dev --ignore-scripts

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]