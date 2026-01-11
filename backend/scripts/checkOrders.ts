import prisma from '../src/config/database';

async function checkOrders() {
  try {
    const orders = await prisma.order.findMany({
      take: 10, // 只查询前10个订单
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('订单数据:');
    orders.forEach((order, index) => {
      console.log(`\n订单 ${index + 1}:`);
      console.log(`ID: ${order.id}`);
      console.log(`订单号: ${order.orderNo}`);
      console.log(`创建时间: ${order.createdAt}`);
      console.log(`创建时间类型: ${typeof order.createdAt}`);
      console.log(`创建时间是否为Date对象: ${order.createdAt instanceof Date}`);
      console.log(`状态: ${order.status}`);
      console.log(`总金额: ${order.totalAmount}`);
    });
  } catch (error) {
    console.error('查询订单失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkOrders();