import { allowed, clean, plain } from './store';
import { posts, users, covers, categories } from './api/mockData';

test('文章有唯一编号、作者、封面、分类和正文', () => {
  expect(new Set(posts.map((p) => p.id)).size).toBe(posts.length);
  for (const post of posts) {
    expect(users.map((u) => u.id)).toContain(post.author);
    expect(categories).toContain(post.category);
    expect(covers[post.cover]).toBeTruthy();
    expect(plain(post.content)).toBeTruthy();
  }
});

test('作者只能管理自己的文章，管理员可管理全部文章', () => {
  const [admin, reader] = users;
  const own = posts.find((p) => p.author === reader.id);
  const other = posts.find((p) => p.author !== reader.id);
  expect(allowed(undefined, own)).toBe(false);
  expect(allowed(reader, own)).toBe(true);
  expect(allowed(reader, other)).toBe(false);
  expect(allowed(admin, own)).toBe(true);
});

test('正文保留排版并移除脚本和事件属性', () => {
  const html = '<p onclick="alert(1)">山野<strong>来信</strong></p><script>alert(2)</script>';
  expect(clean(html)).toBe('<p>山野<strong>来信</strong></p>');
  expect(plain(html)).toBe('山野来信');
});
jest.mock('antd', () => ({}));

test('管理员也不能从前端删除外部只读文章', () => {
  expect(allowed(users[0], { ...posts[1], readOnly: true })).toBe(false);
});
