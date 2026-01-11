# 二手商品交易系统

一个基于 React + Node.js + TypeScript 的全栈二手商品交易平台，支持商品发布、浏览、搜索、聊天、订单管理等功能。

## 技术栈

### 前端
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand (状态管理)
- Axios (HTTP 客户端)
- Socket.io-client (实时聊天)

### 后端
- Node.js
- TypeScript
- Express
- Prisma (ORM)
- MySQL
- Socket.io (实时聊天)
- JWT (认证)
- bcrypt (密码加密)

## 功能模块

### 用户管理
- 注册/登录
- 个人信息编辑
- 头像设置

### 商品管理
- 商品发布
- 商品浏览
- 商品搜索
- 商品详情

### 订单管理
- 订单创建
- 订单列表
- 订单详情
- 订单状态跟踪

### 支付管理
- 支付处理
- 支付状态查询

### 物流管理
- 物流信息查询
- 物流状态更新

### 聊天系统
- 实时聊天
- 聊天记录
- 未读消息提醒

## 项目结构

```
.
├── backend/                 # 后端代码
│   ├── dist/               # 编译后的代码
│   ├── prisma/             # Prisma 配置和数据库模型
│   ├── scripts/            # 脚本文件
│   ├── src/                # 源代码
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middleware/     # 中间件
│   │   ├── routes/         # 路由
│   │   ├── utils/          # 工具函数
│   │   ├── server.ts       # 服务器入口
│   │   └── socket.ts       # Socket.io 配置
│   ├── uploads/            # 上传文件目录
│   └── .env                # 环境变量
├── database/               # 数据库相关
│   └── schema.sql          # 数据库 schema
└── frontend/               # 前端代码
    ├── dist/               # 构建后的代码
    └── src/                # 源代码
        ├── api/            # API 调用
        ├── components/     # 组件
        ├── pages/          # 页面
        ├── store/          # 状态管理
        ├── utils/          # 工具函数
        ├── App.tsx         # 应用入口
        └── main.tsx        # 主入口
```

## 安装部署

### 前置要求
- Node.js 16+ 
- MySQL 8+ 
- npm 或 yarn

### 后端部署

1. 进入后端目录
   ```bash
   cd backend
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 配置环境变量
   ```bash
   # 复制 .env.example 为 .env
   cp .env.example .env
   # 编辑 .env 文件，配置数据库连接等信息
   ```

4. 数据库迁移
   ```bash
   npm run prisma:migrate
   npm run prisma:generate
   ```

5. 启动服务
   ```bash
   # 开发模式
   npm run dev
   # 生产模式
   npm run build
   npm start
   ```

### 前端部署

1. 进入前端目录
   ```bash
   cd frontend
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 配置 API 地址
   ```bash
   # 编辑 src/api/axios.ts，配置后端 API 地址
   ```

4. 构建项目
   ```bash
   npm run build
   ```

5. 部署构建产物
   将 `dist` 目录下的文件部署到 Web 服务器即可

## API 文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 商品相关
- `GET /api/products` - 获取商品列表
- `GET /api/products/:id` - 获取商品详情
- `POST /api/products` - 创建商品
- `PUT /api/products/:id` - 更新商品
- `DELETE /api/products/:id` - 删除商品

### 订单相关
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/:id` - 获取订单详情
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id/status` - 更新订单状态

### 支付相关
- `POST /api/payments` - 创建支付
- `GET /api/payments/:id` - 获取支付详情
- `PUT /api/payments/:id/status` - 更新支付状态

### 聊天相关
- `GET /api/chats` - 获取聊天列表
- `GET /api/chats/:id/messages` - 获取聊天消息
- `POST /api/chats/:id/messages` - 发送消息

## 数据库模型

### User
- 用户基本信息
- 关联商品、订单、聊天等

### Product
- 商品信息
- 包含标题、描述、价格、图片等

### Order
- 订单信息
- 包含订单号、金额、状态等

### Payment
- 支付信息
- 包含支付方式、金额、状态等

### Logistic
- 物流信息
- 包含物流单号、状态等

### Chat
- 聊天会话
- 关联两个用户和商品

### Message
- 聊天消息
- 包含发送者、接收者、内容等

## 开发说明

### 代码规范
- 使用 TypeScript
- 使用 ESLint 和 Prettier 进行代码检查和格式化

### 提交规范
- 使用 Conventional Commits 规范
- 提交前运行 `npm run lint` 和 `npm run typecheck`

### 测试
- 后端使用 Jest 进行单元测试
- 前端使用 Vitest 和 React Testing Library 进行测试

## 许可证

ISC

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题，请通过 GitHub Issues 联系我们。
