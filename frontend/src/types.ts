// API响应通用类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 带分页的API响应类型
export interface PagedResponse<T> extends ApiResponse<{
  products: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}> {}
