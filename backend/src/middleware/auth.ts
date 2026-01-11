import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

// 扩展 Express Request 类型以包含 user
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export interface JWTPayload {
  userId: number;
  username: string;
}

/**
 * JWT 认证中间件
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        code: 401,
        message: '未提供认证令牌',
        data: null,
      });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
    
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: '无效的认证令牌',
      data: null,
    });
  }
};
