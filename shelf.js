/**
 * 书架逻辑（完整标签页版本）
 * 负责书籍列表、导入、删除等功能
 */

class Bookshelf {
  constructor() {
    this.books = [];
    this.filteredBooks = [];
    
    // DOM 元素
    this.elements = {
      bookList: document.getElementById('book-list'),
      emptyState: document.getElementById('empty-state'),
      bookCount: document.getElementById('book-count'),
      searchInput: document.getElementById('search-input'),
      fileInput: document.getElementById('file-input')
    };
    
    this.init();
  }

  async init() {
    // 加载书籍列表
    await this.loadBooks();
    
    // 绑定事件
    this.bindEvents();
  }

  async loadBooks() {
    try {
      this.books = await bookManager.getAllBooks();
      this.filteredBooks = [...this.books];
      this.renderBooks();
      this.updateBookCount();
    } catch (error) {
      console.error('Failed to load books:', error);
      this.showError('加载书籍失败');
    }
  }

  renderBooks() {
    const { bookList, emptyState } = this.elements;
    
    if (this.filteredBooks.length === 0) {
      bookList.innerHTML = '';
      emptyState.style.display = 'flex';
      return;
    }

    emptyState.style.display = 'none';
    
    let html = '';
    this.filteredBooks.forEach(book => {
      const progress = book.progress || 0;
      const progressText = Math.round(progress) + '%';
      
      html += `
        <div class="book-card" data-book-id="${book.id}">
          <div class="book-cover" style="background: ${book.coverColor}">
            📖
          </div>
          <div class="book-info">
            <div class="book-title" title="${this.escapeHtml(book.name)}">${this.escapeHtml(book.name)}</div>
            <div class="book-meta">
              ${book.totalPages ? `${book.totalPages} 章` : '未知章节数'}
            </div>
            <div class="book-progress">
              <div class="book-progress-bar" style="width: ${progressText}"></div>
            </div>
            <div class="book-actions">
              <button class="btn-read" data-book-id="${book.id}">
                阅读
              </button>
              <button class="btn-delete" data-book-id="${book.id}">
                删除
              </button>
            </div>
          </div>
        </div>
      `;
    });
    
    bookList.innerHTML = html;
    
    // 绑定书籍卡片事件
    this.bindBookEvents();
  }

  bindBookEvents() {
    const bookCards = this.elements.bookList.querySelectorAll('.book-card');
    
    bookCards.forEach(card => {
      const bookId = card.dataset.bookId;
      const readBtn = card.querySelector('.btn-read');
      const deleteBtn = card.querySelector('.btn-delete');
      
      // 点击卡片打开阅读器
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.btn-read') && !e.target.closest('.btn-delete')) {
          this.openReader(bookId);
        }
      });
      
      // 阅读按钮
      if (readBtn) {
        readBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.openReader(bookId);
        });
      }
      
      // 删除按钮
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.deleteBook(bookId);
        });
      }
    });
  }

  bindEvents() {
    // 导入按钮
    document.getElementById('import-btn').addEventListener('click', () => {
      this.elements.fileInput.click();
    });

    // 文件选择
    this.elements.fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.importBook(file);
      }
      // 清空选择，允许重复选择同一文件
      this.elements.fileInput.value = '';
    });

    // 搜索框
    this.elements.searchInput.addEventListener('input', (e) => {
      this.filterBooks(e.target.value);
    });

    // 设置按钮
    document.getElementById('settings-btn').addEventListener('click', () => {
      chrome.runtime.openOptionsPage();
    });
  }

  async importBook(file) {
    try {
      // 检查文件类型
      if (!file.name.toLowerCase().endsWith('.txt')) {
        alert('请选择 txt 格式的文件');
        return;
      }

      // 检查文件大小（限制 50MB）
      if (file.size > 50 * 1024 * 1024) {
        alert('文件过大，请选择小于 50MB 的文件');
        return;
      }

      // 显示加载状态
      this.showLoading('正在导入...');

      // 导入书籍
      const book = await bookManager.importBook(file);
      
      // 重新加载书籍列表
      await this.loadBooks();
      
      // 隐藏加载状态
      this.hideLoading();
      
      // 显示成功提示
      this.showSuccess(`"${book.name}" 导入成功`);
      
    } catch (error) {
      console.error('Failed to import book:', error);
      this.hideLoading();
      this.showError('导入失败：' + error.message);
    }
  }

  async deleteBook(bookId) {
    try {
      // 确认删除
      const book = this.books.find(b => b.id === bookId);
      if (!book) return;

      const confirmed = confirm(`确定要删除"${book.name}"吗？`);
      if (!confirmed) return;

      // 删除书籍
      await bookManager.deleteBook(bookId);
      
      // 重新加载书籍列表
      await this.loadBooks();
      
      // 显示成功提示
      this.showSuccess('删除成功');
      
    } catch (error) {
      console.error('Failed to delete book:', error);
      this.showError('删除失败：' + error.message);
    }
  }

  filterBooks(keyword) {
    if (!keyword.trim()) {
      this.filteredBooks = [...this.books];
    } else {
      const lowerKeyword = keyword.toLowerCase();
      this.filteredBooks = this.books.filter(book => 
        book.name.toLowerCase().includes(lowerKeyword)
      );
    }
    this.renderBooks();
  }

  openReader(bookId) {
    // 在新标签页中打开阅读器
    const readerUrl = chrome.runtime.getURL('reader/reader.html') + '?bookId=' + bookId;
    chrome.tabs.create({ url: readerUrl });
  }

  updateBookCount() {
    this.elements.bookCount.textContent = `共 ${this.books.length} 本书`;
  }

  showLoading(message) {
    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.id = 'loading-overlay';
    loading.innerHTML = `
      <div class="loading-spinner"></div>
      <div style="margin-top: 16px; font-size: 16px;">${message}</div>
    `;
    loading.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.7);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      color: white;
    `;
    document.body.appendChild(loading);
  }

  hideLoading() {
    const loading = document.getElementById('loading-overlay');
    if (loading) {
      loading.remove();
    }
  }

  showSuccess(message) {
    // 简单的提示
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      padding: 16px 32px;
      background-color: #34C759;
      color: white;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 500;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    // 3秒后移除
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  showError(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      padding: 16px 32px;
      background-color: #FF3B30;
      color: white;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 500;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }
  
  @keyframes slideOut {
    from {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    to {
      opacity: 0;
      transform: translateX(-50%) translateY(-20px);
    }
  }
`;
document.head.appendChild(style);

// 初始化书架
document.addEventListener('DOMContentLoaded', () => {
  new Bookshelf();
});
