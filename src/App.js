import React, { useEffect, useState, lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  Navigate,
  Outlet,
} from 'react-router-dom';
import {
  App as AntApp,
  Alert,
  Avatar,
  FloatButton,
  Button,
  ConfigProvider,
  Dropdown,
  Input,
  Spin,
  theme,
} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
  MoonOutlined,
  SunOutlined,
  EditOutlined,
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { BlogProvider, useBlog } from './store';
import { online } from './api/blogApi';
import Home from './pages/Home';
import { Detail, Missing, Profile, Auth } from './pages/Account';
import './App.css';

const Editor = lazy(() => import('./pages/Editor'));
const Archive = lazy(() => import('./pages/Archive'));

function PrivateRoute() {
  const { user } = useBlog();
  const location = useLocation();
  return user ? (
    <Outlet />
  ) : (
    <Navigate replace to="/auth" state={{ from: location.pathname + location.search }} />
  );
}
function Header({ dark, toggle }) {
  const { user, save } = useBlog();
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q') || '';
  const [text, setText] = useState(query);
  useEffect(() => setText(query), [query, location.key]);
  return (
    <header className="top">
      <div className="wrap bar">
        <Link to="/" className="brand">
          <img src="mountain.svg" alt="" />
          山野来信
        </Link>
        <nav>
          <NavLink to="/">首页</NavLink>
          <NavLink to="/archive">归档</NavLink>
          <NavLink to="/about">我的</NavLink>
        </nav>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const home = user ? '/' : '/browse';
            navigate(text.trim() ? home + '?q=' + encodeURIComponent(text.trim()) : home);
          }}
        >
          <Input
            prefix={
              <button aria-label="搜索" type="submit">
                <SearchOutlined />
              </button>
            }
            value={text}
            allowClear
            onClear={() => navigate(user ? '/' : '/browse')}
            onChange={(e) => setText(e.target.value)}
            placeholder="搜索文章…"
            aria-label="搜索文章"
          />
        </form>
        <Button
          type="text"
          shape="circle"
          title={dark ? '浅色模式' : '深色模式'}
          icon={dark ? <SunOutlined /> : <MoonOutlined />}
          onClick={toggle}
        />
        <Button type="primary" icon={<EditOutlined />} onClick={() => navigate('/write')}>
          写文章
        </Button>
        {user ? (
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                { key: 'me', icon: <UserOutlined />, label: '个人主页' },
                { key: 'exit', icon: <LogoutOutlined />, label: '退出登录' },
              ],
              onClick: ({ key }) => {
                if (key === 'me') navigate('/about');
                else if (save({ session: null })) navigate('/auth');
              },
            }}
          >
            <button className="account" aria-label={'欢迎，' + user.id} title={user.id}>
              <Avatar src={user.avatar} size={31}>
                {user.name[0]}
              </Avatar>
              <span className="greeting">欢迎，{user.id}</span>
            </button>
          </Dropdown>
        ) : (
          <Link
            className="login"
            to="/auth"
            state={
              location.pathname === '/auth'
                ? location.state
                : { from: location.pathname + location.search }
            }
          >
            登录<span className="registerLabel"> / 注册</span>
          </Link>
        )}
      </div>
    </header>
  );
}
function Pages() {
  const { user, loading, offline } = useBlog();
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  if (loading)
    return (
      <div className="center">
        <Spin /> 正在读取博客数据…
      </div>
    );
  return (
    <main className="wrap" key={location.pathname}>
      {offline && (
        <Alert
          type="warning"
          showIcon
          title="云端暂时不可用，当前只读显示缓存或示例文章"
          action={<Button onClick={() => window.location.reload()}>重试</Button>}
        />
      )}
      <Suspense
        fallback={
          <div className="center">
            <Spin />
          </div>
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Home />
              ) : location.search ? (
                <Navigate replace to={'/browse' + location.search} />
              ) : (
                <Auth />
              )
            }
          />
          <Route path="/browse" element={<Home />} />
          <Route path="/about" element={<Profile />} />
          <Route path="*" element={<Missing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/post/:id" element={<Detail />} />
          <Route element={<PrivateRoute />}>
            <Route path="/archive" element={<Archive />} />
            <Route path="/me" element={<Navigate to="/about" replace />} />
            <Route path="/write" element={<Editor />} />
            <Route path="/edit/:id" element={<Editor />} />
          </Route>
        </Routes>
      </Suspense>
    </main>
  );
}
export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('letters-theme') === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('letters-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: dark ? '#54ae91' : '#236451',
          borderRadius: 10,
          controlHeight: 38,
          fontFamily: 'inherit',
          colorBgContainer: dark ? '#202e2c' : '#ffffff',
        },
      }}
    >
      <AntApp>
        <BrowserRouter basename={new URL(document.baseURI).pathname.replace(/\/$/, '') || '/'}>
          <BlogProvider>
            <Header dark={dark} toggle={() => setDark(!dark)} />
            <Pages />
            <FloatButton.BackTop tooltip="返回顶部" visibilityHeight={260} />
            <footer className="wrap">
              山野来信 © {new Date().getFullYear()}{' '}
              <span>{online ? '云端演示 · 仅填写虚拟资料' : '本地演示 · 数据只保存在本机'}</span>
            </footer>
          </BlogProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}
