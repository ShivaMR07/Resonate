FROM node:20-alpine AS frontend

WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

COPY --from=frontend /app/client/dist ./client/dist

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "server.js"]
