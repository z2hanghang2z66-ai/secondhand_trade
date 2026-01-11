import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { orderApi, Order } from '../api/order';
import { useAuthStore } from '../store/authStore';
import { getImageUrl } from '../utils/image';

const OrderList = () => {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller'>('buyer');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [token, activeTab, statusFilter, navigate]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderApi.getOrders({
        role: activeTab,
        status: statusFilter || undefined,
      });
      if (data.code === 200) {
        setOrders(data.data || []);
      }
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending_payment: '待付款',
      pending_shipment: '待发货',
      pending_receipt: '待收货',
      completed: '已完成',
      cancelled: '已取消',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending_payment: 'text-orange-500',
      pending_shipment: 'text-blue-500',
      pending_receipt: 'text-green-500',
      completed: 'text-gray-500',
      cancelled: 'text-red-500',
    };
    return colorMap[status] || 'text-gray-500';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center justify-around px-4 py-3">
          <button
            onClick={() => setActiveTab('buyer')}
            className={`flex-1 py-2 font-medium ${
              activeTab === 'buyer' ? 'text-ios-blue border-b-2 border-ios-blue' : 'text-ios-gray'
            }`}
          >
            我买的
          </button>
          <button
            onClick={() => setActiveTab('seller')}
            className={`flex-1 py-2 font-medium ${
              activeTab === 'seller' ? 'text-ios-blue border-b-2 border-ios-blue' : 'text-ios-gray'
            }`}
          >
            我卖的
          </button>
        </div>

        {/* 状态筛选 */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-4 py-1 rounded-full text-sm whitespace-nowrap ${
              statusFilter === ''
                ? 'bg-ios-blue text-white'
                : 'bg-ios-light-gray text-gray-600'
            }`}
          >
            全部
          </button>
          {['pending_payment', 'pending_shipment', 'pending_receipt', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1 rounded-full text-sm whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-ios-blue text-white'
                  : 'bg-ios-light-gray text-gray-600'
              }`}
            >
              {getStatusText(status)}
            </button>
          ))}
        </div>
      </div>

      {/* 订单列表 */}
      <div className="p-4">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Package size={64} className="text-ios-gray mb-4" />
            <div className="text-ios-gray">暂无订单</div>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const firstItem = order.items[0];
              const itemImage = firstItem?.productImage || '/placeholder.jpg';

              return (
                <div
                  key={order.id}
                  onClick={() => navigate(`/order/${order.id}`)}
                  className="bg-white rounded-ios-lg p-4 cursor-pointer active:opacity-70 transition-opacity"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-ios-gray">
                      订单号: {order.orderNo}
                    </span>
                    <span className={`text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>

                  <div className="flex gap-4">
                    <img
                      src={getImageUrl(itemImage)}
                      alt={firstItem?.productTitle}
                      className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                        {firstItem?.productTitle || '商品已下架'}
                      </h3>
                      <div className="text-ios-gray text-sm mb-2">
                        {formatDate(order.createdAt)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-ios-blue font-semibold text-lg">
                          ¥{order.totalAmount}
                        </span>
                        {activeTab === 'buyer' && order.status === 'pending_payment' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/order/${order.id}`);
                            }}
                            className="bg-ios-blue text-white px-4 py-1.5 rounded-full text-sm font-medium"
                          >
                            去支付
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderList;

