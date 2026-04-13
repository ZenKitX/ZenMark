# ZenMark - 个人书签管理器

## 项目概述

| 项目名称 | ZenMark |
|---------|---------|
| 项目定位 | 轻量级个人书签管理工具 |
| 许可证 | **MIT License** |
| 设计理念 | 简单、高效、可扩展 |
| 核心价值 | 打造属于自己的书签管理体验 |

---

## 一、设计原则

### 1.1 完全自主开发

**重要声明**: ZenMark 是从零开始设计的全新项目，不移植任何 Karakeep (AGPL-3.0) 的代码或架构。

- 数据库设计: 自主设计，不参考原项目 Schema
- API 设计: 自主设计 RESTful API
- 前端实现: 自主实现 UI 组件
- 创意功能: 原创设计并插件化

### 1.2 核心技术选型

| 组件 | 技术选型 | 理由 |
|------|---------|------|
| 前端框架 | Next.js 16 (App Router) | React 生态成熟 |
| 编程语言 | TypeScript 5 | 类型安全 |
| UI 框架 | Tailwind CSS + shadcn/ui | 快速开发 |
| 数据库 | SQLite + Prisma | 轻量、易部署 |
| 认证 | NextAuth.js | 安全成熟 |
| 浏览器扩展 | Manifest V3 | 现代标准 |
| 许可证 | **MIT** | 宽松开源 |

### 1.3 项目名称由来

**ZenMark** = **Zen** (禅) + **Mark** (书签)
- 寓意: 书签管理如禅意般宁静有序
- 发音: /ˈzenmɑːrk/
- Logo: 简约的"M"变形，融入书签元素

---

## 二、功能规划

### 2.1 核心功能 (MVP)

```
📌 基础书签管理
├── 创建书签 (链接/文本)
├── 查看书签列表 (卡片/列表视图)
├── 编辑书签 (标题、描述、笔记)
├── 删除书签 (支持批量)
└── 收藏/归档

🔖 标签系统
├── 创建/编辑/删除标签
├── 标签颜色自定义
├── 快速添加标签
└── 按标签筛选

📁 列表管理
├── 创建收藏夹
├── 书签归类
└── 列表内排序

🔍 搜索功能
├── 标题搜索
├── 笔记全文搜索
└── 多条件筛选

🌐 浏览器扩展
├── 快速保存当前页面
├── 快捷键支持
├── 右键菜单保存
└── 基础书签管理
```

### 2.2 创意插件功能 (Plugin System)

创意功能设计为**可插拔模块**，用户可按需启用/禁用。

```
🎨 插件市场
├── 创意一: 时间线视图 (Timeline)
├── 创意二: 快捷笔记 (QuickNote)
├── 创意三: 阅读彩虹 (ReadingRainbow)
├── 创意四: 知识卡片 (KnowledgeCard)
├── 创意五: 智能提醒 (SmartReminder)
├── 创意六: 标签星座图 (TagConstellation)
└── 创意七: 成就系统 (Achievements)
```

---

## 三、插件化架构设计

### 3.1 架构概览

```
┌─────────────────────────────────────────────────────────────────┐
│                        ZenMark 架构                              │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                     核心层 (Core)                          │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │  │
│  │  │  用户    │  │  书签    │  │  标签    │  │  列表    │        │  │
│  │  │  系统    │  │  CRUD   │  │  系统    │  │  管理    │        │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    插件系统 (Plugin System)                  │  │
│  │                                                            │  │
│  │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │  │
│  │   │ Timeline │  │QuickNote │  │ Reading  │  │  Card    │   │  │
│  │   │ Plugin   │  │ Plugin   │  │  Plugin  │  │  Plugin  │   │  │
│  │   └──────────┘  └──────────┘  └──────────┘  └──────────┘   │  │
│  │                                                            │  │
│  │   ┌──────────┐  ┌──────────┐  ┌──────────┐                 │  │
│  │   │ Reminder │  │ Constell │  │ Achieve  │     ...         │  │
│  │   │ Plugin   │  │ Plugin   │  │ Plugin   │                 │  │
│  │   └──────────┘  └──────────┘  └──────────┘                 │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   扩展层 (Extension)                        │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │              浏览器扩展 (Manifest V3)                  │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 插件接口定义

```typescript
// 插件标准接口
interface ZenMarkPlugin {
  // 插件标识
  id: string;           // 唯一 ID
  name: string;         // 显示名称
  version: string;      // 版本号
  description: string;  // 描述

