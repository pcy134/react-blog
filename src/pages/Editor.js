import React, { useState } from 'react';
import { Button, Input, Form, Select } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import moment from 'moment';
import { allowed, clean, plain, useBlog } from '../store';
import { categories, covers } from '../api/mockData';
import { Missing } from './Account';

function RichText({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || '',
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { 'aria-label': '正文', role: 'textbox' } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  if (!editor) return null;
  const tools = [
    ['小标题', 'heading', 'toggleHeading', { level: 2 }],
    ['粗体', 'bold', 'toggleBold'],
    ['斜体', 'italic', 'toggleItalic'],
    ['下划线', 'underline', 'toggleUnderline'],
    ['引用', 'blockquote', 'toggleBlockquote'],
    ['列表', 'bulletList', 'toggleBulletList'],
    ['编号', 'orderedList', 'toggleOrderedList'],
    ['代码块', 'codeBlock', 'toggleCodeBlock'],
    ['撤销', '', 'undo'],
    ['重做', '', 'redo'],
  ];
  return (
    <div className="editor">
      <div className="tools">
        {tools.map(([name, node, action, arg]) => (
          <Button
            key={name}
            size="small"
            type={node && editor.isActive(node) ? 'primary' : 'text'}
            onClick={() => editor.chain().focus()[action](arg).run()}
          >
            {name}
          </Button>
        ))}
      </div>
      <EditorContent editor={editor} className="prose" />
    </div>
  );
}
export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, posts, save, message } = useBlog();
  const post = posts.find((p) => p.id === id);
  const [cover, setCover] = useState(post?.cover || 'hill');
  if (id && !post) return <Missing />;
  if (id && !allowed(user, post)) return <Missing denied />;
  function publish(values) {
    const content = clean(values.content);
    const item = {
      ...values,
      content,
      title: values.title.trim(),
      summary: values.summary?.trim() || plain(content).slice(0, 80),
      tags: [...new Set(values.tags.map((t) => t.trim()))],
      cover,
      id: id || crypto.randomUUID(),
      author: post?.author || user.id,
      date: post?.date || moment().format('YYYY-MM-DD HH:mm:ss'),
    };
    if (save({ posts: id ? posts.map((p) => (p.id === id ? item : p)) : [item, ...posts] })) {
      message.success(id ? '文章已更新' : '文章已发布');
      navigate('/post/' + item.id, { replace: true });
    }
  }
  return (
    <section className="panel paper">
      <h1>{id ? '编辑文章' : '写文章'}</h1>
      <Form
        layout="vertical"
        initialValues={post || { category: '生活' }}
        onFinish={publish}
        scrollToFirstError
      >
        <Form.Item
          name="title"
          label="标题"
          rules={[{ required: true, whitespace: true, message: '请输入标题' }]}
        >
          <Input maxLength={60} placeholder="为这篇文章取个名字" showCount />
        </Form.Item>
        <div className="fields">
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map((value) => ({ value }))} />
          </Form.Item>
          <Form.Item
            name="tags"
            label="标签"
            rules={[
              {
                validator: (_, v) =>
                  v?.length && v.every((t) => t.trim() && t.length <= 15)
                    ? Promise.resolve()
                    : Promise.reject(new Error('请添加标签，每个 1–15 字')),
              },
            ]}
          >
            <Select
              mode="tags"
              maxCount={5}
              tokenSeparators={['，', ',']}
              placeholder="输入后回车，最多 5 个"
              options={[...new Set(posts.flatMap((p) => p.tags))].map((value) => ({ value }))}
            />
          </Form.Item>
        </div>
        <Form.Item label="封面">
          <div className="thumbs">
            {Object.entries(covers).map(([key, label]) => (
              <button
                type="button"
                key={key}
                aria-pressed={cover === key}
                onClick={() => setCover(key)}
              >
                <img src={key + '.webp'} alt={label} />
              </button>
            ))}
          </div>
        </Form.Item>
        <Form.Item name="summary" label="摘要">
          <Input.TextArea rows={2} maxLength={140} placeholder="留空将自动截取正文" showCount />
        </Form.Item>
        <Form.Item
          name="content"
          label="正文"
          rules={[
            {
              validator: (_, v) =>
                plain(v || '') ? Promise.resolve() : Promise.reject(new Error('正文不能为空')),
            },
          ]}
        >
          <RichText />
        </Form.Item>
        <Button type="primary" htmlType="submit">
          {id ? '保存修改' : '发布文章'}
        </Button>
      </Form>
    </section>
  );
}
