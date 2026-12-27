import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { App } from 'antd';
import { users, posts } from './api/mockData';
import * as api from './api/blogApi';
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
const key = api.online ? 'mountain-letters-cloud:' + api.API_BASE_URL : 'mountain-letters-v1';
function load() {
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(cached?.posts) && Array.isArray(cached?.users)) return cached;
  } catch {}
  return {
    users,
    posts: api.online
      ? posts.map((p) => ({ ...p, seedKey: p.id, id: String(Number(p.id) + 50) }))
      : posts,
    session: null,
  };
}
export const allowed = (user, post) =>
  Boolean(user && post && !post.readOnly && (user.id === post.author || user.role === 'admin'));
const Blog = createContext(null);
export const useBlog = () => useContext(Blog);
const sortPosts = (list) => [...list].sort((a, b) => b.date.localeCompare(a.date));
// 示例用户的管理权限只来自应用内的演示配置，不采信接口返回的 role。
export function accounts(remote) {
  return remote.map((u) => ({ ...u, role: u.id === 'admin' ? 'admin' : 'author' }));
}
// 云端认证数据只在登录时使用，避免写入浏览器长期缓存。
function cache(next) {
  if (!api.online) return JSON.stringify(next);
  return JSON.stringify({
    ...next,
    users: next.users.map(({ hash, salt, ...profile }) => profile),
  });
}
export function BlogProvider({ children }) {
  const { message } = App.useApp();
  const [data, setData] = useState(load);
  const [loading, setLoading] = useState(api.online);
  const [offline, setOffline] = useState(false);
  const state = useRef(data);
  const user = data.users.find((u) => u.id === data.session);
  function save(change) {
    const next = { ...state.current, ...change };
    try {
      localStorage.setItem(key, cache(next));
    } catch {
      message.warning('当前浏览器无法更新本地缓存');
      if (!api.online) return false;
    }
    state.current = next;
    setData(next);
    return true;
  }
  useEffect(() => {
    if (!api.online) return;
    let active = true;
    Promise.all([api.fetchUsers(), api.fetchPosts()])
      .then(([people, articles]) => {
        if (!active) return;
        const next = { ...state.current, users: accounts(people), posts: sortPosts(articles) };
        if (!next.users.some((u) => u.id === next.session)) next.session = null;
        state.current = next;
        setData(next);
        try {
          localStorage.setItem(key, cache(next));
        } catch {}
      })
      .catch(() => {
        if (active) setOffline(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function mutate(action) {
    if (offline) {
      message.warning('当前只有缓存内容，请联网刷新后再操作');
      return false;
    }
    try {
      return await action();
    } catch {
      message.error('接口未确认保存，请检查网络并刷新核对。');
      return false;
    }
  }
  async function updateProfile(fields) {
    if (!user) return false;
    return mutate(async () => {
      const changed = { ...user, ...fields };
      const next = api.online ? await api.writeUser(changed) : changed;
      return save({
        users: state.current.users.map((u) =>
          u.id === user.id ? { ...next, role: user.role } : u,
        ),
      });
    });
  }
  async function publish(fields, id) {
    const original = state.current.posts.find((p) => p.id === id);
    if (!user || (id && !allowed(user, original))) return false;
    return mutate(async () => {
      const record = { ...fields, author: original?.author || user.id };
      let item;
      if (api.online) item = id ? await api.updatePost(id, record) : await api.createPost(record);
      else item = { ...record, id: id || crypto.randomUUID() };
      const remaining = state.current.posts.filter((p) => p.id !== item.id);
      return save({ posts: sortPosts([item, ...remaining]) }) && item;
    });
  }
  async function remove(post) {
    if (!allowed(user, post)) return false;
    return mutate(async () => {
      if (api.online) await api.deletePost(post.id);
      if (!save({ posts: state.current.posts.filter((p) => p.id !== post.id) })) return false;
      message.success('文章已删除');
      return true;
    });
  }
  return (
    <Blog.Provider
      value={{
        ...data,
        user,
        save,
        remove,
        updateProfile,
        publish,
        message,
        loading,
        offline,
        author: (id) => data.users.find((u) => u.id === id)?.name || id,
      }}
    >
      {children}
    </Blog.Provider>
  );
}
