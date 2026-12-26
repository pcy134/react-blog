import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import { Form, Input, Button, Modal, Popconfirm, Result, Tag, Empty } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { allowed, clean, useBlog } from '../store';
import { Meta } from './Home';

export function Missing({ denied = false }) {
  return (
    <Result
      status={denied ? '403' : '404'}
      title={denied ? '没有编辑权限' : '页面或文章不存在'}
      extra={<Link to="/">返回首页</Link>}
    />
  );
}

// 仅用于浏览器中的课程模拟。注册账号保存随机盐与派生值。
async function derive(password, salt) {
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const value = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: bytes.encode(salt), iterations: 150000, hash: 'SHA-256' },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(value)));
}
export function Auth() {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const { user, users, save, message } = useBlog();
  const location = useLocation();
  if (user) return <Navigate to={location.state?.from || '/'} replace />;
  async function submit({ id, password }) {
    const found = users.find((u) => u.id === id);
    setBusy(true);
    try {
      let next = users;
      if (register) {
        if (found) return message.error('该用户名已注册');
        const salt = crypto.randomUUID();
        next = [
          ...users,
          { id, name: id, role: 'author', salt, hash: await derive(password, salt) },
        ];
      } else if (
        !found ||
        (found.salt ? (await derive(password, found.salt)) !== found.hash : password !== 'blog1234')
      ) {
        return message.error('用户名或密码错误');
      }
      if (save({ users: next, session: id })) {
        message.success(register ? '注册成功，已登录' : '欢迎回来');
      }
    } catch {
      message.error('请通过 localhost 或 HTTPS 打开博客后重试');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth panel">
      <div className="art" style={{ backgroundImage: 'url(hill.webp)' }} />
      <div className="form">
        <h1>{register ? '加入山野来信' : '欢迎回来'}</h1>
        <p>
          {register
            ? '用一个新账号开始记录。请勿使用真实密码。'
            : '登录后即可写文章、查看归档和管理个人资料。'}
        </p>
        <Form key={String(register)} layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item
            name="id"
            label="用户名"
            rules={[
              {
                required: true,
                pattern: /^[a-zA-Z0-9_]{3,18}$/,
                message: '请输入 3–18 位字母、数字或下划线',
              },
            ]}
          >
            <Input autoComplete="username" placeholder="3–18 位字母、数字或下划线" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[
              {
                required: true,
                pattern: /^(?=.*[A-Za-z])(?=.*\d)\S{6,32}$/,
                message: '请输入 6–32 位密码，包含字母和数字，无空格',
              },
            ]}
          >
            <Input.Password
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder="6–32 位，包含字母和数字"
            />
          </Form.Item>
          {register && (
            <Form.Item
              name="repeat"
              label="确认密码"
              dependencies={['password']}
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, v) {
                    return v && v === getFieldValue('password')
                      ? Promise.resolve()
                      : Promise.reject(new Error('两次密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          )}
          <Button block type="primary" htmlType="submit" loading={busy}>
            {register ? '注册并登录' : '登录'}
          </Button>
        </Form>
        <Button block type="link" disabled={busy} onClick={() => setRegister(!register)}>
          {register ? '已有账号？去登录' : '没有账号？立即注册'}
        </Button>
        {!register && (
          <small>
            演示账号 reader（作者）或 admin（管理员）
            <br />
            演示密码 blog1234
          </small>
        )}
      </div>
    </section>
  );
}
function Actions({ post, detail }) {
  const { user, remove } = useBlog();
  const navigate = useNavigate();
  if (!allowed(user, post)) return null;
  return (
    <div className="actions">
      <Button icon={<EditOutlined />} onClick={() => navigate('/edit/' + post.id)}>
        编辑
      </Button>
      <Popconfirm
        title="确认删除这篇文章？"
        description="删除后无法恢复。"
        okText="删除"
        onConfirm={() => {
          if (remove(post) && detail) navigate('/', { replace: true });
        }}
      >
        <Button icon={<DeleteOutlined />} danger>
          删除
        </Button>
      </Popconfirm>
    </div>
  );
}
export function Detail() {
  const { id } = useParams();
  const { posts } = useBlog();
  const post = posts.find((p) => p.id === id);
  if (!post) return <Missing />;
  return (
    <article className="panel paper">
      <div className="row">
        <Link to="/">
          <ArrowLeftOutlined /> 首页
        </Link>
        <Actions post={post} detail />
      </div>
      <h1>{post.title}</h1>
      <Meta post={post} />
      <img className="banner" src={post.cover + '.webp'} alt="" />
      <div className="prose" dangerouslySetInnerHTML={{ __html: clean(post.content) }} />
      <div className="tags">
        <Link to={'/?cat=' + encodeURIComponent(post.category)}>{post.category}</Link>
        {post.tags.map((t) => (
          <Link key={t} to={'/?tag=' + encodeURIComponent(t)}>
            #{t}
          </Link>
        ))}
      </div>
    </article>
  );
}
export function Profile() {
  const { user, users, author, posts, save, message } = useBlog();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const mine = posts.filter((p) => p.author === user.id);
  const show = all && user.role === 'admin' ? posts : mine;
  function update(fields) {
    if (
      save({
        users: users.map((u) =>
          u.id === user.id ? { ...u, ...fields, name: fields.name.trim() } : u,
        ),
      })
    ) {
      setOpen(false);
      message.success('资料已保存');
    }
  }
  return (
    <div className="narrow">
      <section className="panel profile">
        <div className="row">
          <h1>
            {user.name} <Tag>{user.role === 'admin' ? '管理员' : '作者'}</Tag>
          </h1>
          <Button onClick={() => setOpen(true)}>编辑资料</Button>
        </div>
        <p>
          @{user.id}　{user.email}
        </p>
        <p>{user.intro || '还没有填写简介'}</p>
        {[user.tech, user.hobbies].filter(Boolean).map((value, i) => (
          <Tag key={i}>{value}</Tag>
        ))}
      </section>
      <div className="row">
        <h2>
          {all ? '全部文章' : '我的文章'} · {show.length}
        </h2>
        {user.role === 'admin' && (
          <Button onClick={() => setAll(!all)}>{all ? '只看我的' : '管理全部'}</Button>
        )}
        <Link to="/write">＋ 写文章</Link>
      </div>
      {show.map((post) => (
        <section className="entry row" key={post.id}>
          <div>
            <Link to={'/post/' + post.id}>{post.title}</Link>
            <p>
              {author(post.author)} · {post.date.slice(0, 10)}
            </p>
          </div>
          <Actions post={post} />
        </section>
      ))}
      {!show.length && <Empty description="还没有文章" />}
      <Modal
        open={open}
        destroyOnHidden
        footer={null}
        title="编辑个人资料"
        onCancel={() => setOpen(false)}
      >
        <Form layout="vertical" initialValues={user} onFinish={update}>
          <Form.Item
            label="昵称"
            name="name"
            rules={[{ required: true, whitespace: true, message: '请填写昵称' }]}
          >
            <Input maxLength={20} />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name="email"
            rules={[{ type: 'email', message: '请填写有效邮箱' }]}
          >
            <Input maxLength={80} />
          </Form.Item>
          <Form.Item label="个人简介" name="intro">
            <Input.TextArea maxLength={160} />
          </Form.Item>
          <Form.Item label="技术栈" name="tech">
            <Input maxLength={50} />
          </Form.Item>
          <Form.Item label="兴趣爱好" name="hobbies">
            <Input maxLength={50} />
          </Form.Item>
          <Button htmlType="submit" type="primary">
            保存资料
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
