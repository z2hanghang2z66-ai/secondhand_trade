import express from 'express';
import cors from 'cors';
import { config } from './config/env';
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import paymentRoutes from './routes/paymentRoutes';
import logisticRoutes from './routes/logisticRoutes';
import chatRoutes from './routes/chatRoutes';
import uploadRoutes from './routes/uploadRoutes';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { setupSocketIO } from './socket';

const app = express();
const httpServer = createServer(app);

// 配置 Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

setupSocketIO(io);

// 中间件
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（上传的图片）
app.use('/uploads', express.static('uploads'));

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/logistics', logisticRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/upload', uploadRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务运行正常' });
});

// 错误处理（包括 Multer 错误）
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  // Multer 错误处理
  if (err.name === 'MulterError' || err.code === 'LIMIT_FILE_SIZE' || err.code === 'FILE_TYPE_ERROR') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        code: 400,
        message: '文件大小超过限制（最大 5MB）',
        data: null,
      });
    }
    if (err.code === 'FILE_TYPE_ERROR') {
      return res.status(400).json({
        code: 400,
        message: err.message || '文件类型不支持',
        data: null,
      });
    }
    return res.status(400).json({
      code: 400,
      message: err.message || '文件上传错误',
      data: null,
    });
  }
  
  console.error('Error:', err);
  res.status(500).json({
    code: 500,
    message: err.message || '服务器内部错误',
    data: null,
  });
});

// 启动服务器
const PORT = config.port;
httpServer.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
});
