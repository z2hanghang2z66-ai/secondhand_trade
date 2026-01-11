import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, CircleDollarSign, CreditCard } from 'lucide-react';
import { orderApi, Order } from '../api/order';
import { paymentApi } from '../api/payment';
import { useAuthStore } from '../store/authStore';
import { getImageUrl } from '../utils/image';

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadOrder();
  }, [id, token, navigate]);

  const loadOrder = async () => {
    try {
      const data = await orderApi.getOrderById(Number(id));
      console.log('订单数据:', data);
      console.log('订单数据类型:', typeof data);
      if (data.code === 200) {
        console.log('订单数据data:', data.data);
        console.log('订单data类型:', typeof data.data);
        console.log('订单createdAt:', data.data?.createdAt);
        console.log('订单createdAt类型:', typeof data.data?.createdAt);
        console.log('订单createdAt长度:', typeof data.data?.createdAt === 'string' ? data.data?.createdAt?.length : '不是字符串');
        console.log('订单createdAt前10个字符:', typeof data.data?.createdAt === 'string' ? data.data?.createdAt?.substring(0, 10) : '不是字符串');
        setOrder(data.data);
      }
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (method: 'wechat' | 'alipay') => {
    try {
      const data = await paymentApi.createPayment({
        orderId: Number(id),
        paymentMethod: method,
      });

      if (data.code === 200) {
        // 模拟支付成功（实际项目中应该调用真实支付接口）
        alert('支付成功（模拟）');
        loadOrder();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '支付失败');
    }
  };

  const handleShip = async () => {
    try {
      const data = await orderApi.updateOrderStatus(Number(id), {
        status: 'pending_receipt',
      });

      if (data.code === 200) {
        alert('发货成功');
        loadOrder();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '发货失败');
    }
  };

  const handleConfirmReceipt = async () => {
    try {
      const data = await orderApi.updateOrderStatus(Number(id), {
        status: 'completed',
      });

      if (data.code === 200) {
        alert('收货成功');
        loadOrder();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '确认收货失败');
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

  const formatDate = (date: any) => {
    console.log('formatDate输入:', date);
    console.log('formatDate输入类型:', typeof date);
    
    if (!date) return '未知时间';
    
    try {
      let d: Date;
      
      // 如果是对象，尝试转换为字符串
      if (typeof date === 'object') {
        // 检查是否有toISOString方法（Date对象）
        if (date.toISOString) {
          d = date;
        } else {
          // 如果是普通对象，尝试将其转换为JSON字符串
          date = JSON.stringify(date);
          d = new Date(date);
        }
      } else if (typeof date === 'string') {
        // 尝试直接解析字符串
        d = new Date(date);
      } else {
        // 其他类型，直接转换
        d = new Date(date);
      }
      
      if (isNaN(d.getTime())) {
        console.log('日期无效:', date);
        return '未知时间';
      }
      
      // 显示年月日和时间
      const result = d.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      console.log('格式化结果:', result);
      return result;
    } catch (e) {
      console.error('日期格式化错误:', e, '原始日期:', date);
      return '未知时间';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">加载中...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">订单不存在</div>
      </div>
    );
  }

  const isBuyer = order.buyer.id === user?.id;
  const firstItem = order.items[0];
  const itemImage = firstItem?.productImage || '/placeholder.jpg';

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <div className="flex-1 font-medium">订单详情</div>
      </div>

      {/* 订单状态 */}
      <div className="bg-white mt-2 p-4">
        <div className="text-center py-4">
          <div className="text-2xl font-semibold mb-2">{getStatusText(order.status)}</div>
          <div className="text-sm text-ios-gray">订单号: {order.orderNo}</div>
          <div className="text-sm text-ios-gray mt-1">
            创建时间: {formatDate(order.createdAt)}
          </div>
        </div>
      </div>

      {/* 商品信息 */}
      <div className="bg-white mt-2 p-4">
        <div className="flex gap-4">
          <img
            src={getImageUrl(itemImage)}
            alt={firstItem?.productTitle}
            className="w-24 h-24 object-cover rounded-lg bg-gray-100"
          />
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-2">{firstItem?.productTitle}</h3>
            <div className="text-ios-blue font-semibold text-lg">
              ¥{order.totalAmount}
            </div>
          </div>
        </div>
      </div>

      {/* 卖家信息 */}
      <div className="bg-white mt-2 p-4">
        <h3 className="font-medium text-gray-900 mb-3">卖家信息</h3>
        <div className="space-y-2 text-sm">
          <div className="flex">
            <span className="text-ios-gray w-20">卖家昵称:</span>
            <span className="text-gray-900">{order.seller?.nickname || order.seller?.username || '未知'}</span>
          </div>
        </div>
      </div>

      {/* 收货信息 */}
      <div className="bg-white mt-2 p-4">
        <h3 className="font-medium text-gray-900 mb-3">收货信息</h3>
        <div className="space-y-2 text-sm">
          <div className="flex">
            <span className="text-ios-gray w-20">收货人:</span>
            <span className="text-gray-900">{order.shippingName}</span>
          </div>
          <div className="flex">
            <span className="text-ios-gray w-20">电话:</span>
            <span className="text-gray-900">{order.shippingPhone}</span>
          </div>
          <div className="flex">
            <span className="text-ios-gray w-20">地址:</span>
            <span className="text-gray-900 flex-1">{order.shippingAddress}</span>
          </div>
        </div>
      </div>

      {/* 物流信息 */}
      {(order as any).logistics && (order as any).logistics.length > 0 && (
        <div className="bg-white mt-2 p-4">
          <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Truck size={20} />
            物流信息
          </h3>
          <div className="space-y-2 text-sm">
            {(order as any).logistics.map((logistic: any) => (
              <div key={logistic.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-900 font-medium">
                    {logistic.carrier}
                  </span>
                  <span className="text-ios-gray">{logistic.trackingNo}</span>
                </div>
                {logistic.statusDescription && (
                  <div className="text-ios-gray">{logistic.statusDescription}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      {isBuyer && order.status === 'pending_payment' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-8 z-10" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="text-center text-sm font-medium text-gray-700 mb-3">选择支付方式</div>
          <div className="flex gap-3">
            <button
              onClick={() => handlePay('wechat')}
              className="flex-1 bg-ios-blue text-white rounded-full py-3 font-medium flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-shadow"
            >
              <CircleDollarSign size={20} />
              微信支付
            </button>
            <button
              onClick={() => handlePay('alipay')}
              className="flex-1 bg-green-500 text-white rounded-full py-3 font-medium flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-shadow"
            >
              <CreditCard size={20} />
              支付宝
            </button>
          </div>
          <div className="text-center text-xs text-gray-500 mt-3">
            点击支付即表示您同意支付条款
          </div>
        </div>
      )}

      {!isBuyer && order.status === 'pending_shipment' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-8 z-10" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <button
            onClick={handleShip}
            className="w-full bg-ios-blue text-white rounded-full py-3 font-medium"
          >
            发货
          </button>
        </div>
      )}

      {isBuyer && order.status === 'pending_receipt' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-8 z-10" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <button
            onClick={handleConfirmReceipt}
            className="w-full bg-ios-blue text-white rounded-full py-3 font-medium"
          >
            确认收货
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;

