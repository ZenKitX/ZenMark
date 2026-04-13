# 插件系统

ZenMark 采用插件化架构，允许扩展功能而不污染核心代码。

## 插件接口

```typescript
interface ZenMarkPlugin {
  // 必需字段
  id: string;           // 唯一标识
  name: string;         // 显示名称
  version: string;      // 版本号
  description: string;  // 描述

  // 可选配置
  settings?: Record<string, unknown>;

  // 生命周期
  onInstall?: () => Promise<void>;
  onUninstall?: () => Promise<void>;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;

  // 功能
  renderWidget?: (container: HTMLElement) => void;
  interceptBookmark?: (bookmark: PluginBookmark) => PluginBookmark;
  onBookmarkCreated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkUpdated?: (bookmark: PluginBookmark) => Promise<void>;
  onBookmarkDeleted?: (bookmarkId: string) => Promise<void>;
}
```

## 创建插件

### 1. 定义插件

```typescript
// src/lib/plugins/presets/my-plugin.ts
import type { ZenMarkPlugin } from '../index';

export const myPlugin: ZenMarkPlugin = {
  id: 'zenmark-my-plugin',
  name: 'My Plugin',
  version: '1.0.0',
  description: 'A sample plugin',

  settings: {
    enabled: true
  },

  onEnable: async () => {
    console.log('Plugin enabled');
  },

  onBookmarkCreated: async (bookmark) => {
    console.log('New bookmark:', bookmark);
    return bookmark;
  }
};
```

### 2. 注册插件

```typescript
// src/lib/plugins/index.ts
import { myPlugin } from './presets/my-plugin';

pluginRegistry.register(myPlugin);
```

### 3. 启用插件

```typescript
await pluginRegistry.enable('zenmark-my-plugin');
```

## 内置插件

### Reading Rainbow (阅读彩虹)

追踪阅读状态，用颜色标识：

- 🔴 未读 (Unread)
- 🟡 正在读 (Reading)  
- 🟢 已读 (Completed)

```typescript
import { readingRainbowPlugin } from './presets/reading-rainbow';

pluginRegistry.register(readingRainbowPlugin);
```

### 更多插件

- Timeline - 时间线视图
- QuickNote - 快捷笔记
- KnowledgeCard - 知识卡片
- SmartReminder - 智能提醒
- TagConstellation - 标签星座图
- Achievements - 成就系统

## 插件配置

插件设置存储在数据库中：

```typescript
model PluginConfig {
  id        String @id
  pluginId  String
  enabled   Boolean @default(false)
  settings  String?  // JSON
  userId    String
}
```

## 开发指南

### 钩子使用

```typescript
// 拦截书签
interceptBookmark: (bookmark) => {
  // 在保存前修改书签
  return {
    ...bookmark,
    note: `[${new Date().toLocaleDateString()}] ${bookmark.note || ''}`
  };
}

// 书签创建后
onBookmarkCreated: async (bookmark) => {
  await sendNotification(`新书签: ${bookmark.title}`);
}

// 书签更新后
onBookmarkUpdated: async (bookmark) => {
  await logBookmarkChange(bookmark);
}
```

### 渲染小组件

```typescript
renderWidget: (container) => {
  container.innerHTML = `
    <div class="my-plugin-widget">
      <h3>统计</h3>
      <p>书签总数: <span id="count">0</span></p>
    </div>
  `;
  updateCount();
}
```
