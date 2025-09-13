// IndexedDB图片管理器
function IndexedDBImageManager() {
  this.db = null;
  this.dbName = 'LinklinkDB';
  this.storeName = 'customImages';
  this.dbVersion = 1;
}

IndexedDBImageManager.prototype = {
  // 打开数据库
  openDB: function () {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        this.db = event.target.result;

        // 检查对象存储空间是否存在，不存在则创建
        if (!this.db.objectStoreNames.contains(this.storeName)) {
          this.db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('打开IndexedDB失败:', event.target.error);
        reject(event.target.error);
      };
    });
  },

  // 添加图片到数据库
  addImage: function (imageData) {
    return new Promise(async (resolve, reject) => {
      try {
        if (!this.db) {
          await this.openDB();
        }

        const transaction = this.db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.add(imageData);

        request.onsuccess = () => {
          console.log('图片添加成功，ID:', request.result);
          resolve(request.result);
        };

        request.onerror = (event) => {
          console.error('添加图片失败:', event.target.error);
          reject(event.target.error);
        };
      } catch (error) {
        reject(error);
      }
    });
  },

  // 获取所有图片
  getAllImages: function () {
    return new Promise(async (resolve, reject) => {
      try {
        if (!this.db) {
          await this.openDB();
        }

        const transaction = this.db.transaction([this.storeName], 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.getAll();

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = (event) => {
          console.error('获取图片失败:', event.target.error);
          reject(event.target.error);
        };
      } catch (error) {
        reject(error);
      }
    });
  },

  // 删除图片
  deleteImage: function (id) {
    return new Promise(async (resolve, reject) => {
      try {
        if (!this.db) {
          await this.openDB();
        }

        const transaction = this.db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.delete(id);

        request.onsuccess = () => {
          console.log('图片删除成功，ID:', id);
          resolve(true);
        };

        request.onerror = (event) => {
          console.error('删除图片失败:', event.target.error);
          reject(event.target.error);
        };
      } catch (error) {
        reject(error);
      }
    });
  },

  // 清空所有图片
  clearAll: function () {
    return new Promise(async (resolve, reject) => {
      try {
        if (!this.db) {
          await this.openDB();
        }

        const transaction = this.db.transaction([this.storeName], 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.clear();

        request.onsuccess = () => {
          console.log('所有图片已清空');
          resolve(true);
        };

        request.onerror = (event) => {
          console.error('清空图片失败:', event.target.error);
          reject(event.target.error);
        };
      } catch (error) {
        reject(error);
      }
    });
  },

  // 关闭数据库连接
  closeDB: function () {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('数据库已关闭');
    }
  },

  // 删除数据库
  deleteDB: function () {
    return new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(this.dbName);

      request.onsuccess = () => {
        console.log('数据库已删除');
        this.db = null;
        resolve(true);
      };

      request.onerror = (event) => {
        console.error('删除数据库失败:', event.target.error);
        reject(event.target.error);
      };
    });
  }
};