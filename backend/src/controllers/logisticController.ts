import { Request, Response } from 'express';
import prisma from '../config/database';
import { success, error } from '../utils/response';

/**
 * 更新物流信息（卖家）
 */
export const updateLogistic = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { orderId, trackingNo, carrier } = req.body;

    if (!orderId || !trackingNo || !carrier) {
      return error(res, '订单ID、运单号、承运商为必填项');
    }

    // 检查订单是否存在且属于当前卖家
    const order = await prisma.order.findUnique({
      where: { id: BigInt(orderId) },
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    if (order.sellerId !== BigInt(userId)) {
      return error(res, '无权操作此订单', 403);
    }

    // 查找或创建物流记录
    let logistic = await prisma.logistic.findFirst({
      where: { orderId: BigInt(orderId) },
    });

    if (logistic) {
      logistic = await prisma.logistic.update({
        where: { id: logistic.id },
        data: {
          trackingNo,
          carrier,
        },
      });
    } else {
      logistic = await prisma.logistic.create({
        data: {
          orderId: BigInt(orderId),
          trackingNo,
          carrier,
          status: 'pending',
        },
      });
    }

    success(res, logistic, '物流信息更新成功');
  } catch (err: any) {
    error(res, err.message || '更新物流信息失败');
  }
};

/**
 * 获取物流详情（买家）
 */
export const getLogistic = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { orderId } = req.params;

    // 检查订单是否存在且属于当前买家
    const order = await prisma.order.findUnique({
      where: { id: BigInt(orderId) },
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    if (order.buyerId !== BigInt(userId)) {
      return error(res, '无权查看此订单物流信息', 403);
    }

    let logistic = await prisma.logistic.findFirst({
      where: { orderId: BigInt(orderId) },
      orderBy: { createdAt: 'desc' },
    });

    if (!logistic) {
      return error(res, '物流信息不存在', 404);
    }

    // 模拟物流状态更新（实际项目中应该调用物流API）
    const statuses: Array<'pending' | 'collected' | 'in_transit' | 'out_for_delivery' | 'delivered'> = ['pending', 'collected', 'in_transit', 'out_for_delivery', 'delivered'];
    const currentIndex = statuses.indexOf(logistic.status as any);
    if (currentIndex < statuses.length - 1 && Math.random() > 0.7) {
      // 30% 概率更新状态（模拟）
      logistic = await prisma.logistic.update({
        where: { id: logistic.id },
        data: {
          status: statuses[currentIndex + 1],
          currentLocation: '运输中',
          statusDescription: '包裹正在运输中',
        },
      });
    }

    success(res, logistic);
  } catch (err: any) {
    error(res, err.message || '获取物流信息失败');
  }
};
