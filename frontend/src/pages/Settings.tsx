import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const navigate = useNavigate();

  // 返回上一页
  const handleBack = () => {
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-ios-light-gray">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 flex items-center justify-between px-4 py-3 safe-area-inset-top">
        <button onClick={handleBack} className="p-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold">设置</h1>
        <div className="w-8"></div>
      </div>

      {/* 设置内容 */}
      <div className="mt-2 bg-white">
        <div 
          onClick={() => navigate('/settings/personal-info')}
          className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ios-blue">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="text-gray-900">个人信息</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>

        <div 
          onClick={() => navigate('/settings/avatar')}
          className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ios-blue">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="text-gray-900">头像设置</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>



        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50">
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ios-blue">
              <path d="m2 12 5 5L22 2" />
              <path d="M14.5 9.5 22 2" />
            </svg>
            <span className="text-gray-900">关于我们</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>

        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50">
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ios-blue">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <span className="text-gray-900">帮助与反馈</span>
          </div>
          <span className="text-ios-gray">›</span>
        </div>

        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50">
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ios-blue">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <path d="M7 16h.01" />
              <path d="M11 16h.01" />
              <path d="M15 16h.01" />
            </svg>
            <span className="text-gray-900">清理缓存</span>
          </div>
          <span className="text-ios-gray">0.0MB</span>
        </div>
      </div>

      {/* 版本信息 */}
      <div className="mt-4 text-center text-sm text-ios-gray">
        版本号 1.0.0
      </div>
    </div>
  );
};

export default Settings;