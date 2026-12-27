import React, { useState } from 'react';
import { Button, Input, Form, Select, Segmented } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import moment from 'moment';
import { allowed, clean, plain, useBlog } from '../store';
import { categories, covers } from '../api/mockData';
import ArticleBody from '../components/ArticleBody';
import { Missing } from './NotFound';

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
  const { user, posts, publish: savePost, message } = useBlog();
  const post = posts.find((p) => p.id === id);
  const [cover, setCover] = useState(post?.cover || 'hill');
  const [busy, setBusy] = useState(false);
  const [format, setFormat] = useState(post ? post.format || 'html' : 'markdown');
  const [form] = Form.useForm();
  const [drafts, setDrafts] = useState({});
  const contentNow = Form.useWatch('content', form);
  function switchMode(mode) {
    setDrafts({ ...drafts, [format]: form.getFieldValue('content') || '' });
    form.setFieldValue('content', drafts[mode] || '');
    setFormat(mode);
  }
  if (id && !post) return <Missing />;
  if (id && !allowed(user, post)) return <Missing denied />;
  async function publish(values) {
    if (busy) return;
    setBusy(true);
    const content = format === 'markdown' ? values.content.trim() : clean(values.content);
    const item = {
      ...values,
      content,
      format,
      title: values.title.trim(),
      summary: values.summary.trim(),
      tags: [...new Set(values.tags.map((t) => t.trim()))],
      cover,
      ...(post?.seedKey ? { seedKey: post.seedKey } : {}),
      author: post?.author || user.id,
      date: post?.date || moment().format('YYYY-MM-DD HH:mm:ss'),
    };
    const saved = await savePost(item, id);
    setBusy(false);
    if (saved) {
      message.success(id ? '文章已更新' : '文章已发布');
      navigate(id ? '/post/' + saved.id : '/', { replace: true });
    }
  }
  return (
    <section className="panel paper">
      <h1>{id ? '编辑文章' : '写文章'}</h1>
      <Form
        form={form}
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
        <Form.Item
          name="summary"
          label="摘要"
          rules={[
            { required: true, whitespace: true, max: 200, message: '请填写不超过 200 字的摘要' },
          ]}
        >
          <Input.TextArea rows={2} maxLength={200} placeholder="简要介绍文章内容" showCount />
        </Form.Item>
        <div className="row format">
          <Segmented
            value={format}
            options={[
              { value: 'markdown', label: 'Markdown' },
              { value: 'html', label: '富文本' },
            ]}
            onChange={switchMode}
          />
          <small>两种模式分别保留草稿，仅发布当前模式</small>
        </div>
        <Form.Item
          name="content"
          label="正文"
          rules={[
            {
              validator: (_, v) =>
                (format === 'markdown' ? v?.trim() : plain(v || ''))
                  ? Promise.resolve()
                  : Promise.reject(new Error('正文不能为空')),
            },
          ]}
        >
          {format === 'html' ? (
            <RichText />
          ) : (
            <Input.TextArea
              className="markdownInput"
              rows={11}
              placeholder="支持标题、列表、加粗、代码块和表格"
            />
          )}
        </Form.Item>
        {format === 'markdown' && (
          <section className="live">
            <h3>实时预览</h3>
            {contentNow ? (
              <ArticleBody content={contentNow} format="markdown" />
            ) : (
              <p>输入正文后在此查看排版</p>
            )}
          </section>
        )}
        <p className="notice">文章将公开展示，请勿填写敏感信息。</p>
        <Button type="primary" htmlType="submit" loading={busy}>
          {id ? '保存修改' : '发布文章'}
        </Button>
      </Form>
    </section>
  );
}
