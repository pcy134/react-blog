import { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate, Outlet } from 'react-router-dom';
import { App as AntApp, Alert, FloatButton, Button, ConfigProvider, Spin, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Header from './components/Header';
import Footer from './components/Footer';
import { BlogProvider, useBlog } from './store';
import Home from './pages/Home';
import { Profile } from './pages/Account';
import { Auth } from './pages/Auth';
import { Detail } from './pages/PostDetail';
import { Missing } from './pages/NotFound';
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
            <Footer />
          </BlogProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}
