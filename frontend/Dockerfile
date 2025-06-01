FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
RUN npm run build && ls -lh /app && ls -lh /app/build && ls -lh /app/.svelte-kit

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/build ./build
COPY --from=builder /app/package*.json ./
ENV NODE_ENV=production
RUN npm install --production
EXPOSE 5173
CMD ["node", "build"]
