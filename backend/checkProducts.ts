import prisma from './src/config/database';

async function checkProducts() {
  try {
    const products = await prisma.product.findMany({
      take: 5,
      select: {
        id: true,
        title: true,
        condition: true,
      },
    });
    
    console.log('商品列表（前5条）：');
    products.forEach(product => {
      console.log(`ID: ${product.id}, 标题: ${product.title}, 新旧程度: ${product.condition}`);
    });
  } catch (error) {
    console.error('查询商品失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkProducts();