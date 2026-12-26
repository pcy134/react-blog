import React, { createContext, useContext, useState } from 'react';
import { App } from 'antd';
import { users, posts } from './api/mockData';
import DOMPurify from 'dompurify';

export const clean = (html) =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      's',
      'u',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'blockquote',
      'ul',
      'ol',
      'li',
      'code',
      'pre',
      'hr',
      'a',
    ],
    ALLOWED_ATTR: ['href', 'title'],
  });
export function plain(html) {
  const div = document.createElement('div');
  div.innerHTML = clean(html);
  return div.textContent.trim();
}
const key = 'mountain-letters-v1';
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved?.users) && Array.isArray(saved?.posts)) return saved;
  } catch {}
  return { users, posts, session: null };
}
const Blog = createContext(null);
export const useBlog = () => useContext(Blog);
export const allowed = (user, post) =>
  Boolean(user && post && (user.id === post.author || user.role === 'admin'));

export function BlogProvider({ children }) {
  const [data, setData] = useState(load);
  const { message } = App.useApp();
  const user = data.users.find((u) => u.id === data.session);
  function save(change) {
    const next = { ...data, ...change };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      message.error('本地存储不可用或空间不足，未能保存');
      return false;
    }
    setData(next);
    return true;
  }
  function remove(post) {
    if (!allowed(user, post)) return false;
    if (!save({ posts: data.posts.filter((p) => p.id !== post.id) })) return false;
    message.success('文章已删除');
    return true;
  }
  return (
    <Blog.Provider
      value={{
        ...data,
        user,
        save,
        remove,
        message,
        author: (id) => data.users.find((u) => u.id === id)?.name || id,
      }}
    >
      {children}
    </Blog.Provider>
  );
}
