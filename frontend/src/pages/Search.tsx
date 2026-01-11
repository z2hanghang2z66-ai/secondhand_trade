import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X, Filter } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productApi, Product } from '../api/product';

const Search = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
    categoryId: '',
    minPrice: '',
    maxPrice: '',
    condition: '',
  });

  useEffect(() => {
    if (keyword) {
      searchProducts();
    }
  }, [searchParams]);

  const searchProducts = async () => {
    setLoading(true);
    try {
      const params: any = {
        keyword,
        page: 1,
        limit: 50,
      };

      if (filters.categoryId) params.categoryId = Number(filters.categoryId);
      if (filters.minPrice) params.minPrice = Number(filters.minPrice);
      if (filters.maxPrice) params.maxPrice = Number(filters.maxPrice);
      if (filters.condition) params.condition = filters.condition;

      const response = await productApi.getProducts(params);
      if (response.code === 200) {
        setProducts(response.data.products || []);
      }
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    searchProducts();
  };

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 搜索栏 */}
      <div className="bg-white sticky top-0 z-10 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-1">
            <X size={20} className="text-gray-600" />
          </button>
          <div className="flex-1 flex items-center bg-ios-light-gray rounded-full px-4 py-2">
            <SearchIcon size={18} className="text-ios-gray mr-2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              placeholder="搜索商品"
              className="flex-1 bg-transparent outline-none text-sm"
            />
          </div>
          <button
            onClick={handleSearch}
            className="text-ios-blue text-sm font-medium px-2"
          >
            搜索
          </button>
        </div>

        {/* 筛选按钮 */}
        <div className="mt-2 flex items-center gap-2">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-1 text-sm text-ios-gray px-3 py-1 rounded-full bg-ios-light-gray"
          >
            <Filter size={14} />
            筛选
          </button>
        </div>

        {/* 筛选面板 */}
        {showFilter && (
          <div className="mt-3 p-3 bg-ios-light-gray rounded-ios">
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">价格范围</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    placeholder="最低价"
                    className="flex-1 bg-white rounded px-3 py-2 text-sm"
                  />
                  <span className="text-ios-gray">-</span>
                  <input
                    type="number"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    placeholder="最高价"
                    className="flex-1 bg-white rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">新旧程度</label>
                <select
                  value={filters.condition}
                  onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
                  className="w-full bg-white rounded px-3 py-2 text-sm"
                >
                  <option value="">全部</option>
                  <option value="new">全新</option>
                  <option value="like_new">几乎全新</option>
                  <option value="good">良好</option>
                  <option value="fair">一般</option>
                  <option value="poor">较差</option>
                </select>
              </div>
              <button
                onClick={() => {
                  setShowFilter(false);
                  searchProducts();
                }}
                className="w-full bg-ios-blue text-white rounded-full py-2 text-sm font-medium"
              >
                应用筛选
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 搜索结果 */}
      <div className="p-4">
        {loading ? (
          <div className="text-center py-8 text-ios-gray">搜索中...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-ios-gray">
            {keyword ? '未找到相关商品' : '请输入关键词搜索'}
          </div>
        ) : (
          <>
            <div className="mb-3 text-sm text-ios-gray">
              找到 {products.length} 个商品
            </div>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default Search;

