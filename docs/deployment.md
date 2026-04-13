# 部署指南

## 环境要求

- Node.js 20+
- pnpm 8+

## 本地部署

### 1. 克隆项目

```bash
git clone https://github.com/h1s97x/ZenMark.git
cd ZenMark
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env`:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key-here"
AUTH_URL="https://your-domain.com"
```

生成 AUTH_SECRET:
```bash
openssl rand -base64 32
```

### 4. 初始化数据库

```bash
pnpm db:push
```

### 5. 构建和启动

```bash
# 开发模式
pnpm dev

# 生产模式
pnpm build
pnpm start
```

## Docker 部署

### Dockerfile

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

### 构建和运行

```bash
docker build -t zenmark .
docker run -d -p 3000:3000 \
  -e DATABASE_URL="file:./data/dev.db" \
  -e AUTH_SECRET="your-secret" \
  -e AUTH_URL="https://your-domain.com" \
  -v ./data:/app/data \
  zenmark
```

## Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:./data/dev.db
      - AUTH_SECRET=your-secret-key
      - AUTH_URL=https://your-domain.com
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

启动:
```bash
docker-compose up -d
```

## Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 迁移数据

### 备份

```bash
cp prisma/dev.db prisma/dev.db.backup
```

### 恢复

```bash
cp prisma/dev.db.backup prisma/dev.db
```

## 更新

```bash
git pull origin main
pnpm install
pnpm build
pnpm start
```
