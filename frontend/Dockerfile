# 1 builder
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# 2 app server
FROM nginx:alpine AS app

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
