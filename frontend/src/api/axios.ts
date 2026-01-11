import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 请求拦截器：添加 token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：处理错误和解析日期
api.interceptors.response.use(
  (response) => {
    const data = response.data;
    
    // 递归解析日期
    const parseDates = (obj: any): any => {
      if (obj === null || obj === undefined) return obj;
      if (Array.isArray(obj)) return obj.map(parseDates);
      if (typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
          if (obj.hasOwnProperty(key)) {
            const value = obj[key];
            // 检查是否是日期字符串（ISO 8601格式）
            if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(value)) {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                newObj[key] = date;
              } else {
                newObj[key] = value;
              }
            } else {
              newObj[key] = parseDates(value);
            }
          }
        }
        return newObj;
      }
      return obj;
    };
    
    return parseDates(data);
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期，清除认证信息
      useAuthStore.getState().clearAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
