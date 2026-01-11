import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { productApi } from '../api/product';
import api from '../api/axios';
import { getImageUrl } from '../utils/image';

const Publish = () => {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    originalPrice: '',
    condition: 'good',
    categoryId: '',
    images: [] as string[],
  });

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const loadCategories = async () => {
      try {
        const response = await productApi.getCategories();
        if (response.code === 200) {
          setCategories(response.data || []);
        }
      } catch (error) {
        console.error('加载分类失败:', error);
      }
    };

    loadCategories();
  }, [token, navigate]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setLoading(true);
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append('image', file);

        const response = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const data = response as unknown as { code: number; data?: { url?: string }; message?: string };

        if (data.code === 200 && data.data && data.data.url) {
          return data.data.url;
        } else {
          throw new Error(data.message || '上传失败');
        }
      });

      const urls = await Promise.all(uploadPromises);
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...urls],
      }));
    } catch (error) {
      console.error('上传图片失败:', error);
      alert('上传图片失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.categoryId) {
      alert('请填写标题、价格和分类');
      return;
    }

    if (formData.images.length === 0) {
      alert('请至少上传一张图片');
      return;
    }

    setLoading(true);
    try {
      const response = await productApi.createProduct(formData);
      if (response.code === 200) {
        alert('发布成功');
        navigate('/');
      } else {
        alert(response.message || '发布失败');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '发布失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ios-light-gray p-4">
      <h1 className="text-2xl font-bold mb-6">发布商品</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">商品图片 *</label>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {formData.images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={getImageUrl(image)}
                  alt={`预览 ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg bg-gray-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({
                      ...prev,
                      images: prev.images.filter((_, i) => i !== index),
                    }));
                  }}
                  className="absolute top-1 right-1 bg-black/50 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                >
                  ×
                </button>
              </div>
            ))}
            {formData.images.length < 9 && (
              <label className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <span className="text-ios-gray">+</span>
              </label>
            )}
          </div>
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">商品标题 *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
            placeholder="请输入商品标题"
          />
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">商品描述</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
            rows={4}
            placeholder="请输入商品描述"
          />
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">分类 *</label>
          <select
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
          >
            <option value="">请选择分类</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">新旧程度</label>
          <select
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
          >
            <option value="new">全新</option>
            <option value="like_new">几乎全新</option>
            <option value="good">良好</option>
            <option value="fair">一般</option>
            <option value="poor">较差</option>
          </select>
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">售价 * (元)</label>
          <input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
            placeholder="0.00"
          />
        </div>

        <div className="bg-white rounded-ios-lg p-4">
          <label className="block text-sm font-medium mb-2">原价 (元)</label>
          <input
            type="number"
            step="0.01"
            value={formData.originalPrice}
            onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-ios-blue"
            placeholder="0.00"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ios-blue text-white py-4 rounded-ios-lg font-medium text-lg active:opacity-80 disabled:opacity-50"
        >
          {loading ? '发布中...' : '发布商品'}
        </button>
      </form>
    </div>
  );
};

export default Publish;
