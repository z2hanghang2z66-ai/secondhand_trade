/**
 * 获取图片的完整 URL
 * @param imagePath 图片路径（可能是文件名或完整 URL）
 * @returns 完整的图片 URL
 */
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return '/placeholder.jpg';
  }
  
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // 如果是文件名，从后端服务器获取
  return `http://localhost:3001/uploads/${imagePath}`;
};

