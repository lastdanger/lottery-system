import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加token等认证信息
    return config;
  },
  (error) => {
    console.error('❌ 请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // 统一错误处理
    let errorMessage = '请求失败，请稍后重试';

    if (error.response) {
      // 服务器返回了错误响应
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          errorMessage = data?.error || data?.message || '请求参数错误';
          break;
        case 404:
          errorMessage = '请求的资源不存在';
          break;
        case 500:
          errorMessage = '服务器内部错误';
          break;
        default:
          errorMessage = data?.error || data?.message || `请求失败 (${status})`;
      }
    } else if (error.request) {
      // 请求已发送但没有收到响应
      errorMessage = '网络连接失败，请检查网络设置';
    } else {
      // 请求配置出错
      errorMessage = error.message || '请求配置错误';
    }

    console.error('❌ API错误:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: errorMessage
    });

    return Promise.reject(new Error(errorMessage));
  }
);

// ============ 抽奖相关API ============

/**
 * 执行抽奖
 * @returns {Promise<{prizeId: number, prizeName: string, iconPath: string}>}
 */
export const drawLottery = () => {
  return api.post('/lottery/draw');
};

// ============ 奖品管理API ============

/**
 * 获取所有奖品列表
 * @param {boolean} activeOnly - 仅获取启用的奖品
 * @returns {Promise<Array>}
 */
export const getPrizes = (activeOnly = false) => {
  return api.get('/prizes', {
    params: { active: activeOnly ? 'true' : undefined }
  });
};

/**
 * 创建新奖品
 * @param {Object} prizeData - 奖品数据 {name, iconPath, probability, displayOrder}
 * @returns {Promise<Object>}
 */
export const createPrize = (prizeData) => {
  return api.post('/prizes', prizeData);
};

/**
 * 更新奖品信息
 * @param {number} id - 奖品ID
 * @param {Object} prizeData - 更新的奖品数据
 * @returns {Promise<Object>}
 */
export const updatePrize = (id, prizeData) => {
  return api.put(`/prizes/${id}`, prizeData);
};

/**
 * 删除奖品
 * @param {number} id - 奖品ID
 * @returns {Promise<Object>}
 */
export const deletePrize = (id) => {
  return api.delete(`/prizes/${id}`);
};

/**
 * 上传奖品图标
 * @param {File} file - 图片文件
 * @returns {Promise<{filePath: string}>}
 */
export const uploadIcon = (file) => {
  const formData = new FormData();
  formData.append('icon', file);

  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export default api;
