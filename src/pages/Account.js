import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Form, Input, Button, Modal, Tag, Empty } from 'antd';
import Actions from '../components/PostActions';
import { useBlog } from '../store';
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
        <p>这个人很神秘，什么也没留下。</p>
        <p>登录后可查看个人资料和管理文章。</p>
        <p>邮箱　未设置邮箱</p>
        <p>技术栈　暂无</p>
        <p>兴趣爱好　暂无</p>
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
