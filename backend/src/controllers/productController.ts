import { Request, Response } from 'express';
import prisma from '../config/database';
import { success, error } from '../utils/response';

/**
 * 获取商品列表（分页）
 */
export const getProducts = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const { categoryId, keyword, minPrice, maxPrice, condition, status = 'active' } = req.query;

    // 构建查询条件
    const where: any = {
      status: status as string,
    };

    if (categoryId) {
      where.categoryId = parseInt(categoryId as string);
    }

    if (keyword) {
      where.OR = [
        { title: { contains: keyword as string } },
        { description: { contains: keyword as string } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (condition) {
      where.condition = condition;
    }

    // 查询商品
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          seller: {
            select: {
              id: true,
              username: true,
              avatar: true,
              nickname: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              icon: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    success(res, {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    error(res, err.message || '获取商品列表失败');
  }
};

/**
 * 获取商品详情
 */
export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id: BigInt(id) },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    if (!product) {
      return error(res, '商品不存在', 404);
    }

    // 增加浏览次数
    await prisma.product.update({
      where: { id: BigInt(id) },
      data: { viewCount: { increment: 1 } },
    });

    success(res, product);
  } catch (err: any) {
    error(res, err.message || '获取商品详情失败');
  }
};

/**
 * 发布商品
 */
export const createProduct = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { title, description, price, originalPrice, condition, categoryId, images } = req.body;

    // 校验必填字段
    if (!title || !price || !categoryId) {
      return error(res, '标题、价格、分类为必填项');
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return error(res, '至少上传一张商品图片');
    }

    const product = await prisma.product.create({
      data: {
        sellerId: userId,
        categoryId: parseInt(categoryId),
        title,
        description,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        condition: condition || 'good',
        images: images,
        status: 'active',
      },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    success(res, product, '发布成功');
  } catch (err: any) {
    error(res, err.message || '发布商品失败');
  }
};

/**
 * 更新商品
 */
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { title, description, price, originalPrice, condition, categoryId, images, status } = req.body;

    // 检查商品是否存在且属于当前用户
    const existingProduct = await prisma.product.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existingProduct) {
      return error(res, '商品不存在', 404);
    }

    if (existingProduct.sellerId !== BigInt(userId)) {
      return error(res, '无权修改此商品', 403);
    }

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = parseFloat(price);
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice ? parseFloat(originalPrice) : null;
    if (condition) updateData.condition = condition;
    if (categoryId) updateData.categoryId = parseInt(categoryId);
    if (images) updateData.images = images;
    if (status) updateData.status = status;

    const product = await prisma.product.update({
      where: { id: BigInt(id) },
      data: updateData,
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            avatar: true,
            nickname: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    success(res, product, '更新成功');
  } catch (err: any) {
    error(res, err.message || '更新商品失败');
  }
};

/**
 * 获取分类列表
 */
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    success(res, categories);
  } catch (err: any) {
    error(res, err.message || '获取分类列表失败');
  }
};
