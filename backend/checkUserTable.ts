import prisma from './src/config/database';

async function checkUserTable() {
  try {
    // 获取用户表结构信息
    const userInfo = await prisma.$queryRaw`DESCRIBE users`;
    console.log('用户表结构:', userInfo);
    
    // 检查是否有avatar字段
    const hasAvatarField = (userInfo as any[]).some(field => field.Field === 'avatar');
    console.log('用户表是否包含avatar字段:', hasAvatarField);
    
    // 检查前几条用户数据，看看avatar字段的情况
    const users = await prisma.user.findMany({
      take: 5,
      select: {
        id: true,
        username: true,
        avatar: true
      }
    });
    console.log('前5条用户数据:', users);
  } catch (error) {
    console.error('检查用户表失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserTable();