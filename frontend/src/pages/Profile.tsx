import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, LogOut, Settings, Edit } from 'lucide-react';
import { authApi, UpdateProfileData } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { getUserAvatarProps } from '../utils/avatar';

const Profile = () => {
  const navigate = useNavigate();
  const { token, user, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdateProfileData>({});
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadProfile();
  }, [token, navigate]);

  useEffect(() => {
    if (user) {
      setEditForm({
        nickname: user.nickname,
        bio: user.bio,
      });
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const data = await authApi.getProfile();
      if (data.code === 200) {
        // 更新authStore中的用户信息
        useAuthStore.setState({ user: data.data });
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (user) {
      setEditForm({
        nickname: user.nickname,
        bio: user.bio,
      });
    }
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      const data = await authApi.updateProfile(editForm);
      if (data.code === 200) {
        // 更新authStore中的用户信息
        useAuthStore.setState({ user: data.data });
        setIsEditing(false);
      }
    } catch (error) {
      console.error('更新用户信息失败:', error);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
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
      {/* 用户信息卡片 */}
      <div className="bg-white mt-2 p-6">
        {!isEditing ? (
          <div className="flex items-center gap-4">
            {(() => {
              const avatarProps = getUserAvatarProps(
                user?.avatar,
                user?.nickname?.[0] || user?.username?.[0] || 'U'
              );
              
              return (
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl">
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
              <div className="text-lg font-medium text-gray-900 mb-1">
                {user?.nickname || user?.username}
              </div>
              {user?.bio && (
                <div className="text-sm text-ios-gray line-clamp-1">{user.bio}</div>
              )}
            </div>
            <button 
              onClick={handleEdit}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <Edit size={18} className="text-ios-blue" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {(() => {
                const avatarProps = getUserAvatarProps(
                  user?.avatar,
                  user?.nickname?.[0] || user?.username?.[0] || 'U'
                );
                
                return (
                  <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl">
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
              <div className="flex-1 space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">昵称</label>
                  <input
                    type="text"
                    name="nickname"
                    value={editForm.nickname || ''}
                    onChange={handleInputChange}
                    placeholder="请输入昵称"
                    className="w-full px-3 py-2 border border-gray-200 rounded-ios-md focus:outline-none focus:ring-2 focus:ring-ios-blue/50 focus:border-ios-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">楼栋</label>
                  <textarea
                    name="bio"
                    value={editForm.bio || ''}
                    onChange={handleInputChange}
                    placeholder="请输入您的楼栋信息，方便物品交接"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-ios-md focus:outline-none focus:ring-2 focus:ring-ios-blue/50 focus:border-ios-blue resize-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-ios-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={saveLoading}
              >
                {saveLoading ? '取消中...' : '取消'}
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-ios-md bg-ios-blue text-white hover:bg-ios-blue/90 transition-colors"
                disabled={saveLoading}
              >
                {saveLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 功能菜单 */}
      <div className="mt-2 bg-white">
        <div
          onClick={() => navigate('/orders')}
          className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <Package size={20} className="text-ios-blue" />
            <span className="text-gray-900">我的订单</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>

        <div
          onClick={() => navigate('/settings')}
          className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <Settings size={20} className="text-ios-blue" />
            <span className="text-gray-900">设置</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>
      </div>

      {/* 退出登录 */}
      <div className="mt-4 px-4">
        <button
          onClick={handleLogout}
          className="w-full bg-white rounded-ios-lg py-4 flex items-center justify-center gap-2 text-red-500 font-medium active:bg-gray-50"
        >
          <LogOut size={20} />
          退出登录
        </button>
      </div>

      {/* 用户详情信息 */}
      <div className="mt-2 bg-white p-4">
        <h3 className="font-medium text-gray-900 mb-3">账户信息</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-ios-gray">用户名</span>
            <span className="text-gray-900">{user?.username}</span>
          </div>
          {user?.email && (
            <div className="flex justify-between">
              <span className="text-ios-gray">邮箱</span>
              <span className="text-gray-900">{user.email}</span>
            </div>
          )}
          {user?.phone && (
            <div className="flex justify-between">
              <span className="text-ios-gray">手机号</span>
              <span className="text-gray-900">{user.phone}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