  // 生命周期
  onInstall?: () => Promise<void>;      // 安装时
  onUninstall?: () => Promise<void>;    // 卸载时
  onEnable?: () => Promise<void>;       // 启用时
  onDisable?: () => Promise<void>;      // 禁用时

  // 功能入口
  renderWidget?: (container: HTMLElement) => void;  // 渲染小组件
  registerShortcut?: (shortcut: string) => void;    // 注册快捷键
  interceptBookmark?: (bookmark: Bookmark) => Bookmark;  // 拦截书签
}

// 插件市场
interface PluginStore {
  plugins: ZenMarkPlugin[];
  install: (pluginId: string) => Promise<void>;
  uninstall: (pluginId: string) => Promise<void>;
  enable: (pluginId: string) => Promise<void>;
  disable: (pluginId: string) => Promise<void>;
}
```

### 3.3 插件存储结构

```typescript
// 数据库: 插件配置
model PluginConfig {
  id          String   @id @default(cuid())
  pluginId    String   // 插件 ID
  enabled     Boolean  @default(false)
  settings    String?  // JSON 配置
  userId      String
  user        User     @relation(...)
  
  @@unique([userId, pluginId])
}
```

### 3.4 各插件模块设计

#### 插件一: 时间线视图 (Timeline)

```typescript
// Plugin ID: 'zenmark-timeline'
interface TimelinePlugin extends ZenMarkPlugin {
  id: 'zenmark-timeline';
  name: '时间线视图';
  description: '以时间轴形式展示书签';
  
  // 配置选项
  settings: {
    groupBy: 'day' | 'week' | 'month';
    sortOrder: 'asc' | 'desc';
  };
}

// 数据依赖
const timelineDependencies = {
  reads: ['bookmarks', 'tags'],
  writes: [],
  events: ['bookmark.created', 'bookmark.deleted']
};
```

#### 插件二: 快捷笔记 (QuickNote)

```typescript
// Plugin ID: 'zenmark-quicknote'
interface QuickNotePlugin extends ZenMarkPlugin {
  id: 'zenmark-quicknote';
  name: '快捷笔记';
  description: '一键保存页面关键信息';
  
  settings: {
    autoFillTitle: boolean;
    autoFillUrl: boolean;
    quickTagShortcut: string;
  };
}
```

#### 插件三: 阅读彩虹 (ReadingRainbow)

```typescript
// Plugin ID: 'zenmark-reading-rainbow'
interface ReadingRainbowPlugin extends ZenMarkPlugin {
  id: 'zenmark-reading-rainbow';
  name: '阅读彩虹';
  description: '用颜色追踪阅读状态';
  
  settings: {
    statuses: {
      unread: { color: string; label: string };
      reading: { color: string; label: string };
      completed: { color: string; label: string };
    };
    autoDetect: boolean;
  };
}

// 扩展书签状态
model Bookmark {
  // ... 原有字段
  readingStatus String?  // 'unread' | 'reading' | 'completed'
}
```

#### 插件四: 知识卡片 (KnowledgeCard)

```typescript
// Plugin ID: 'zenmark-knowledge-card'
interface KnowledgeCardPlugin extends ZenMarkPlugin {
  id: 'zenmark-knowledge-card';
  name: '知识卡片';
  description: '精美的书签卡片展示';
  
  settings: {
    template: 'default' | 'minimal' | 'image-heavy';
    showTags: boolean;
    showStats: boolean;
  };
}
```

#### 插件五: 智能提醒 (SmartReminder)

```typescript
// Plugin ID: 'zenmark-reminder'
interface ReminderPlugin extends ZenMarkPlugin {
  id: 'zenmark-reminder';
  name: '智能提醒';
  description: '定期提醒阅读重要书签';
  
  settings: {
    intervals: number[];  // [7, 30, 90] 天
    notifyMethod: 'email' | 'inApp';
  };
}

