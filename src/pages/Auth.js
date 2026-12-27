import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Segmented, Form, Input, Button } from 'antd';
import { fetchUsers, writeUser, online } from '../api/blogApi';
import { accounts, useBlog } from '../store';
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
    if (offline) return message.warning('请联网刷新后登录或注册');
    setBusy(true);
    try {
      let next = online && !offline ? await fetchUsers() : users;
      const found = next.find((u) => u.id === id);
      if (register) {
        if (found) return message.error('该用户名已注册');
        const salt = crypto.randomUUID();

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
