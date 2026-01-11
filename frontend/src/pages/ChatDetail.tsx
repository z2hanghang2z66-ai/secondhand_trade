import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { chatApi, type Message } from '../api/chat';
import { useAuthStore } from '../store/authStore';
import { initSocket } from '../utils/socket';

const ChatDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [receiverId, setReceiverId] = useState<number | null>(null);
  const [otherUser, setOtherUser] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);

  useEffect(() => {
    if (!token || !user) {
      navigate('/login');
      return;
    }

    loadMessages();
    initSocketConnection();

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave_chat', { chatId: Number(id) });
      }
    };
  }, [id, token, user, navigate]);

  const initSocketConnection = () => {
    const socket = initSocket();
    socketRef.current = socket;

    socket.emit('join_chat', { chatId: Number(id) });

    socket.on('receive_message', (message: Message) => {
      // 如果是当前用户发送的消息，检查是否有临时消息需要替换
      if (message.senderId === user?.id) {
        setMessages((prev) => {
          const existingIndex = prev.findIndex(m => temporaryMessages.has(m.id));
          if (existingIndex !== -1) {
            // 替换临时消息为真实消息
            const updated = [...prev];
            updated[existingIndex] = message;
            // 记录需要移除的临时消息ID
            const tempIdToRemove = prev[existingIndex].id;
            // 延迟移除临时消息ID记录
            setTimeout(() => {
              setTemporaryMessages((prevSet) => {
                const newSet = new Set(prevSet);
                newSet.delete(tempIdToRemove);
                return newSet;
              });
            }, 0);
            return updated;
          }
          return [...prev, message];
        });
      } else {
        // 如果是其他用户发送的消息，直接添加
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on('new_message', (message: Message) => {
      // 如果是当前用户发送的消息，检查是否有临时消息需要替换
      if (message.senderId === user?.id) {
        setMessages((prev) => {
          // 避免重复消息
          if (prev.find((m) => m.id === message.id && !temporaryMessages.has(m.id))) {
            return prev;
          }
          const existingIndex = prev.findIndex(m => temporaryMessages.has(m.id));
          if (existingIndex !== -1) {
            // 替换临时消息为真实消息
            const updated = [...prev];
            updated[existingIndex] = message;
            // 记录需要移除的临时消息ID
            const tempIdToRemove = prev[existingIndex].id;
            // 延迟移除临时消息ID记录
            setTimeout(() => {
              setTemporaryMessages((prevSet) => {
                const newSet = new Set(prevSet);
                newSet.delete(tempIdToRemove);
                return newSet;
              });
            }, 0);
            return updated;
          }
          return [...prev, message];
        });
      } else {
        // 如果是其他用户发送的消息
        setMessages((prev) => {
          // 避免重复消息
          if (prev.find((m) => m.id === message.id)) {
            return prev;
          }
          return [...prev, message];
        });
      }
    });
  };

  const loadMessages = async () => {
    try {
      // 获取聊天详情
    const chatResponse = await chatApi.getChatById(Number(id!));
    if (chatResponse.code === 200 && chatResponse.data) {
      // 从聊天参与者中获取对方用户ID
      const chat = chatResponse.data;
      if (chat.user1 && chat.user2) {
        const otherUserInfo = chat.user1.id === user?.id ? chat.user2 : chat.user1;
        if (otherUserInfo) {
          setReceiverId(otherUserInfo.id);
          setOtherUser(otherUserInfo);
        }
      }
    }

      // 获取消息列表
      const response = await chatApi.getMessages(Number(id!));
      if (response.code === 200) {
        const messageList = response.data || [];
        setMessages(messageList);
      }
    } catch (error) {
      console.error('加载消息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const [temporaryMessages, setTemporaryMessages] = useState<Set<number>>(new Set());

  const handleSend = async () => {
    if (!inputValue.trim() || !socketRef.current || !receiverId) {
      if (!receiverId) {
        alert('无法发送消息，请刷新页面重试');
      }
      return;
    }

    const messageContent = inputValue.trim();
    setInputValue('');

    // 生成临时ID
    const tempId = Date.now();
    
    // 乐观更新：立即将消息添加到本地状态
    const temporaryMessage: Message = {
      id: tempId,
      chatId: Number(id),
      senderId: user!.id,
      content: messageContent,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, temporaryMessage]);
    
    // 记录临时消息ID
    setTemporaryMessages((prev) => new Set(prev).add(tempId));

    // 发送消息通过 Socket.IO
    socketRef.current.emit('send_message', {
      chatId: Number(id),
      receiverId,
      content: messageContent,
      messageType: 'text',
    });
  };

  const formatTime = (time?: string) => {
    // 严格检查时间参数
    if (!time || typeof time !== 'string') return '';
    
    try {
      const date = new Date(time);
      // 确保日期有效
      if (isNaN(date.getTime())) return '';
      
      return date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      // 捕获任何日期解析错误
      return '';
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
    <div className="min-h-screen bg-ios-light-gray flex flex-col">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <div className="flex-1 font-medium">
          {otherUser && (
            <button 
              onClick={() => navigate(`/user/${otherUser.id}`)}
              className="hover:text-ios-blue transition-colors"
            >
              {otherUser.nickname || otherUser.username}
            </button>
          )}
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => {
          const isOwn = message.senderId === user?.id;
          return (
            <div
              key={message.id}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                <div
                  className={`rounded-ios px-4 py-2 ${
                    isOwn
                      ? 'bg-ios-blue text-white'
                      : 'bg-white text-gray-900'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                </div>
                <span className="text-xs text-ios-gray mt-1 px-1">
                  {formatTime(message.createdAt)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="输入消息..."
            className="flex-1 bg-ios-light-gray rounded-full px-4 py-2 text-sm focus:outline-none"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="bg-ios-blue text-white rounded-full p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatDetail;

