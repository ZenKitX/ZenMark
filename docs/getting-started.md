# ZenMark 文档

欢迎使用 ZenMark！这是一份帮助你快速上手的文档。

## 快速开始

### 安装

```bash
git clone https://github.com/h1s97x/ZenMark.git
cd ZenMark
pnpm install
```

### 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置 `AUTH_SECRET`：

```bash
# 生成密钥
openssl rand -base64 32
```

### 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:3000

### 数据库初始化

首次运行会自动创建 SQLite 数据库。

如需手动初始化：

```bash
pnpm db:push
```

## 功能概览

### 书签管理
- 创建链接或文本书签
- 添加笔记和标签
- 收藏和归档
- 搜索和筛选

### 标签系统
- 创建带颜色的标签
- 快速添加标签
- 按标签筛选

### 列表管理
- 创建收藏夹
- 组织书签到列表

### 浏览器扩展
- 一键保存当前页面
- 快捷键支持
- 右键菜单保存

## 部署

### Docker 部署

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
EXPOSE 3000
CMD ["pnpm", "start"]
```

### 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DATABASE_URL` | 数据库路径 | `file:./dev.db` |
| `AUTH_SECRET` | NextAuth 密钥 | - |
| `AUTH_URL` | 网站 URL | `http://localhost:3000` |

## 常见问题

### Q: 如何导入 Chrome 书签？
A: 在设置页面选择"导入书签"，上传 Chrome 导出的 HTML 文件。

### Q: 数据存储在哪里？
A: 默认存储在 `prisma/dev.db` SQLite 文件中。

### Q: 支持多用户吗？
A: 是的，每个用户有独立的数据空间。
