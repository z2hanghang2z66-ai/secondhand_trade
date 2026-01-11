import { Response } from 'express';

/**
 * 统一响应格式
 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

/**
 * 将 BigInt 转换为字符串的辅助函数
 */
const serializeBigInt = (obj: any): any => {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'bigint') {
    return obj.toString();
  }
  
  if (obj instanceof Date) {
    return obj.toISOString();
  }
  
  if (Array.isArray(obj)) {
    return obj.map(serializeBigInt);
  }
  
  // 处理 Prisma 返回的特殊 JSON 对象结构 {s, e, d}
  if (typeof obj === 'object' && 's' in obj && 'e' in obj && 'd' in obj) {
    // 这是 Prisma 的 JSON 类型内部表示，需要转换为实际值
    return obj.d;
  }
  
  if (typeof obj === 'object') {
    const result: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = serializeBigInt(obj[key]);
      }
    }
    return result;
  }
  
  return obj;
};

/**
 * 成功响应
 */
export const success = <T>(res: Response, data: T, message = '操作成功'): Response => {
  return res.json({
    code: 200,
    message,
    data: serializeBigInt(data),
  });
};

/**
 * 错误响应
 */
export const error = (res: Response, message: string, code = 400): Response => {
  return res.status(code >= 400 && code < 500 ? code : 400).json({
    code,
    message,
    data: null,
  });
};
