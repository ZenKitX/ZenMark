# 浏览器扩展

ZenMark 提供 Chrome/Firefox 浏览器扩展，方便快速保存书签。

## 安装

### Chrome

1. 下载扩展文件夹
2. 打开 Chrome，访问 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `extensions/browser` 文件夹

### Firefox

1. 打开 Firefox，访问 `about:debugging#/runtime/this-firefox`
2. 点击"临时加载附加组件"
3. 选择 `extensions/browser/manifest.json`

## 配置

1. 点击工具栏中的 ZenMark 图标
2. 首次使用需要配置 API 地址：
   - 输入你的 ZenMark 网站地址（如 `http://localhost:3000`）
   - 点击保存

## 使用方法

### 保存当前页面

**方式一：点击图标**
1. 浏览网页
2. 点击工具栏 ZenMark 图标
3. 确认/修改标题和 URL
4. 点击"保存"

**方式二：快捷键**
- Windows/Linux: `Ctrl+Shift+S`
- Mac: `Command+Shift+S`

**方式三：右键菜单**
1. 选中文本或图片
2. 右键点击
3. 选择"Save to ZenMark"

### 打开仪表板

点击扩展中的"Open ZenMark Dashboard"按钮

## 文件结构

```
extensions/browser/
├── manifest.json      # 扩展配置
├── index.html         # 弹出窗口
├── src/
│   ├── background.js  # 后台脚本
│   ├── popup.js      # 弹出脚本
│   └── config.js     # 配置管理
└── public/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

## API 对接

扩展通过 REST API 与 ZenMark 服务器通信：

```javascript
// 保存书签
fetch(`${apiUrl}/api/bookmarks`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ type, url, title, note })
})
```

## 自定义 API 地址

扩展数据存储在浏览器本地：

```javascript
// 读取配置
chrome.storage.local.get(['apiUrl'], (result) => {
  console.log(result.apiUrl);
});

// 更新配置
chrome.storage.local.set({ apiUrl: 'https://...' });
```
