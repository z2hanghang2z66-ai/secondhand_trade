import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from './config/env';
import prisma from './config/database';
import { JWTPayload } from './middleware/auth';

interface SocketUser {
  userId: number;
  socketId: string;
}

const onlineUsers = new Map<number, string>(); // userId -> socketId

/**
 * 设置 Socket.IO
 */
export const setupSocketIO = (io: SocketIOServer) => {
  // 认证中间件
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('未提供认证令牌'));
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
      (socket as any).userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('无效的认证令牌'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId;
    onlineUsers.set(userId, socket.id);

    console.log(`用户 ${userId} 已连接，Socket ID: ${socket.id}`);

    // 加入用户自己的房间
    socket.join(`user:${userId}`);

    // 加入聊天房间
    socket.on('join_chat', async ({ chatId }: { chatId: number }) => {
      socket.join(`chat:${chatId}`);
      console.log(`用户 ${userId} 加入聊天 ${chatId}`);
    });

    // 发送消息
    socket.on('send_message', async (data: {
      chatId: number;
      receiverId: number;
      content: string;
      messageType?: 'text' | 'image' | 'system';
    }) => {
      try {
        const { chatId, receiverId, content, messageType = 'text' } = data;

        // 保存消息到数据库
        const message = await prisma.message.create({
          data: {
            chatId: BigInt(chatId),
            senderId: BigInt(userId),
            receiverId: BigInt(receiverId),
            content,
            messageType,
            isRead: false,
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true,
                nickname: true,
              },
            },
          },
        });

        // 更新聊天会话的最后消息和未读数
        const chat = await prisma.chat.findUnique({ where: { id: BigInt(chatId) } });
        if (chat) {
          const updateData: any = {
            lastMessage: content,
            lastMessageAt: new Date(),
          };
          
          // 更新未读数：如果发送者是user1，则user2未读数+1；反之亦然
          if (chat.user1Id === BigInt(userId)) {
            updateData.user2UnreadCount = { increment: 1 };
            updateData.user1UnreadCount = 0; // 发送者自己的未读数重置为0
          } else {
            updateData.user1UnreadCount = { increment: 1 };
            updateData.user2UnreadCount = 0; // 发送者自己的未读数重置为0
          }
          
          await prisma.chat.update({
            where: { id: BigInt(chatId) },
            data: updateData,
          });
        }

        // 发送给接收者
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive_message', message);
        }

        // 发送给聊天房间的所有人
        io.to(`chat:${chatId}`).emit('new_message', message);

        // 确认发送成功
        socket.emit('message_sent', { messageId: message.id, success: true });
      } catch (error: any) {
        socket.emit('message_error', { error: error.message });
      }
    });

    // 标记消息为已读
    socket.on('mark_read', async ({ chatId }: { chatId: number }) => {
      try {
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
        const chat = await prisma.chat.findUnique({
          where: { id: BigInt(chatId) },
        });

        if (chat) {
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
        }
      } catch (error: any) {
        socket.emit('mark_read_error', { error: error.message });
      }
    });

    // 断开连接
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      console.log(`用户 ${userId} 已断开连接`);
    });
  });
};
