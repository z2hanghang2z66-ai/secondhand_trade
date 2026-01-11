import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, ShoppingCart } from 'lucide-react';
import { productApi, Product } from '../api/product';
import { useAuthStore } from '../store/authStore';
import { getImageUrl } from '../utils/image';
import { getUserAvatarProps } from '../utils/avatar';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const data = await productApi.getProductById(Number(id));
        if (data.code === 200) {
          setProduct(data.data);
        }
      } catch (error) {
        console.error('加载商品失败:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  const handleBuy = () => {
    if (!token) {
      navigate('/login');
      return;
    }
    navigate(`/order/create?productId=${id}`);
  };

  const handleChat = async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    if (!user || !product) return;

    try {
      const { chatApi } = await import('../api/chat');
      const data = await chatApi.getOrCreateChat({
        otherUserId: product.seller.id,
        productId: product.id,
      });
      if (data.code === 200) {
        navigate(`/chat/${data.data.id}`);
      }
    } catch (error) {
      console.error('创建聊天失败:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-ios-gray">加载中...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-ios-gray">商品不存在</div>
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* 图片轮播 */}
      <div className="relative w-full h-96 bg-gray-100">
        {images.length > 0 ? (
          <>
            <img
              src={getImageUrl(images[currentImageIndex] as string)}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {images.length > 1 && (
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-2 h-2 rounded-full ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ios-gray">
            暂无图片
          </div>
        )}
      </div>

      {/* 商品信息 */}
      <div className="p-4 bg-white border-b border-gray-200">
        <h1 className="text-2xl font-semibold mb-2">{product.title}</h1>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-ios-blue text-3xl font-bold">¥{product.price}</span>
          {product.originalPrice && (
            <span className="text-ios-gray text-lg line-through">
              ¥{product.originalPrice}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-ios-gray">
          <span>浏览量: {product.viewCount || 0}</span>
          <span>•</span>
          <span>分类: {product.category.name}</span>
          <span>•</span>
          <span>
            新旧程度: 
            {product.condition === 'new' && '全新'}
            {product.condition === 'like_new' && '几乎全新'}
            {product.condition === 'good' && '良好'}
            {product.condition === 'fair' && '一般'}
            {product.condition === 'poor' && '较差'}
            {product.condition === 'used' && '二手'}
          </span>
        </div>
      </div>

      {/* 卖家信息 */}
      <div
        onClick={() => navigate(`/user/${product.seller.id}`)}
        className="p-4 bg-white border-b border-gray-200 flex items-center gap-3 cursor-pointer active:opacity-70"
      >
        {(() => {
          const avatarProps = getUserAvatarProps(
            product.seller.avatar,
            product.seller?.nickname?.[0] || product.seller?.username?.[0] || 'U'
          );
          
          return (
            <div className="w-12 h-12 rounded-full flex items-center justify-center">
              <div 
                className="w-full h-full rounded-full flex items-center justify-center text-white font-semibold"
                style={{ backgroundColor: avatarProps.backgroundColor }}
              >
                {avatarProps.type === 'emoji' ? (
                  <span className="text-lg">{avatarProps.content}</span>
                ) : (
                  <span>{avatarProps.content}</span>
                )}
              </div>
            </div>
          );
        })()}
        <div className="flex-1">
          <div className="font-medium">
            {product.seller.nickname || product.seller.username}
          </div>
        </div>
      </div>

      {/* 商品描述 */}
      <div className="p-4 bg-white border-b border-gray-200">
        <h2 className="font-semibold mb-2">商品描述</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{product.description || '暂无描述'}</p>
      </div>

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex gap-2 p-4 safe-area-inset-bottom">
        <button
          onClick={handleChat}
          className="flex-1 bg-ios-light-gray text-ios-blue py-3 rounded-ios-lg font-medium flex items-center justify-center gap-2 active:opacity-80"
        >
          <MessageCircle size={20} />
          联系卖家
        </button>
        <button
          onClick={handleBuy}
          className="flex-1 bg-ios-blue text-white py-3 rounded-ios-lg font-medium flex items-center justify-center gap-2 active:opacity-80"
        >
          <ShoppingCart size={20} />
          立即购买
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
