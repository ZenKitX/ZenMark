# ZenMark - 开发规范

## 项目概览

ZenMark 是一个轻量级个人书签管理工具，采用 MIT 许可证开源。

- **技术栈**: Next.js 16 + Prisma 7 + SQLite + NextAuth
- **许可证**: MIT
- **仓库**: https://github.com/h1s97x/ZenMark

## 技术决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 数据库 | SQLite + Prisma | 轻量、零配置、易部署 |
| 认证 | NextAuth.js Credentials | 自托管友好 |
| API | RESTful | 简单直观，便于扩展 |
| 插件系统 | Hook + 事件总线 | 解耦、可复用 |

## 项目结构

```
ZenMark/
├── prisma/
│   └── schema.prisma          # 数据库模型
├── src/
│   ├── app/
│   │   ├── api/               # REST API
│   │   │   ├── auth/         # 认证接口
│   │   │   ├── bookmarks/    # 书签 CRUD
│   │   │   ├── tags/         # 标签管理
│   │   │   └── lists/        # 列表管理
│   │   ├── dashboard/        # 主页面
│   │   ├── login/            # 登录页
│   │   └── register/          # 注册页
│   ├── components/            # React 组件
│   └── lib/
│       ├── auth.ts           # NextAuth 配置
│       ├── prisma.ts         # Prisma 客户端
│       └── plugins/          # 插件系统
└── extensions/
    └── browser/              # 浏览器扩展
```

## 开发命令

```bash
pnpm install          # 安装依赖
pnpm dev              # 开发模式 (端口 5000)
pnpm build            # 生产构建
pnpm db:push          # 推送 Schema 到数据库
pnpm db:generate       # 生成 Prisma Client
pnpm db:studio         # 打开 Prisma Studio
```

## API 设计规范

### 响应格式

```typescript
// 成功
{ "data": {...}, "meta": { page, pageSize, total } }

// 错误
{ "error": "错误信息" }
```

### 认证方式
- 使用 NextAuth.js 的 JWT Session
- 请求头携带 Cookie 或 Authorization Bearer Token

## 插件系统

插件需实现以下接口：

```typescript
interface ZenMarkPlugin {
  id: string;
  name: string;
  version: string;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;
  interceptBookmark?: (bookmark) => bookmark;
}
```

## 代码风格

- 使用 TypeScript strict 模式
- 组件使用 "use client" 标记客户端组件
- API 路由使用 async/await
- 错误处理返回明确的错误信息

## 测试清单

- [ ] 书签 CRUD 操作
- [ ] 标签管理
- [ ] 列表管理
- [ ] 用户认证
- [ ] 导入/导出功能
- [ ] 浏览器扩展
