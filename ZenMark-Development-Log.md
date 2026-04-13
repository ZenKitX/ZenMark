# ZenMark 开发过程文档

> 记录 ZenMark 书签管理器从零到一的全过程

---

## 目录

- [开发日志](#开发日志)
- [技术决策记录](#技术决策记录)
- [问题与解决方案](#问题与解决方案)
- [里程碑](#里程碑)

---

## 开发日志

### 2024-01-15 | Day 1 | 项目初始化与核心架构

**今日完成**:
- [x] Next.js 项目初始化
- [x] Prisma + SQLite 数据库配置
- [x] 完整的数据库 Schema 设计
- [x] NextAuth 认证系统
- [x] 书签 CRUD API
- [x] 标签管理 API
- [x] 列表管理 API
- [x] 前端登录/注册页面
- [x] 前端仪表板页面
- [x] 浏览器扩展基础结构
- [x] 插件系统核心代码

**遇到的问题**:
1. Prisma 7 配置变更 - 需要单独的 prisma.config.ts
2. 浏览器扩展图标生成

**解决方案**:
1. 创建 prisma.config.ts 并移除 schema.prisma 中的 url 配置
2. 使用 Node.js 脚本生成简单的 PNG 图标

**技术笔记**:
```
项目结构:
zenmark/
├── prisma/
│   └── schema.prisma      # 数据库模型
├── src/
│   ├── app/
│   │   ├── api/           # REST API
│   │   │   ├── auth/      # 认证 API
│   │   │   ├── bookmarks/  # 书签 API
│   │   │   ├── tags/      # 标签 API
│   │   │   └── lists/     # 列表 API
│   │   ├── dashboard/     # 主页面
│   │   ├── login/        # 登录页
│   │   └── register/     # 注册页
│   └── lib/
│       ├── auth.ts        # NextAuth 配置
│       ├── prisma.ts     # Prisma 客户端
│       └── plugins/      # 插件系统
└── extensions/
    └── browser/          # 浏览器扩展
```

**明日计划**:
- [ ] 测试 API 接口
- [ ] 完善前端界面
- [ ] 开发更多插件
- [ ] 添加导入/导出功能

---

### 2024-01-14 | Day 0 | 项目启动

**今日完成**:
- [x] 确定项目名称: **ZenMark** (MIT 协议)
- [x] 调研参考: Karakeep 开源书签管理器
- [x] 确定设计原则: 完全自主开发，不移植任何代码
- [x] 输出调研报告
- [x] 输出简化方案与创意建议

**技术决策**:
| 决策项 | 选择 | 理由 |
|--------|------|------|
| 项目名称 | ZenMark | 体现禅意书签管理 |
| 许可证 | MIT | 宽松开源，便于传播 |
| 代码原创 | 100% | 不引用 Karakeep 代码 |
| 创意功能 | 插件化 | 可复用、可扩展 |

---

## 技术决策记录

### ADR-001: 项目名称选择

**日期**: 2024-01-14
**状态**: ✅ 已通过

**决策**: ZenMark
**理由**:
- 简短易记
- 体现"有序、宁静"的管理理念
- 可注册商标

---

### ADR-002: 许可证选择

**日期**: 2024-01-14
**状态**: ✅ 已通过

**决策**: MIT
**理由**:
- 最宽松的许可证之一
- 便于他人基于此项目二次开发
- 与 Karakeep 明确区分 (AGPL vs MIT)

---

### ADR-003: 数据库选型

**日期**: 2024-01-15
**状态**: ✅ 已通过

**决策**: SQLite + Prisma ORM
**理由**:
- 单文件数据库，部署简单
- Prisma ORM 类型安全
- 够用即可，不过度设计

---

### ADR-004: 插件架构设计

**日期**: 2024-01-15
**状态**: ✅ 已通过

**决策**: 事件总线 + Hooks 模式
**理由**:
- 支持生命周期钩子 (onInstall, onEnable, onDisable)
- 支持书签拦截 (interceptBookmark)
- 支持事件通知 (onBookmarkCreated, onBookmarkUpdated)

---

## 问题与解决方案

### Q1: Prisma 7 配置问题

**问题描述**:
运行 `prisma migrate dev` 时报错，提示需要配置文件。

**解决方案**:
Prisma 7 需要单独的配置文件 `prisma.config.ts`，并从 `schema.prisma` 中移除 `url` 配置。

```typescript
// prisma.config.ts
export default defineConfig({
  earlyAccess: true,
  schema: "./prisma/schema.prisma",
});
```

---

### Q2: 如何确保代码完全原创?

**解决方案**:
1. 只参考其功能列表和用户体验设计
2. 数据库 schema 完全自主设计
3. API 设计采用 RESTful 风格
4. 前端组件自行实现

---

## 里程碑

### M1: 项目初始化 ✅
- [x] Next.js 项目初始化
- [x] Prisma + SQLite 配置
- [x] 基础目录结构
- [x] 认证系统
- [x] 基础 API 路由

### M2: 核心功能开发 ✅
- [x] 书签 CRUD
- [x] 标签系统
- [x] 列表管理
- [x] 前端仪表板

### M3: 浏览器扩展开发 🚧
- [x] Manifest V3 配置
- [x] Popup 界面
- [x] Background Script
- [ ] 与 Web App API 对接 (已完成基础)

### M4: 插件系统开发 🚧
- [x] 插件核心接口
- [x] 插件注册表
- [ ] 插件市场 UI
- [ ] 插件安装/卸载逻辑

### M5: 创意插件开发
- [ ] Timeline 时间线
- [ ] QuickNote 快捷笔记
- [x] ReadingRainbow 阅读彩虹
- [ ] KnowledgeCard 知识卡片
- [ ] SmartReminder 智能提醒
- [ ] TagConstellation 星座图
- [ ] Achievements 成就系统

### M6: 测试与部署
- [ ] 单元测试
- [ ] E2E 测试
- [ ] Docker 容器化
- [ ] 部署文档

---

## 资源链接

### 参考项目 (仅参考，非代码移植)
- [Karakeep](https://github.com/karakeep-app/karakeep) - 功能参考
- [Pocket](https://getpocket.com) - 产品参考
- [Notion](https://notion.so) - 设计参考

### 学习资源
- [Next.js 文档](https://nextjs.org/docs)
- [Prisma 文档](https://prisma.io/docs)
- [Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)

---

## 开发统计

```
代码统计 (Day 1):
- 新增文件: 25+
- API 路由: 8
- 前端页面: 4
- 插件系统: 核心完成
```

---

*文档将持续更新*
