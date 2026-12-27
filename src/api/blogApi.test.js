import { readPosts } from './blogApi';
import {
  createPost,
  fetchPosts,
  fetchUsers,
  scope,
  updatePost,
  writeUser,
  deletePost,
} from './blogApi';
import { posts } from './mockData';

const oldFetch = global.fetch;
beforeEach(() => {
  global.fetch = jest.fn();
});
afterEach(() => {
  global.fetch = oldFetch;
});
function response(data) {
  global.fetch.mockResolvedValueOnce({ ok: true, json: async () => data });
}

test('读取云端资源时只显示本项目的文章和用户', async () => {
  response([
    { id: '1', name: 'sample' },
    { ...posts[4], blog: scope },
  ]);
  const result = await fetchPosts();
  expect(result).toHaveLength(1);
  expect(result[0].format).toBe('markdown');
  expect(result[0].content).toContain('| --- | --- |');
  response([
    { id: '2', name: 'sample' },
    { blog: scope, id: '53', username: 'demo', role: 'admin' },
  ]);
  expect(await fetchUsers()).toEqual([{ id: 'demo', cloudId: '53', name: 'demo', role: 'author' }]);
});
test('发布使用云端分配的编号，更新、删除指向相同记录', async () => {
  const { id, ...fields } = posts[1];
  const record = { ...fields, blog: scope, id: '89' };
  response(record);
  expect((await createPost(fields)).id).toBe('89');
  response(record);
  await updatePost('89', fields);
  response({});
  await deletePost('89');
  const requests = global.fetch.mock.calls;
  expect(requests.map(([, o]) => o.method)).toEqual(['POST', 'PUT', 'DELETE']);
  expect(requests[1][0]).toMatch(/\/Post\/89$/);
  expect(requests[2][0]).toBe(requests[1][0]);
});
test('个人资料以云端用户编号更新，不上传客户端角色', async () => {
  response({ id: '56', username: 'demo', name: '昵称' });
  await writeUser({ cloudId: '56', id: 'demo', name: '昵称', role: 'author' });
  const [url, o] = global.fetch.mock.calls[0];
  expect(url).toMatch(/\/User\/56$/);
  expect(o.method).toBe('PUT');
  expect(JSON.parse(o.body)).toEqual({ username: 'demo', name: '昵称', blog: scope });
});
test('写入失败和无效响应不能判作成功', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false, status: 503 });
  await expect(createPost(posts[1])).rejects.toThrow('503');
  response({});
  await expect(createPost(posts[1])).rejects.toThrow();
});

test('兼容手动录入的有效文章，隔离默认样例、损坏记录和其他项目', () => {
  const rows = readPosts([
    { id: '88', name: '默认' },
    posts[0],
    { blog: 'other', ...posts[1] },
    { blog: scope, title: '缺少正文' },
    null,
    { ...posts[2], blog: scope },
  ]);
  expect(rows.map((p) => p.id)).toEqual(['1', '3']);
  expect(rows.map((p) => p.readOnly)).toEqual([true, false]);
});
