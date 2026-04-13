# API 参考文档

## 认证

### 注册用户
```
POST /api/auth/register
```

**请求体**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}
```

**响应**
```json
{
  "user": {
    "id": "clx...",
    "email": "user@example.com",
    "name": "用户名"
  }
}
```

### 登录
```
POST /api/auth/signin
```

**请求体**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

---

## 书签

### 获取书签列表
```
GET /api/bookmarks
```

**查询参数**
| 参数 | 类型 | 说明 |
|------|------|------|
| `page` | number | 页码，默认 1 |
| `pageSize` | number | 每页数量，默认 20 |
| `search` | string | 搜索关键词 |
| `tag` | string | 标签 ID |
| `list` | string | 列表 ID |
| `archived` | boolean | 是否归档 |
| `favourited` | boolean | 是否收藏 |
| `status` | string | 阅读状态 |

**响应**
```json
{
  "data": [
    {
      "id": "clx...",
      "type": "link",
      "url": "https://...",
      "title": "书签标题",
      "description": "描述",
      "favourited": false,
      "archived": false,
      "tags": [...],
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### 创建书签
```
POST /api/bookmarks
```

**请求体**
```json
{
  "type": "link",
  "url": "https://example.com",
  "title": "书签标题",
  "description": "描述",
  "note": "个人笔记",
  "tags": ["tag-id-1", "tag-id-2"]
}
```

### 更新书签
```
PATCH /api/bookmarks/:id
```

**请求体**
```json
{
  "title": "新标题",
  "note": "新笔记",
  "tags": ["tag-id"],
  "favourited": true,
  "archived": false
}
```

### 删除书签
```
DELETE /api/bookmarks/:id
```

---

## 标签

### 获取标签列表
```
GET /api/tags
```

**响应**
```json
[
  {
    "id": "tag-id",
    "name": "标签名",
    "color": "#6366f1",
    "bookmarkCount": 10
  }
]
```

### 创建标签
```
POST /api/tags
```

**请求体**
```json
{
  "name": "标签名",
  "color": "#6366f1"
}
```

### 更新标签
```
PATCH /api/tags/:id
```

### 删除标签
```
DELETE /api/tags/:id
```

---

## 列表

### 获取列表
```
GET /api/lists
```

### 创建列表
```
POST /api/lists
```

**请求体**
```json
{
  "name": "列表名",
  "description": "描述",
  "icon": "bookmark"
}
```

### 更新列表
```
PATCH /api/lists/:id
```

### 删除列表
```
DELETE /api/lists/:id
```

---

## 导入导出

### 导出书签
```
GET /api/export
```

返回 JSON 格式的所有书签数据。

### 导出为 HTML
```
GET /api/export/html
```

返回浏览器兼容的 HTML 书签格式。

### 导入书签
```
POST /api/import
```

**请求体** - multipart/form-data

| 字段 | 类型 | 说明 |
|------|------|------|
| `file` | File | HTML 书签文件 |
| `format` | string | `chrome` 或 `html` |

---

## 错误响应

所有错误响应格式：

```json
{
  "error": "错误信息"
}
```

常见状态码：
- `400` - 请求参数错误
- `401` - 未授权
- `404` - 资源不存在
- `500` - 服务器内部错误
