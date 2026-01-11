import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productApi, Product } from '../api/product';

export interface Category {
  id: number;
  name: string;
  icon?: string;
}

const Home = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const loadCategories = async () => {
    try {
      const data = await productApi.getCategories();
      if (data.code === 200) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  const loadProducts = async (pageNum = 1, append = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const data = await productApi.getProducts({
        page: pageNum,
        limit: 20,
        categoryId: selectedCategory || undefined,
      });
      if (data.code === 200) {
        const newProducts = data.data.products || [];
        if (append) {
          setProducts((prev) => [...prev, ...newProducts]);
        } else {
          setProducts(newProducts);
        }
        setHasMore(data.data.pagination.totalPages > pageNum);
      }
    } catch (error) {
      console.error('加载商品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadProducts(1, false);
  }, []);

  useEffect(() => {
    setPage(1);
    loadProducts(1, false);
  }, [selectedCategory]);

  const handleScroll = () => {
    if (
      window.innerHeight + document.documentElement.scrollTop >=
      document.documentElement.offsetHeight - 100
    ) {
      if (hasMore && !loading) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadProducts(nextPage, true);
      }
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading, page]);

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 悬浮条 */}
      <div className="bg-white/80 backdrop-blur-md backdrop-saturate-150 border-b border-white/20 sticky top-0 z-20 px-4 py-3 flex items-center justify-start shadow-sm">
        <div className="flex items-center space-x-2">
          {/* 大学图标 */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-ios-blue">
            <path d="M12 3L2 12H5V21H10V15H14V21H19V12H22L12 3Z" fill="currentColor"/>
          </svg>
          {/* 平台名称 */}
          <span className="text-ios-blue text-lg font-semibold">凤达宿舍交易平台</span>
        </div>
      </div>
      
      {/* 搜索框 */}
      <div className="bg-white sticky top-14 z-10 px-4 py-3 border-b border-gray-200">
        <div
          onClick={() => navigate('/search')}
          className="flex items-center bg-ios-light-gray rounded-full px-4 py-2 cursor-pointer"
        >
          <Search size={18} className="text-ios-gray mr-2" />
          <span className="text-ios-gray text-sm">搜索商品</span>
        </div>
      </div>
      
      {/* 商品分类 */}
      <div className="bg-white py-3 px-4 border-b border-gray-200 overflow-x-auto">
        <div className="flex space-x-4 min-w-max">
          <div
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap cursor-pointer transition-all ${
              selectedCategory === null
                ? 'bg-ios-blue text-white'
                : 'bg-ios-light-gray text-ios-gray hover:bg-gray-200'
            }`}
          >
            全部
          </div>
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === category.id
                  ? 'bg-ios-blue text-white'
                  : 'bg-ios-light-gray text-ios-gray hover:bg-gray-200'
              }`}
            >
              {category.name}
            </div>
          ))}
        </div>
      </div>
      
      <div className="p-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {loading && <div className="text-center py-4 text-ios-gray">加载中...</div>}
        {!hasMore && products.length > 0 && (
          <div className="text-center py-4 text-ios-gray">没有更多了</div>
        )}
      </div>
    </div>
  );
};

export default Home;
