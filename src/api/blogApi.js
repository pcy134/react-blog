import { covers } from './mockData';

// CRA 在构建时注入公开地址。不要在这里放管理密钥或个人凭据。
export const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ?? 'https://6b1f8e561cafc5cf6f03ca75.mockapi.io'
)
  .trim()
  .replace(/\/+$/, '');
const POST_PATH = '/Post',
  USER_PATH = '/User';
export const scope = 'mountain-letters-v2';
export const online = Boolean(API_BASE_URL);
const route = (id) => {
  if (!/^[\w-]+$/.test(String(id)) || id == null) throw new Error('无效的记录编号');
  return encodeURIComponent(id);
};
async function request(path, method = 'GET', value) {
  if (!online) throw new Error('未配置接口地址');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(API_BASE_URL + path, {
      method,
      signal: controller.signal,
      cache: 'no-store',
      ...(value
        ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) }
        : {}),
    });
    if (!response.ok) throw new Error('接口请求失败（' + response.status + '）');
    if (method === 'DELETE') return true;
    const result = await response.json();
    if (method === 'GET' ? !Array.isArray(result) : !result?.id)
      throw new Error('接口返回的记录格式有误');
    return result;
  } finally {
    clearTimeout(timer);
  }
}
export function parsePost(item) {
  const { id, title, author, date, content, tags, format, category, cover, summary } = item;
  route(id);
  if (
    ![title, author, date, content].every((v) => typeof v === 'string') ||
    !/^\d{4}-\d{2}-\d{2}/.test(date)
  )
    throw new Error('文章字段不完整');
  return {
    id: String(id),
    seedKey: item.seedKey,
    author,
    date: date.replace('T', ' ').slice(0, 19),
    title,
    content,
    tags: (Array.isArray(tags) ? tags : String(tags || '').split(/[,，]/)).filter(
      (t) => typeof t === 'string' && t.trim(),
    ),
    format: format === 'html' ? 'html' : 'markdown',
    category: String(category || '生活'),
    cover: typeof cover === 'string' && Object.hasOwn(covers, cover) ? cover : 'hill',
    summary: String(summary || ''),
  };
}
function parseUser(item) {
  route(item.id);
  const {
    username,
    hash,
    salt,
    name,
    avatar,
    intro,
    details,
    email,
    tech,
    hobbies,
    github,
    linkedin,
    personalHomepage,
  } = item;
  if (typeof username !== 'string' || !username) throw new Error('账号缺少 username');
  const profile = {
    name,
    avatar,
    intro,
    details,
    email,
    tech,
    hobbies,
    github,
    linkedin,
    personalHomepage,
    hash,
    salt,
  };
  for (const key of Object.keys(profile)) if (typeof profile[key] !== 'string') delete profile[key];
  return {
    ...profile,
    id: username,
    name: profile.name || username,
    cloudId: String(item.id),
    role: 'author',
  };
}
// 兼容教师在控制台手工填写的文章。无标记的有效文章只供阅读，
// 不显示默认生成的样例，也不允许通过页面改写外部记录。
export function readPosts(rows) {
  return rows.flatMap((row) => {
    if (!row || (row.blog && row.blog !== scope)) return [];
    try {
      const post = parsePost(row);
      if (![post.title, post.content, post.author].every((s) => s.trim())) return [];
      return [{ ...post, readOnly: row.blog !== scope }];
    } catch {
      return [];
    }
  });
}
export const fetchPosts = async () => readPosts(await request(POST_PATH));
export const fetchUsers = async () =>
  (await request(USER_PATH)).filter((r) => r.blog === scope).map(parseUser);
export const createPost = async (fields) =>
  parsePost(await request(POST_PATH, 'POST', { ...fields, blog: scope }));
export const updatePost = async (id, fields) =>
  parsePost(await request(POST_PATH + '/' + route(id), 'PUT', { ...fields, blog: scope }));
export const deletePost = (id) => request(POST_PATH + '/' + route(id), 'DELETE');
export async function writeUser(user) {
  const { cloudId, id, role, ...fields } = user;
  const result = await request(
    cloudId ? USER_PATH + '/' + route(cloudId) : USER_PATH,
    cloudId ? 'PUT' : 'POST',
    { ...fields, username: id, blog: scope },
  );
  return parseUser(result);
}
