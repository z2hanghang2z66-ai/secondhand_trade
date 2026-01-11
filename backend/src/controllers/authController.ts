import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { success, error } from '../utils/response';
import { config } from '../config/env';
import { JWTPayload } from '../middleware/auth';

/**
 * 生成 JWT Token
 */
const generateToken = (userId: number | bigint, username: string): string => {
  const payload: JWTPayload = { userId: Number(userId), username };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn } as jwt.SignOptions);
};

/**
 * 用户注册
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, phone, password } = req.body;

    // 校验必填字段
    if (!username || !password) {
      return error(res, '用户名和密码为必填项');
    }

    if (!email && !phone) {
      return error(res, '邮箱和手机号至少填写一个');
    }

    // 检查用户名是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return error(res, '用户名已存在');
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email },
      });
      if (existingEmail) {
        return error(res, '邮箱已被注册');
      }
    }

    // 检查手机号是否已存在
    if (phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone },
      });
      if (existingPhone) {
        return error(res, '手机号已被注册');
      }
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        username,
        email,
        phone,
        passwordHash,
      },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        nickname: true,
        createdAt: true,
      },
    });

    // 生成 Token
    const token = generateToken(user.id, user.username);

    success(res, { user, token }, '注册成功');
  } catch (err: any) {
    error(res, err.message || '注册失败');
  }
};

/**
 * 用户登录
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return error(res, '用户名和密码为必填项');
    }

    // 查找用户（支持用户名、邮箱、手机号登录）
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email: username },
          { phone: username },
        ],
      },
    });

    if (!user) {
      return error(res, '用户名或密码错误');
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return error(res, '用户名或密码错误');
    }

    // 生成 Token
    const token = generateToken(user.id, user.username);

    const userInfo = {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      nickname: user.nickname,
      createdAt: user.createdAt,
    };

    success(res, { user: userInfo, token }, '登录成功');
  } catch (err: any) {
    error(res, err.message || '登录失败');
  }
};

/**
 * 获取当前用户信息
 */
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        nickname: true,
        bio: true,
        createdAt: true,
      },
    });

    if (!user) {
      return error(res, '用户不存在', 404);
    }

    success(res, user);
  } catch (err: any) {
    error(res, err.message || '获取用户信息失败');
  }
};

/**
 * 更新用户信息
 */
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { nickname, bio, avatar } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: BigInt(userId) },
      data: {
        nickname,
        bio,
        avatar,
      },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        nickname: true,
        bio: true,
        createdAt: true,
      },
    });

    success(res, updatedUser, '更新用户信息成功');
  } catch (err: any) {
    error(res, err.message || '更新用户信息失败');
  }
};

/**
 * 获取指定用户信息
 */
export const getUserDetail = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        username: true,
        nickname: true,
        bio: true,
        avatar: true,
      },
    });

    if (!user) {
      return error(res, '用户不存在', 404);
    }

    success(res, user);
  } catch (err: any) {
    error(res, err.message || '获取用户信息失败');
  }
};
