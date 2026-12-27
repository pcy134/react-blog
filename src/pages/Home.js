import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Empty, Pagination, Select, Tag } from 'antd';
import {
  ArrowRightOutlined,
  LeftOutlined,
  RightOutlined,
  SlidersOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { categories } from '../api/mockData';
import { useBlog, plain } from '../store';

function Featured({ items }) {
  const [slide, setSlide] = useState(0);
  const post = items[slide % items.length];
  const step = (n) => setSlide((slide + n + items.length) % items.length);
  return (
    <section
      className={'hero ' + post.cover}
      style={{ backgroundImage: 'url(' + post.cover + '.webp)' }}
      aria-label="精选文章"
    >
      <div className="heroText" key={post.id} aria-live="polite">
        <b className="kicker">编辑精选</b>
        <h1>{post.title}</h1>
        <p>{post.summary}</p>
        <Link className="read" to={'/post/' + post.id}>
          阅读文章 <ArrowRightOutlined />
        </Link>
      </div>
      {items.length > 1 && (
        <div className="switch">
          <span>
            0{slide + 1} &nbsp; / &nbsp; 0{items.length}
          </span>
          <button aria-label="上一篇精选" onClick={() => step(-1)}>
            <LeftOutlined />
          </button>
          <button aria-label="下一篇精选" onClick={() => step(1)}>
            <RightOutlined />
          </button>
        </div>
      )}
    </section>
  );
}
export function Meta({ post }) {
  const { author } = useBlog();
  return (
    <div className="meta">
      <span className={'avatar ' + (post.author === 'reader' ? 'apricot' : '')}>
        {author(post.author)[0]}
      </span>
      {author(post.author)} <i /> {post.date.slice(0, 10).replaceAll('-', '.')}{' '}
      <span className="time">
        <ClockCircleOutlined /> {Math.max(1, Math.ceil(plain(post.content).length / 300))} 分钟
      </span>
    </div>
  );
}
export function PostCard({ post }) {
  return (
    <Link to={'/post/' + post.id} className="post">
      <Card
        hoverable
        cover={
          <div className="cover">
            <img alt="" src={post.cover + '.webp'} />
            <b>{post.category}</b>
          </div>
        }
      >
        <h3>{post.title}</h3>
        <p>{post.summary}</p>
        <div className="postTags">
          {post.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </div>
        <Meta post={post} />
        <span className="moreLink">
          阅读全文 <ArrowRightOutlined />
        </span>
      </Card>
    </Link>
  );
}
const options = (values) => [...new Set(values)].map((value) => ({ value, label: value }));
export default function Home() {
  const { posts, author } = useBlog();
  const [params, update] = useSearchParams();
  const q = params.get('q') || '',
    cat = params.get('cat'),
    tag = params.get('tag'),
    month = params.get('month'),
    old = params.get('old');
  const [more, setMore] = useState(!!(tag || month || old));
  function change(key, value) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(key, value);
    else next.delete(key);

    update(next, { replace: true });
  }
  const items = ['4', '2', '3']
    .map((id) => posts.find((p) => (p.seedKey || p.id) === id))
    .filter(Boolean);
  const list = posts.filter(
    (p) =>
      (!cat || p.category === cat) &&
      (!month || p.date.startsWith(month)) &&
      (!tag || p.tags.includes(tag)) &&
      (!q ||
        [p.title, p.summary, author(p.author), p.category, ...p.tags, plain(p.content)]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase())),
  );
  if (old) list.reverse();
  const page = Math.min(
    Math.ceil(list.length / 6) || 1,
    Math.max(1, parseInt(params.get('page'), 10) || 1),
  );
  return (
    <>
      {!q && items.length > 0 && page === 1 && !cat && !more && <Featured items={items} />}
      <section className="sectionHead">
        <h2>{q ? '搜索结果' : cat || more || old ? '文章列表' : '最新文章'}</h2>
        <div className="chips">
          {['', ...categories].map((c) => (
            <button
              key={c}
              className={(cat || '') === c ? 'active' : ''}
              onClick={() => change('cat', c)}
            >
              {c || '全部'}
            </button>
          ))}
          <button
            className={'filters ' + (more ? 'active' : '')}
            aria-expanded={more}
            onClick={() => {
              if (more) {
                const next = new URLSearchParams(params);
                ['tag', 'month', 'old', 'page'].forEach((k) => next.delete(k));
                update(next, { replace: true });
              }
              setMore(!more);
            }}
          >
            <SlidersOutlined /> 筛选
          </button>
        </div>
      </section>
      {q && (
        <p>
          <Tag closable onClose={() => change('q', null)}>
            {q}
          </Tag>{' '}
          找到 {list.length} 篇文章
        </p>
      )}
      {more && (
        <div className="tools">
          <Select
            allowClear
            placeholder="全部标签"
            value={tag || undefined}
            options={options(posts.flatMap((p) => p.tags))}
            onChange={(v) => change('tag', v)}
          />
          <Select
            allowClear
            placeholder="全部月份"
            value={month || undefined}
            options={options(posts.map((p) => p.date.slice(0, 7)))}
            onChange={(v) => change('month', v)}
          />
          <Select
            value={old ? '最早发布' : '最新发布'}
            options={options(['最新发布', '最早发布'])}
            onChange={(v) => change('old', v === '最早发布' ? '1' : null)}
          />
          <Button
            onClick={() => {
              setMore(false);
              update({});
            }}
          >
            重置
          </Button>
        </div>
      )}
      <div className="grid">
        {list.slice((page - 1) * 6, page * 6).map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
      {!list.length && (
        <Empty description="没有匹配的文章">
          <Button
            onClick={() => {
              setMore(false);
              update({});
            }}
          >
            返回全部文章
          </Button>
        </Empty>
      )}
      <Pagination
        align="center"
        hideOnSinglePage
        current={page}
        total={list.length}
        pageSize={6}
        showSizeChanger={false}
        onChange={(n) => change('page', n)}
      />
    </>
  );
}
