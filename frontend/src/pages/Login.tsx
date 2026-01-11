import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login(formData);
      if (response.code === 200) {
        setAuth(response.data.user, response.data.token);
        navigate('/');
      } else {
        setError(response.message || '登录失败');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8">登录</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              placeholder="用户名/邮箱/手机号"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-ios-lg focus:outline-none focus:ring-2 focus:ring-ios-blue focus:border-transparent"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="密码"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-ios-lg focus:outline-none focus:ring-2 focus:ring-ios-blue focus:border-transparent"
              required
            />
          </div>
          {error && <div className="text-red-500 text-sm text-center">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ios-blue text-white py-3 rounded-ios-lg font-medium active:opacity-80 disabled:opacity-50"
          >
            {loading ? '登录中...' : '登录'}
          </button>
          <div className="text-center text-sm text-ios-gray">
            还没有账号？{' '}
            <Link to="/register" className="text-ios-blue">
              立即注册
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
