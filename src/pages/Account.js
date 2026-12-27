import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import {
  Avatar,
  Segmented,
  Form,
  Input,
  Button,
  Modal,
  Popconfirm,
  Result,
  Tag,
  Empty,
} from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { fetchUsers, writeUser, online } from '../api/blogApi';
import ArticleBody from '../components/ArticleBody';
import { accounts, allowed, useBlog } from '../store';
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
  const { user, users, save, message, offline } = useBlog();
  const location = useLocation();
  if (user)
    return (
      <Navigate
        to={location.state?.from?.startsWith('/browse') ? '/' : location.state?.from || '/'}
        replace
      />
    );
  async function submit({ id, password }) {
    setBusy(true);
    try {
      let next = online && !offline ? await fetchUsers() : users;
      const found = next.find((u) => u.id === id);
      if (register) {
        if (found) return message.error('该用户名已注册');
        const salt = crypto.randomUUID();
        if (offline) return message.error('请联网后再注册');
        const newUser = {
          id,
          name: id,
          avatar: 'https://pcy134.github.io/react-blog/hill.webp',
          role: 'author',
          salt,
          hash: await derive(password, salt),
        };
        next = [...next, online ? await writeUser(newUser) : newUser];
      } else if (
        !found ||
        (found.salt
          ? (await derive(password, found.salt)) !== found.hash
          : !['reader', 'admin'].includes(id) || password !== 'blog1234')
      ) {
        return message.error('用户名或密码错误');
      }
      if (
        save({
          users: accounts(next),
          session: id,
        })
      ) {
        message.success(register ? '注册成功，已登录' : '欢迎回来');
      }
    } catch {
      message.error('认证未完成，请检查接口连接和 HTTPS 环境');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth panel">
      <div className="art" style={{ backgroundImage: 'url(hill.webp)' }} />
      <div className="form">
        <Segmented
          block
          value={register ? '注册' : '登录'}
          options={['登录', '注册']}
          disabled={busy}
          onChange={(v) => setRegister(v === '注册')}
        />
        <h1>{register ? '加入山野来信' : '欢迎回来'}</h1>
        <p>
          {register
            ? '公开演示接口会保存账号、密码派生值和资料。仅使用虚拟资料及一次性测试密码。'
            : '登录后可发布文章、查看归档和管理个人资料。'}
        </p>
        <Form key={String(register)} layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item
            name="id"
            label="用户名"
            rules={[
              {
                required: true,
                pattern: /^[\u4e00-\u9fa5a-zA-Z0-9_]{3,18}$/,
                message: '请输入 3–18 位汉字、字母、数字或下划线',
              },
            ]}
          >
            <Input autoComplete="username" placeholder="3–18 位汉字、字母、数字或下划线" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[
              {
                required: true,
                pattern: /^\S{6,64}$/,
                message: '请输入 6–64 位不含空格的密码',
              },
            ]}
          >
            <Input.Password
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder="至少 6 位"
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
        <Link to="/browse" className="guest">
          游客浏览文章
        </Link>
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
        onConfirm={async () => {
          if ((await remove(post)) && detail) navigate('/', { replace: true });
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
  const { posts, user } = useBlog();
  const post = posts.find((p) => p.id === id) || posts.find((p) => p.seedKey === id);
  if (!post) return <Missing />;
  return (
    <article className="panel paper">
      <div className="row">
        <Link to={user ? '/' : '/browse'}>
          <ArrowLeftOutlined /> 首页
        </Link>
        <Actions post={post} detail />
      </div>
      <h1>{post.title}</h1>
      <Meta post={post} />
      <div className="tags">
        <Link to={'/?cat=' + encodeURIComponent(post.category)}>{post.category}</Link>
        {post.tags.map((t) => (
          <Link key={t} to={'/?tag=' + encodeURIComponent(t)}>
            #{t}
          </Link>
        ))}
      </div>
      <img className="banner" src={post.cover + '.webp'} alt="" />
      <ArticleBody content={post.content} format={post.format} />
    </article>
  );
}
export function Profile() {
  const { user, author, posts, updateProfile, message } = useBlog();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!user)
    return (
      <section className="panel narrow profile">
        <Avatar size={80}>访</Avatar>
        <h1>未设置昵称</h1>
        <p>登录后可查看个人资料和管理文章。</p>
        <Button disabled>编辑个人信息</Button>　
        <Link to="/auth" state={{ from: '/about' }}>
          登录 / 注册
        </Link>
      </section>
    );
  const mine = posts.filter((p) => p.author === user.id);
  const show = all && user.role === 'admin' ? posts : mine;
  async function update(fields) {
    setBusy(true);
    const saved = await updateProfile({ ...fields, name: fields.name.trim() });
    setBusy(false);
    if (saved) {
      setOpen(false);
      message.success('资料已保存');
    }
  }
  return (
    <div className="narrow">
      <section className="panel profile">
        <div className="row">
          <h1 className="profileName">
            <Avatar size={72} src={user.avatar}>
              {user.name[0]}
            </Avatar>
            {user.name} <Tag>{user.role === 'admin' ? '管理员' : '作者'}</Tag>
          </h1>
          <Button onClick={() => setOpen(true)}>编辑个人信息</Button>
        </div>
        <p>
          @{user.id}　{user.email}
        </p>
        <p>{user.intro || '还没有填写简介'}</p>
        <p className="bio">{user.details}</p>
        <p>技术栈　{user.tech || '暂无'}</p>
        <p>兴趣爱好　{user.hobbies || '暂无'}</p>
        <div className="tools">
          {[
            ['github', 'GitHub'],
            ['linkedin', 'LinkedIn'],
            ['personalHomepage', '个人主页'],
          ].map(([key, label]) =>
            /^https?:\/\//i.test(user[key]) ? (
              <a key={key} href={user[key]} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ) : null,
          )}
        </div>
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
        title="编辑个人信息"
        onCancel={() => setOpen(false)}
      >
        <Form layout="vertical" initialValues={user} onFinish={update}>
          <p>公开演示项目，请仅使用虚拟资料及示例邮箱。</p>
          <Form.Item
            label="头像 URL"
            name="avatar"
            rules={[
              { required: true, message: '请填写头像 URL' },
              { type: 'url', pattern: /^https:\/\//i, message: '请使用 HTTPS 图片地址' },
            ]}
          >
            <Input placeholder="https://example.com/avatar.png" />
          </Form.Item>
          <Form.Item
            label="姓名（昵称）"
            name="name"
            rules={[{ required: true, whitespace: true, message: '请填写昵称' }]}
          >
            <Input maxLength={20} />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { required: true, message: '请填写邮箱' },
              { type: 'email', message: '请填写有效邮箱' },
            ]}
          >
            <Input maxLength={80} />
          </Form.Item>
          <Form.Item
            label="个人简介"
            name="intro"
            rules={[{ required: true, whitespace: true, message: '请填写个人简介' }]}
          >
            <Input.TextArea maxLength={160} />
          </Form.Item>
          <Form.Item
            label="详细介绍"
            name="details"
            rules={[{ required: true, whitespace: true, message: '请填写详细介绍' }]}
          >
            <Input.TextArea rows={3} maxLength={600} />
          </Form.Item>
          <Form.Item label="技术栈" name="tech">
            <Input maxLength={50} />
          </Form.Item>
          <Form.Item label="兴趣爱好" name="hobbies">
            <Input maxLength={50} />
          </Form.Item>
          {[
            ['github', 'GitHub 链接'],
            ['linkedin', 'LinkedIn 链接'],
            ['personalHomepage', '个人主页链接'],
          ].map(([name, label]) => (
            <Form.Item
              key={name}
              name={name}
              label={label}
              rules={[
                {
                  type: 'url',
                  pattern: /^https?:\/\//i,
                  message: '请输入有效的 http 或 https 链接',
                },
              ]}
            >
              <Input maxLength={300} />
            </Form.Item>
          ))}
          <div className="actions">
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button htmlType="submit" type="primary" loading={busy}>
              保存资料
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
