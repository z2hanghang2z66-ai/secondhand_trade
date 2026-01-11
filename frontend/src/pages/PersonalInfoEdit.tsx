import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, UpdateProfileData } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { getUserAvatarProps } from '../utils/avatar';

const PersonalInfoEdit = () => {
  const navigate = useNavigate();
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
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
        useAuthStore.setState({ user: data.data });
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      const data = await authApi.updateProfile(editForm);
      if (data.code === 200) {
        useAuthStore.setState({ user: data.data });
        navigate('/settings');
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
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 flex items-center justify-between px-4 py-3 safe-area-inset-top">
        <button onClick={() => navigate('/settings')} className="p-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold">个人信息</h1>
        <button
          onClick={handleSave}
          disabled={saveLoading}
          className="px-4 py-2 text-sm font-medium text-ios-blue"
        >
          {saveLoading ? '保存中...' : '保存'}
        </button>
      </div>

      {/* 编辑表单 */}
      <div className="bg-white mt-2 p-6">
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
      </div>

      {/* 用户账户信息 */}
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

export default PersonalInfoEdit;