// 预设头像列表
export const presetAvatars = [
  { id: 'avatar-1', emoji: '🐶', color: '#FFD700' },
  { id: 'avatar-2', emoji: '🐱', color: '#FF69B4' },
  { id: 'avatar-3', emoji: '🐼', color: '#9370DB' },
  { id: 'avatar-4', emoji: '🐨', color: '#4682B4' },
  { id: 'avatar-5', emoji: '🐻', color: '#8B4513' },
  { id: 'avatar-6', emoji: '🐰', color: '#FFB6C1' },
  { id: 'avatar-7', emoji: '🦁', color: '#FF4500' },
  { id: 'avatar-8', emoji: '🐯', color: '#FF8C00' },
  { id: 'avatar-9', emoji: '🐸', color: '#32CD32' },
  { id: 'avatar-10', emoji: '🐵', color: '#D2691E' },
  { id: 'avatar-11', emoji: '🦊', color: '#FF6347' },
  { id: 'avatar-12', emoji: '🐮', color: '#708090' },
];

// 根据头像ID获取头像信息
export const getPresetAvatar = (avatarId?: string) => {
  if (!avatarId) return null;
  return presetAvatars.find(avatar => avatar.id === avatarId);
};

// 获取用户头像显示组件的props
export const getUserAvatarProps = (avatarId?: string, fallbackText?: string) => {
  if (!avatarId) {
    return {
      type: 'text' as const,
      content: fallbackText || 'U',
      backgroundColor: '#007AFF' // iOS蓝色
    };
  }

  const presetAvatar = getPresetAvatar(avatarId);
  if (presetAvatar) {
    return {
      type: 'emoji' as const,
      content: presetAvatar.emoji,
      backgroundColor: presetAvatar.color
    };
  } else {
    return {
      type: 'text' as const,
      content: fallbackText || 'U',
      backgroundColor: '#007AFF' // iOS蓝色
    };
  }
};