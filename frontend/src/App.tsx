import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductDetail from './pages/ProductDetail';
import Publish from './pages/Publish';
import ChatList from './pages/ChatList';
import ChatDetail from './pages/ChatDetail';
import Search from './pages/Search';
import OrderCreate from './pages/OrderCreate';
import OrderList from './pages/OrderList';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import UserDetail from './pages/UserDetail';
import AvatarSettings from './pages/AvatarSettings';
import PersonalInfoEdit from './pages/PersonalInfoEdit';

// 路由守卫组件
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  return token ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 公开路由 */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/user/:userId" element={<UserDetail />} />
        
        {/* 需要布局的路由 */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          
          {/* 需要登录的路由 */}
          <Route
            path="/publish"
            element={
              <PrivateRoute>
                <Publish />
              </PrivateRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <PrivateRoute>
                <ChatList />
              </PrivateRoute>
            }
          />
          <Route
            path="/chat/:id"
            element={
              <PrivateRoute>
                <ChatDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/order/create"
            element={
              <PrivateRoute>
                <OrderCreate />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <OrderList />
              </PrivateRoute>
            }
          />
          <Route
            path="/order/:id"
            element={
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings/avatar"
            element={
              <PrivateRoute>
                <AvatarSettings />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings/personal-info"
            element={
              <PrivateRoute>
                <PersonalInfoEdit />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