// 新增提醒表
model Reminder {
  id          String   @id
  bookmarkId  String
  bookmark    Bookmark @relation(...)
  interval    Int      // 天数
  lastNotified DateTime?
  nextNotify  DateTime
  enabled     Boolean  @default(true)
}
```

#### 插件六: 标签星座图 (TagConstellation)

```typescript
// Plugin ID: 'zenmark-constellation'
interface ConstellationPlugin extends ZenMarkPlugin {
  id: 'zenmark-constellation';
  name: '标签星座图';
  description: '可视化标签关系网络';
  
  settings: {
    minCoOccurrence: number;  // 最小共现次数
    layout: 'force' | 'radial';
  };
}

// 需要计算标签共现矩阵
interface TagNetwork {
  nodes: { id: string; name: string; count: number }[];
  links: { source: string; target: string; weight: number }[];
}
```

#### 插件七: 成就系统 (Achievements)

```typescript
// Plugin ID: 'zenmark-achievements'
interface AchievementsPlugin extends ZenMarkPlugin {
  id: 'zenmark-achievements';
  name: '成就系统';
  description: '书签收集游戏化';
  
  settings: {
    showNotifications: boolean;
  };
}

// 成就定义
const achievements = [
  { id: 'first-bookmark', name: '初出茅庐', desc: '保存第一个书签', icon: '🌱' },
  { id: 'bookmark-10', name: '小有积累', desc: '保存10个书签', icon: '📚' },
  { id: 'bookmark-100', name: '知识渊博', desc: '保存100个书签', icon: '🏆' },
  { id: 'streak-7', name: '坚持一周', desc: '连续7天保存书签', icon: '🔥' },
  { id: 'tag-master', name: '标签大师', desc: '创建20个标签', icon: '🏅' },
  // ... 更多成就
];

// 用户成就记录
model UserAchievement {
  id            String   @id
  userId        String
  achievementId String
  unlockedAt    DateTime @default(now())
  
  @@unique([userId, achievementId])
}
```

### 3.5 插件安装流程

```
用户操作
    │
    ▼
┌─────────────────────────────────────────┐
│  1. 从插件市场选择插件                    │
│     或导入插件包 (.zenmark 文件)          │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  2. 验证插件签名                         │
│     检查 plugin.json 完整性               │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  3. 执行 onInstall 钩子                  │
│     - 创建必要数据库表                    │
│     - 初始化配置                         │
│     - 注册事件监听                        │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  4. 启用插件                             │
│     - 调用 onEnable                      │
│     - 渲染 UI 组件                       │
│     - 挂载快捷键                         │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  5. 插件就绪                             │
│     显示"已安装"状态                      │
└─────────────────────────────────────────┘
```

---

## 四、数据库设计 (原创)

### 4.1 ER 图

```
┌──────────────┐       ┌──────────────┐
│    User      │       │    Tag       │
├──────────────┤       ├──────────────┤
│ id           │       │ id           │
│ email        │       │ name         │
│ name         │       │ color        │
│ password     │       │ userId (FK)  │
│ createdAt    │       │ createdAt    │
└──────┬───────┘       └──────┬───────┘
       │                      │
       │         ┌────────────┘
       │         │
       ▼         ▼
┌──────────────────────────────────────────┐
│               Bookmark                    │
├──────────────────────────────────────────┤
│ id                                       │
│ type (link/text)                         │
│ url                                      │
│ title                                    │
│ description                              │
│ content                                  │
│ imageUrl                                 │
│ note                                     │
│ archived                                 │
│ favourited                               │
│ userId (FK)                             │
│ createdAt                                │
│ modifiedAt                               │
└──────────────────────────────────────────┘
       │
       │         ┌────────────┐
       │         │    List    │
       └────────>├──────────────┤
       │         │ id          │
       │         │ name        │
       │         │ icon        │
       │         │ userId (FK) │
       │         │ createdAt   │
       │         └──────────────┘
       │
       ▼
