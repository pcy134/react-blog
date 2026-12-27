import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Avatar, Dropdown, Input, Button } from 'antd';
import {
  MoonOutlined,
  SunOutlined,
  EditOutlined,
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useBlog } from '../store';
export default function Header({ dark, toggle }) {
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
