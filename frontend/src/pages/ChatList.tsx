import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { chatApi, type Chat } from '../api/chat';
import { getUserAvatarProps } from '../utils/avatar';

const ChatList = () => {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    loadChats();
  }, [token, navigate]);

  const loadChats = async () => {
    try {
      const response = await chatApi.getChatList();
      if (response.code === 200) {
        setChats(response.data || []);
      }
    } catch (error) {
      console.error('加载聊天列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time: string) => {
    const date = new Date(time);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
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
      {chats.length === 0 ? (
        <div className="flex items-center justify-center h-full py-20">
          <div className="text-ios-gray">暂无聊天记录</div>
        </div>
      ) : (
        <div className="bg-white">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="flex items-center gap-3 p-4 border-b border-gray-100 cursor-pointer active:bg-gray-50"
            >
              {(() => {
                const avatarProps = getUserAvatarProps(
                  chat.otherUser?.avatar,
                  chat.otherUser?.nickname?.[0] || chat.otherUser?.username?.[0] || 'U'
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
                        <span className="text-sm">{avatarProps.content}</span>
                      )}
                    </div>
                  </div>
                );
              })()}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="font-medium truncate">
                    {chat.otherUser?.nickname || chat.otherUser?.username}
                  </div>
                  {chat.unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-ios-gray truncate flex-1">
                    {typeof chat.lastMessage === 'string' ? chat.lastMessage : chat.lastMessage?.content || '暂无消息'}
                  </p>
                  <span className="text-xs text-ios-gray ml-2">
                    {chat.lastMessageAt ? formatTime(chat.lastMessageAt) : ''}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;