┌──────────────┐       ┌──────────────┐
│ BookmarkTag  │       │ BookmarkList │
├──────────────┤       ├──────────────┤
│ bookmarkId   │       │ bookmarkId   │
│ tagId        │       │ listId       │
│ createdAt    │       │ addedAt      │
└──────────────┘       └──────────────┘
```

### 4.2 Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String
  image     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  bookmarks     Bookmark[]
  tags          Tag[]
  lists         List[]
  pluginConfigs PluginConfig[]
  achievements  UserAchievement[]
}

model Bookmark {
  id          String   @id @default(cuid())
  type        String   // 'link' | 'text'
  url         String?
  title       String
  description String?
  content     String?  // For text notes
  imageUrl    String?
  favicon     String?
  note        String?
  archived    Boolean  @default(false)
  favourited  Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  tags        BookmarkTag[]
  lists       BookmarkList[]
}

model Tag {
  id        String   @id @default(cuid())
  name      String
  color     String   @default("#6366f1")
  createdAt DateTime @default(now())

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  bookmarks BookmarkTag[]

  @@unique([userId, name])
}

model BookmarkTag {
  bookmarkId String
  tagId      String
  createdAt  DateTime @default(now())

  bookmark Bookmark @relation(fields: [bookmarkId], references: [id], onDelete: Cascade)
  tag      Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([bookmarkId, tagId])
}

model List {
  id          String   @id @default(cuid())
  name        String
  description String?
  icon        String   @default("bookmark")
  createdAt   DateTime @default(now())

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  bookmarks BookmarkList[]
}

model BookmarkList {
  bookmarkId String
  listId     String
  addedAt    DateTime @default(now())

  bookmark Bookmark @relation(fields: [bookmarkId], references: [id], onDelete: Cascade)
  list     List    @relation(fields: [listId], references: [id], onDelete: Cascade)

  @@id([bookmarkId, listId])
}

model PluginConfig {
  id       String  @id @default(cuid())
  pluginId String
  enabled  Boolean @default(false)
  settings String? // JSON

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, pluginId])
}

model UserAchievement {
  id            String   @id @default(cuid())
  achievementId String
  unlockedAt    DateTime @default(now())

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, achievementId])
}
```

---

## 五、API 设计 (原创)

### 5.1 RESTful API

```
认证
POST   /api/auth/register     注册
POST   /api/auth/login        登录
POST   /api/auth/logout       登出
GET    /api/auth/me           当前用户

书签
GET    /api/bookmarks         列表 (分页、筛选)
POST   /api/bookmarks         创建
GET    /api/bookmarks/:id     详情
PATCH  /api/bookmarks/:id     更新
DELETE /api/bookmarks/:id     删除
POST   /api/bookmarks/batch   批量操作

标签
GET    /api/tags              列表
POST   /api/tags              创建
PATCH  /api/tags/:id          更新
DELETE /api/tags/:id          删除

列表
GET    /api/lists              列表
POST   /api/lists              创建
PATCH  /api/lists/:id          更新
DELETE /api/lists/:id          删除

插件
GET    /api/plugins            可用插件列表
GET    /api/plugins/installed  已安装插件
POST   /api/plugins/:id/install   安装
POST   /api/plugins/:id/uninstall 卸载
PATCH  /api/plugins/:id/config    更新配置

导入导出
POST   /api/import             导入
GET    /api/export             导出
```

### 5.2 API 响应格式

```typescript
// 统一响应格式
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: {
    page: number;
    pageSize: number;
    total: number;
  };
}

// 示例: 获取书签列表
GET /api/bookmarks?page=1&pageSize=20&tag=frontend
{
  "success": true,
  "data": [
    {
      "id": "clx123",
      "title": "React Best Practices",
      "url": "https://example.com/react",
      "tags": [
        { "id": "tag1", "name": "frontend", "color": "#f59e0b" }
      ],
      "favourited": false,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 156
  }
}
```

---

## 六、许可证声明

```
MIT License

Copyright (c) 2024 ZenMark

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 七、与 Karakeep 的区别

| 方面 | Karakeep | ZenMark |
|------|----------|---------|
| **许可证** | AGPL-3.0 | **MIT** |
| **代码来源** | 开源移植 | **完全自主开发** |
| **架构复杂度** | 高 (tRPC, Workers, Queue) | 低 (REST + 简化的 Cron) |
| **AI 功能** | 内置 (OpenAI/Ollama) | **插件化 (可选)** |
| **RSS 订阅** | 内置 | **不包含** |
| **页面存档** | 内置 (Monolith) | **不包含** |
| **移动端** | React Native App | **不包含** |
| **插件系统** | 无 | **核心特性** |
| **创意功能** | 无 | **7个原创插件** |
| **部署难度** | 复杂 (多服务) | **简单 (单容器)** |

---

*文档版本: v2.0*
*项目名称: ZenMark*
*许可证: MIT*
