import { Request, Response } from 'express';
import prisma from '../config/database';
import { success, error } from '../utils/response';

/**
 * 获取或创建聊天会话
 */
export const getOrCreateChat = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { otherUserId, productId } = req.body;

    if (!otherUserId) {
      return error(res, '对方用户ID为必填项');
    }

    if (userId === otherUserId) {
      return error(res, '不能与自己聊天');
    }

    // 查找现有会话
    let chat = await prisma.chat.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: otherUserId, productId: productId ? BigInt(productId) : null },
          { user1Id: otherUserId, user2Id: userId, productId: productId ? BigInt(productId) : null },
        ],
      },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        user2: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        product: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
          },
        },
      },
    });

    // 如果不存在，创建新会话
    if (!chat) {
      // 确保 user1Id < user2Id 以保持一致性
      const [user1Id, user2Id] = userId < otherUserId ? [BigInt(userId), BigInt(otherUserId)] : [BigInt(otherUserId), BigInt(userId)];

      chat = await prisma.chat.create({
        data: {
          user1Id,
          user2Id,
          productId: productId ? BigInt(productId) : null,
          user1UnreadCount: 0,
          user2UnreadCount: 0,
        },
        include: {
          user1: {
            select: {
              id: true,
              username: true,
              avatar: true,
              nickname: true,
            },
          },
          user2: {
            select: {
              id: true,
              username: true,
              avatar: true,
              nickname: true,
            },
          },
          product: {
            select: {
              id: true,
              title: true,
              images: true,
              price: true,
            },
          },
        },
      });
    }

    success(res, chat);
  } catch (err: any) {
    error(res, err.message || '获取聊天会话失败');
  }
};

/**
 * 获取聊天列表
 */
export const getChatList = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const chats = await prisma.chat.findMany({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        user2: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        product: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
          },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });

    // 格式化数据，返回对方用户信息
    const formattedChats = chats.map(chat => {
      const otherUser = chat.user1Id === BigInt(userId) ? chat.user2 : chat.user1;
      const unreadCount = chat.user1Id === BigInt(userId) ? chat.user1UnreadCount : chat.user2UnreadCount;

      return {
        id: chat.id,
        otherUser,
        product: chat.product,
        lastMessage: chat.lastMessage,
        lastMessageAt: chat.lastMessageAt,
        unreadCount,
        createdAt: chat.createdAt,
      };
    });

    success(res, formattedChats);
  } catch (err: any) {
    error(res, err.message || '获取聊天列表失败');
  }
};

/**
 * 获取聊天消息列表
 */
export const getMessages = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { chatId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    // 检查会话权限
    const chat = await prisma.chat.findUnique({
      where: { id: BigInt(chatId) },
    });

    if (!chat) {
      return error(res, '聊天会话不存在', 404);
    }

    if (chat.user1Id !== BigInt(userId) && chat.user2Id !== BigInt(userId)) {
      return error(res, '无权查看此聊天', 403);
    }

    const messages = await prisma.message.findMany({
      where: { chatId: BigInt(chatId) },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    // 标记消息为已读
    await prisma.message.updateMany({
      where: {
        chatId: BigInt(chatId),
        receiverId: userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    // 更新会话未读数
    if (chat.user1Id === BigInt(userId)) {
      await prisma.chat.update({
        where: { id: BigInt(chatId) },
        data: { user1UnreadCount: 0 },
      });
    } else {
      await prisma.chat.update({
        where: { id: BigInt(chatId) },
        data: { user2UnreadCount: 0 },
      });
    }

    success(res, messages.reverse()); // 反转顺序，最新的在后面
  } catch (err: any) {
    error(res, err.message || '获取消息列表失败');
  }
};

/**
 * 获取聊天会话详情
 */
export const getChatById = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { chatId } = req.params;

    // 检查会话权限
    const chat = await prisma.chat.findUnique({
      where: { id: BigInt(chatId) },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        user2: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
      },
    });

    if (!chat) {
      return error(res, '聊天会话不存在', 404);
    }

    if (chat.user1Id !== BigInt(userId) && chat.user2Id !== BigInt(userId)) {
      return error(res, '无权查看此聊天', 403);
    }

    success(res, chat);
  } catch (err: any) {
    error(res, err.message || '获取聊天会话失败');
  }
};
