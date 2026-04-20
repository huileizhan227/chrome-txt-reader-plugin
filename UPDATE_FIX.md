# 存储配额问题修复说明

## 问题描述

导入书籍时出现错误：
```
导入失败：Resource::kQuotaBytes quota exceeded
```

**原因**：Chrome 的 `chrome.storage.local` 只有约 5MB 的存储配额，无法存储大文件。

## 解决方案

采用**混合存储策略**：

### 1. IndexedDB 存储书籍内容
- **用途**：存储书籍的完整文本内容
- **优势**：IndexedDB 支持几百 MB 的存储空间
- **实现**：新建 `indexedDBService.js` 封装 IndexedDB 操作

### 2. chrome.storage.local 存储元数据
- **用途**：存储书籍元数据（书名、进度、章节信息等）
- **优势**：快速访问，适合小数据
- **实现**：Book 模型的 `toJSON()` 方法排除 `content` 字段

## 修改内容

### 新增文件
- ✅ `src/services/indexedDBService.js` - IndexedDB 封装服务

### 修改文件
- ✅ `src/models/book.js` - `toJSON()` 排除 content 字段
- ✅ `src/services/bookManager.js` - 使用 IndexedDB 存储书籍内容
- ✅ `shelf.html` - 加载 indexedDBService.js
- ✅ `reader.html` - 加载 indexedDBService.js
- ✅ `popup.html` - 加载 indexedDBService.js

## 技术实现

### IndexedDBService
```javascript
class IndexedDBService {
  - init()           // 初始化数据库
  - saveBookContent()    // 保存书籍内容
  - getBookContent()     // 获取书籍内容
  - deleteBookContent()  // 删除书籍内容
  - getAllBookIds()     // 获取所有书籍 ID
  - getStorageUsage()   // 获取存储使用情况
}
```

### BookManager 修改
```javascript
async importBook(file) {
  // 1. 读取文件内容
  const { text, encoding } = await this.encodingDetector.readTextFile(file);

  // 2. 保存内容到 IndexedDB
  await this.indexedDB.saveBookContent(bookId, text);

  // 3. 保存元数据到 chrome.storage
  await this.storageService.saveBook(book);
}

async getChapterContent(bookId, chapterIndex) {
  // 1. 从 IndexedDB 获取书籍内容
  const content = await this.indexedDB.getBookContent(bookId);

  // 2. 从 chrome.storage 获取章节信息
  const book = await this.storageService.getBook(bookId);

  // 3. 返回章节内容
  return this.chapterParser.getChapterContent(content, chapterIndex, book.chapters);
}
```

## 使用方法

### 重新加载插件

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 找到"本地小说阅读器"插件
3. 点击**刷新按钮**（🔄 图标）重新加载插件

### 导入书籍

现在可以导入更大的 txt 文件（建议不超过 50MB）：
- 书籍内容存储在 IndexedDB 中
- 不会再出现配额超限错误

## 存储容量对比

| 存储方式 | 容量 | 用途 |
|---------|------|------|
| chrome.storage.local | ~5MB | 书籍元数据、设置、书签 |
| IndexedDB | 几百 MB | 书籍内容 |

## 注意事项

1. **首次加载**：首次导入书籍时，IndexedDB 会自动初始化
2. **数据迁移**：之前导入的书籍（如果有）需要重新导入
3. **存储空间**：IndexedDB 的存储空间远大于 chrome.storage.local
4. **浏览器兼容性**：IndexedDB 是现代浏览器的标准 API，兼容性良好

## 技术优势

1. **大文件支持**：可以存储更大的 txt 文件
2. **性能优化**：元数据快速访问，内容按需加载
3. **可扩展性**：未来可以支持更多功能（如全文搜索）
4. **数据安全**：所有数据仍然存储在本地浏览器中

## 后续优化

1. **分块加载**：超大文件可以分块加载，提高性能
2. **全文搜索**：基于 IndexedDB 实现全文搜索
3. **数据压缩**：对书籍内容进行压缩，节省存储空间

---

**更新日期**：2026-04-20
**版本**：v1.0.1
**状态**：✅ 已修复
