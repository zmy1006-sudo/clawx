# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage with nginx
FROM node:22-alpine AS production

WORKDIR /app

# Install nginx
RUN apk add --no-cache nginx

# Copy build output
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Nginx config for Next.js
RUN echo 'server { \
  listen 3000; \
  server_name _; \
  root /app; \
  index index.html; \
  error_page 404 /404.html; \
  location /_next/static { \
    alias /app/.next/static; \
    add_header Cache-Control "public, max-age=31536000, immutable"; \
  } \
  location / { \
    try_files $uri $uri/ /index.html; \
  } \
}' > /etc/nginx/http.d/default.conf

EXPOSE 3000

CMD ["sh", "-c", "node node_modules/next/dist/bin/next start -p 3000"]
