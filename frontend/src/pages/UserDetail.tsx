import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { authApi } from '../api/auth';
import { getUserAvatarProps } from '../utils/avatar';

const UserDetail = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }
    loadUserDetail();
  }, [userId, navigate]);

  const loadUserDetail = async () => {
    try {
      const data = await authApi.getUserDetail(Number(userId));
      if (data.code === 200) {
        setUser(data.data);
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-ios-light-gray flex items-center justify-center">
        <div className="text-ios-gray">用户不存在</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 头部导航 */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-100">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft size={20} className="text-gray-900" />
            </button>
            <div className="text-lg font-medium text-gray-900">用户资料</div>
          </div>
        </div>
      </div>

      {/* 用户信息卡片 */}
      <div className="bg-white mt-2 p-6">
        <div className="flex items-center gap-4">
          {(() => {
            const avatarProps = getUserAvatarProps(
              user?.avatar,
              user?.nickname?.[0] || user?.username?.[0] || 'U'
            );
            
            return (
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl">
                <div 
                  className="w-full h-full rounded-full flex items-center justify-center text-white text-2xl font-semibold"
                  style={{ backgroundColor: avatarProps.backgroundColor }}
                >
                  {avatarProps.type === 'emoji' ? (
                    <span>{avatarProps.content}</span>
                  ) : (
                    <span>{avatarProps.content}</span>
                  )}
                </div>
              </div>
            );
          })()}
          <div className="flex-1">
            <div className="text-xl font-medium text-gray-900 mb-1">
              {user?.nickname || user?.username}
            </div>
            {user?.bio && (
              <div className="text-sm text-ios-gray">{user.bio}</div>
            )}
          </div>
        </div>
      </div>

      {/* 用户信息 */}
      <div className="mt-2 bg-white">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <span className="text-ios-gray">用户名</span>
          <span className="text-gray-900">{user.username}</span>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;