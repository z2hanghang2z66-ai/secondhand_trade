import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { success, error } from '../utils/response';

/**
 * 创建订单
 */
export const createOrder = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { productId, shippingAddress, shippingName, shippingPhone } = req.body;

    if (!productId || !shippingAddress || !shippingName || !shippingPhone) {
      return error(res, '商品ID、收货地址、收货人姓名、收货人电话为必填项');
    }

    // 查询商品
    const product = await prisma.product.findUnique({
      where: { id: BigInt(productId) },
    });

    if (!product) {
      return error(res, '商品不存在', 404);
    }

    if (product.status !== 'active') {
      return error(res, '商品已下架或已售出');
    }

    if (product.sellerId === BigInt(userId)) {
      return error(res, '不能购买自己的商品');
    }

    // 生成订单号
    const orderNo = `ORDER${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // 创建订单
    const order = await prisma.order.create({
      data: {
        orderNo,
        buyerId: BigInt(userId),
        sellerId: product.sellerId,
        totalAmount: product.price,
        status: 'pending_payment',
        shippingAddress,
        shippingName,
        shippingPhone,
        items: {
          create: {
            productId: BigInt(productId),
            productTitle: product.title,
            productImage: Array.isArray(product.images) ? (product.images as string[])[0] : '',
            productPrice: product.price,
            quantity: 1,
          },
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        buyer: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
      },
    });

    // 更新商品状态为已售出
    await prisma.product.update({
      where: { id: BigInt(productId) },
      data: { status: 'sold' },
    });

    success(res, order, '订单创建成功');
  } catch (err: any) {
    error(res, err.message || '创建订单失败');
  }
};

/**
 * 获取订单列表
 */
export const getOrders = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { role = 'buyer', status } = req.query; // role: buyer | seller

    const where: any = role === 'seller' ? { sellerId: userId } : { buyerId: userId };
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        buyer: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        logistics: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    success(res, orders);
  } catch (err: any) {
    error(res, err.message || '获取订单列表失败');
  }
};

/**
 * 获取订单详情
 */
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: BigInt(id) },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        buyer: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
        },
        logistics: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    // 检查权限
    if (order.buyerId !== BigInt(userId) && order.sellerId !== BigInt(userId)) {
      return error(res, '无权查看此订单', 403);
    }

    success(res, order);
  } catch (err: any) {
    error(res, err.message || '获取订单详情失败');
  }
};

/**
 * 更新订单状态（卖家发货）
 */
export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { status, trackingNo, carrier } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: BigInt(id) },
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    // 权限验证：允许卖家发货，允许买家确认收货
    if (status === 'pending_receipt') {
      // 发货操作只能由卖家执行
      if (order.sellerId !== BigInt(userId)) {
        return error(res, '无权操作此订单', 403);
      }
    } else if (status === 'completed') {
      // 确认收货操作只能由买家执行，且订单必须处于待收货状态
      if (order.buyerId !== BigInt(userId) || order.status !== 'pending_receipt') {
        return error(res, '无权操作此订单', 403);
      }
    } else {
      // 其他操作默认只能由卖家执行
      if (order.sellerId !== BigInt(userId)) {
        return error(res, '无权操作此订单', 403);
      }
    }

    const updateData: any = { status };

    // 如果是发货状态，设置发货时间
    if (status === 'pending_receipt') {
      updateData.shippedAt = new Date();
      // 如果提供了运单号和承运商，创建物流记录
      if (trackingNo && carrier) {
        updateData.logistics = {
          create: {
            trackingNo,
            carrier,
            status: 'pending',
          },
        };
      }
    }

    // 如果是完成状态
    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const updatedOrder = await prisma.order.update({
      where: { id: BigInt(id) },
      data: updateData,
      include: {
        items: true,
        logistics: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    success(res, updatedOrder, '订单状态更新成功');
  } catch (err: any) {
    error(res, err.message || '更新订单状态失败');
  }
};
