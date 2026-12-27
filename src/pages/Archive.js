import React, { useState } from 'react';
import { Button, Empty, Statistic } from 'antd';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Link } from 'react-router-dom';
import { useBlog } from '../store';

export default function Archive() {
  const { posts } = useBlog();
  const [year, setYear] = useState('');
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))].sort().reverse();
  const list = posts.filter((p) => p.date.startsWith(year));
  const groups = list.reduce((result, p) => {
    const key = p.date.slice(0, 7);
    (result[key] ??= []).push(p);
    return result;
  }, {});
  const months = Object.keys(groups).sort().reverse();
  const chart = months.map((month) => ({ month, count: groups[month].length })).reverse();
  return (
    <section className="narrow">
      <h1>文章归档</h1>
      <div className="tools">
        {['', ...years].map((y) => (
          <Button key={y} type={year === y ? 'primary' : 'default'} onClick={() => setYear(y)}>
            {y || '全部年份'}
          </Button>
        ))}
      </div>
      <div className="panel stats">
        <div className="row">
          <Statistic title="文章总数" value={list.length} />
          <Statistic title="活跃月份" value={months.length} />
          <Statistic title="作者人数" value={new Set(list.map((p) => p.author)).size} />
        </div>
        <h3>每月发文量</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chart}>
            <XAxis dataKey="month" fontSize={11} />
            <YAxis allowDecimals={false} width={28} />
            <Tooltip contentStyle={{ background: 'var(--panel)' }} cursor={{ fill: '#76ad9822' }} />
            <Bar
              dataKey="count"
              name="文章数"
              fill="#46937d"
              maxBarSize={42}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {months.map((month) => (
        <details open className="month" key={month}>
          <summary>
            <h2 style={{ display: 'inline' }}>
              {month.replace('-', ' 年 ')} 月 · {groups[month].length} 篇
            </h2>
          </summary>
          {groups[month].map((p) => (
            <Link key={p.id} className="entry row" to={'/post/' + p.id}>
              <div>
                <strong>{p.title}</strong>
                <div className="postTags">
                  {p.tags.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </div>
              </div>
              <small>{p.date.slice(0, 10)}</small>
            </Link>
          ))}
        </details>
      ))}
      {!list.length && <Empty description="还没有归档文章" />}
    </section>
  );
}
