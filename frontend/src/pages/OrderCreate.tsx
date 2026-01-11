import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { productApi, Product } from '../api/product';
import { orderApi } from '../api/order';
import { useAuthStore } from '../store/authStore';
import { getImageUrl } from '../utils/image';

const OrderCreate = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('productId');
  const { token } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    shippingName: '',
    shippingPhone: '',
    shippingAddress: '',
  });

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    if (productId) {
      loadProduct();
    }
  }, [productId, token, navigate]);

  const loadProduct = async () => {
    try {
      const data = await productApi.getProductById(Number(productId));
      if (data.code === 200) {
        setProduct(data.data);
      }
    } catch (error) {
      console.error('加载商品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = await orderApi.createOrder({
        productId: Number(productId),
        ...formData,
      });

      if (data.code === 200) {
        navigate(`/order/${data.data.id}`);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '创建订单失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">加载中...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">商品不存在</div>
      </div>
    );
  }

  const mainImage = Array.isArray(product.images) && product.images.length > 0 
    ? product.images[0] 
    : '/placeholder.jpg';

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <div className="flex-1 font-medium">确认订单</div>
      </div>

      {/* 商品信息 */}
      <div className="bg-white mt-2 p-4">
        <div className="flex gap-4">
          <img
            src={getImageUrl(mainImage)}
            alt={product.title}
            className="w-20 h-20 object-cover rounded-lg bg-gray-100"
          />
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-1">{product.title}</h3>
            <div className="text-ios-blue font-semibold text-lg">
              ¥{product.price}
            </div>
          </div>
        </div>
      </div>

      {/* 收货地址表单 */}
      <form onSubmit={handleSubmit} className="mt-2 bg-white p-4">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              收货人姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.shippingName}
              onChange={(e) => setFormData({ ...formData, shippingName: e.target.value })}
              required
              className="w-full bg-ios-light-gray rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ios-blue"
              placeholder="请输入收货人姓名"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              收货人电话 <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.shippingPhone}
              onChange={(e) => setFormData({ ...formData, shippingPhone: e.target.value })}
              required
              className="w-full bg-ios-light-gray rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ios-blue"
              placeholder="请输入收货人电话"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              收货地址 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.shippingAddress}
              onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
              required
              rows={3}
              className="w-full bg-ios-light-gray rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ios-blue resize-none"
              placeholder="请输入详细收货地址"
            />
          </div>
        </div>

        {/* 订单总额 */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">订单总额</span>
            <span className="text-ios-blue font-semibold text-xl">
              ¥{product.price}
            </span>
          </div>
        </div>

        {/* 提交按钮 */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-6 bg-ios-blue text-white rounded-full py-4 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? '提交中...' : '确认下单'}
        </button>
      </form>
    </div>
  );
};

export default OrderCreate;

