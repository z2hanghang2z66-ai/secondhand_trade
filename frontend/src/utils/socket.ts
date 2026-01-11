import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

let socket: Socket | null = null;

export const initSocket = (): Socket => {
  const token = useAuthStore.getState().token;
  
  if (!socket) {
    socket = io('http://localhost:3001', {
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  } else if (token && !socket.connected) {
    // 如果socket存在但未连接，且token已更新，重新连接
    (socket as any).auth = { token };
    socket.connect();
  }

  if (!socket) {
    throw new Error('Socket initialization failed');
  }

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
