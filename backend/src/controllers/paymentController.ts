import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { success, error } from '../utils/response';

/**
 * 创建支付
 */
export const createPayment = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { orderId, paymentMethod } = req.body;

    if (!orderId || !paymentMethod) {
      return error(res, '订单ID和支付方式为必填项');
    }

    // 查询订单
    const order = await prisma.order.findUnique({
      where: { id: BigInt(orderId) },
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    if (order.buyerId !== BigInt(userId)) {
      return error(res, '无权支付此订单', 403);
    }

    if (order.status !== 'pending_payment') {
      return error(res, '订单状态不正确');
    }

    // 生成支付单号
    const paymentNo = `PAY${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // 创建支付记录
    const payment = await prisma.payment.create({
      data: {
        orderId: BigInt(orderId),
        paymentNo,
        paymentMethod,
        amount: order.totalAmount,
        status: 'pending',
      },
    });

    // 模拟支付成功（实际项目中应该调用第三方支付API）
    // 这里直接模拟支付成功，立即返回结果
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'success',
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        paidAt: new Date(),
      },
    });

    // 更新订单状态
    await prisma.order.update({
      where: { id: BigInt(orderId) },
      data: {
        status: 'pending_shipment',
        paidAt: new Date(),
      },
    });

    const updatedPayment = await prisma.payment.findUnique({
      where: { id: payment.id },
    });

    success(res, updatedPayment, '支付成功');
  } catch (err: any) {
    error(res, err.message || '创建支付失败');
  }
};

/**
 * 支付回调（模拟）
 */
export const paymentCallback = async (req: Request, res: Response) => {
  try {
    const { paymentNo, transactionId, status } = req.body;

    const payment = await prisma.payment.findUnique({
      where: { paymentNo },
    });

    if (!payment) {
      return error(res, '支付记录不存在', 404);
    }

    // 更新支付状态
    await prisma.payment.update({
      where: { paymentNo },
      data: {
        status: status === 'success' ? 'success' : 'failed',
        transactionId,
        paidAt: status === 'success' ? new Date() : null,
      },
    });

    // 如果支付成功，更新订单状态
    if (status === 'success') {
      await prisma.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'pending_shipment',
          paidAt: new Date(),
        },
      });
    }

    success(res, null, '回调处理成功');
  } catch (err: any) {
    error(res, err.message || '支付回调处理失败');
  }
};
