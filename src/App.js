import React, { useEffect, useState, lazy, Suspense } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  Navigate,
  Outlet,
} from 'react-router-dom';
import { App as AntApp, Button, ConfigProvider, Dropdown, Input, Spin, theme } from 'antd';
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
          <NavLink to="/me">我的</NavLink>
        </nav>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(text.trim() ? '/?q=' + encodeURIComponent(text.trim()) : '/');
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
            onClear={() => navigate('/')}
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
                { key: 'me', icon: <UserOutlined />, label: '个人中心' },
                { key: 'exit', icon: <LogoutOutlined />, label: '退出登录' },
              ],
              onClick: ({ key }) => {
                if (key === 'me') navigate('/me');
                else if (save({ session: null })) navigate('/');
              },
            }}
          >
            <button className="avatar" title={user.name}>
              {user.name[0]}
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
            登录
          </Link>
        )}
      </div>
    </header>
  );
}
function Pages() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  return (
    <main className="wrap" key={location.pathname}>
      <Suspense
        fallback={
          <div className="center">
            <Spin />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/post/:id" element={<Detail />} />
          <Route element={<PrivateRoute />}>
            <Route path="/archive" element={<Archive />} />
            <Route path="/me" element={<Profile />} />
            <Route path="/write" element={<Editor />} />
            <Route path="/edit/:id" element={<Editor />} />
            <Route path="*" element={<Missing />} />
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
        <HashRouter>
          <BlogProvider>
            <Header dark={dark} toggle={() => setDark(!dark)} />
            <Pages />
            <footer className="wrap">
              山野来信 © {new Date().getFullYear()} <span>记录山川，也记录日常</span>
            </footer>
          </BlogProvider>
        </HashRouter>
      </AntApp>
    </ConfigProvider>
  );
}
