import api from './axios';
import type { ApiResponse } from '../types';

export interface Message {
  id: number;
  chatId: number;
  senderId: number;
  content: string;
  createdAt?: string;
}

export interface Chat {
  id: number;
  user1: {
    id: number;
    username: string;
    nickname?: string;
    avatar?: string;
  };
  user2: {
    id: number;
    username: string;
    nickname?: string;
    avatar?: string;
  };
  lastMessage?: Message;
  lastMessageAt?: string;
  unreadCount: number;
  createdAt: string;
  otherUser?: {
    id: number;
    username: string;
    nickname?: string;
    avatar?: string;
  };
}

export const chatApi = {
  getOrCreateChat: (data: { otherUserId: number; productId?: number }): Promise<ApiResponse<Chat>> => api.post('/chats', data),
  getChatList: (): Promise<ApiResponse<Chat[]>> => api.get('/chats'),
  getChatById: (chatId: number): Promise<ApiResponse<Chat>> => api.get(`/chats/${chatId}`),
  getMessages: (chatId: number, params?: { page?: number; limit?: number }): Promise<ApiResponse<Message[]>> =>
    api.get(`/chats/${chatId}/messages`, { params }),
};
