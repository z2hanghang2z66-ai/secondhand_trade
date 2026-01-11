import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { presetAvatars, getUserAvatarProps } from '../utils/avatar';

const AvatarSettings = () => {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [currentAvatar, setCurrentAvatar] = useState<string | undefined>(user?.avatar);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 返回上一页
  const handleBack = () => {
    navigate('/settings');
  };

  // 加载用户当前头像
  useEffect(() => {
    const loadUserAvatar = async () => {
      if (!token) {
        navigate('/login');
        return;
      }
      
      try {
        setLoading(true);
        const data = await authApi.getProfile();
        if (data.code === 200) {
          setCurrentAvatar(data.data.avatar);
        }
      } catch (error) {
        console.error('加载用户头像失败:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserAvatar();
  }, [token, navigate]);

  // 选择头像
  const handleAvatarSelect = (avatarId: string) => {
    setCurrentAvatar(avatarId);
  };

  // 保存头像
  const handleSave = async () => {
    if (!currentAvatar) return;
    
    try {
      setSaving(true);
      const data = await authApi.updateProfile({ avatar: currentAvatar });
      if (data.code === 200) {
        // 更新本地存储的用户信息
        useAuthStore.setState({ user: data.data });
        navigate('/settings');
      }
    } catch (error) {
      console.error('保存头像失败:', error);
    } finally {
      setSaving(false);
    }
  };

  // 渲染头像组件
  const renderAvatar = (avatar: { id: string; emoji: string; color: string }, isSelected: boolean) => (
    <div 
      key={avatar.id}
      onClick={() => handleAvatarSelect(avatar.id)}
      className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl cursor-pointer transition-all ${isSelected ? 'ring-4 ring-ios-blue scale-110' : 'hover:scale-105'}`}
      style={{ backgroundColor: avatar.color }}
    >
      {avatar.emoji}
    </div>
  );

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
        <button onClick={handleBack} className="p-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold">选择头像</h1>
        <button 
          onClick={handleSave}
          className="text-ios-blue font-medium"
          disabled={saving}
        >
          {saving ? '保存中...' : '保存'}
        </button>
      </div>

      {/* 当前头像 */}
      <div className="mt-8 px-4 flex flex-col items-center">
        <div className="text-gray-500 mb-4">当前头像</div>
        <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl mb-8">
          {(() => {
            const avatarProps = getUserAvatarProps(
              currentAvatar,
              user?.nickname?.[0] || user?.username?.[0] || 'U'
            );
            
            return (
              <div 
                className="w-full h-full rounded-full flex items-center justify-center text-white text-4xl font-semibold"
                style={{ backgroundColor: avatarProps.backgroundColor }}
              >
                {avatarProps.type === 'emoji' ? (
                  <span>{avatarProps.content}</span>
                ) : (
                  <span>{avatarProps.content}</span>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {/* 选择头像 */}
      <div className="px-4 mt-8">
        <div className="text-gray-500 mb-4">选择头像</div>
        <div className="grid grid-cols-4 gap-4">
          {presetAvatars.map(avatar => renderAvatar(avatar, currentAvatar === avatar.id))}
        </div>
      </div>
    </div>
  );
};

export default AvatarSettings;