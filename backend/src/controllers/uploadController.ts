import { Request, Response } from 'express';
import { success, error } from '../utils/response';
import { upload } from '../utils/upload';

/**
 * 上传图片（单文件）
 */
export const uploadSingle = [
  upload.single('image'),
  (req: Request, res: Response, next: any) => {
    try {
      if (!req.file) {
        return error(res, '未上传文件');
      }

      // 返回图片URL（相对于 /uploads 目录）
      const imageUrl = req.file.filename;
      success(res, { url: imageUrl }, '上传成功');
    } catch (err: any) {
      error(res, err.message || '上传失败');
    }
  },
];

/**
 * 上传图片（多文件）
 */
export const uploadMultiple = [
  upload.array('images', 9),
  (req: Request, res: Response) => {
    try {
      if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
        return error(res, '未上传文件');
      }

      const files = req.files as Express.Multer.File[];
      const urls = files.map((file) => file.filename);
      success(res, { urls }, '上传成功');
    } catch (err: any) {
      error(res, err.message || '上传失败');
    }
  },
];

