# 山野来信

[博客入口](https://pcy134.github.io/react-blog/)　[游客阅读](https://pcy134.github.io/react-blog/browse/)　[Markdown 示例](https://pcy134.github.io/react-blog/post/55/)

课程设计题目为《博客系统的设计与开发》。本项目基于 myapp，使用 React 19、Ant Design 6、React Router 7、JavaScript 和 Create React App（Webpack）。源码克隆地址为 https://github.com/pcy134/react-blog.git 。

## 运行与验证

使用 Node.js 22 或 24，在含 package.json 的目录运行以下命令。Windows PowerShell 也可用 npm.cmd。

```shell
npm ci
npm start
```

默认开发地址为 http://localhost:3000/ 。生产构建与本地预览使用以下命令。

```shell
npm test -- --watchAll=false --runInBand
npm run build
npm run preview
```

预览地址为 http://127.0.0.1:4174/ 。注册和离线缓存需要 HTTPS 或本机回环地址。

## 演示账号与操作

| 用户名 | 密码 | 页面权限 |
| --- | --- | --- |
| reader | blog1234 | 作者，管理自己的文章 |
| admin | blog1234 | 管理员，在“我的”中管理所有文章 |

**本项目使用公开、可读写的课堂模拟接口。仅输入虚构资料和一次性测试密码。** 密码以随机盐和派生值参与演示校验，资料、派生值和文章可被接口访问者读取。权限限制仅在前端执行，不适合存放真实个人信息或用于正式认证。

1. 未登录打开首页可登录、切换注册或进入游客阅读。用户名支持 3–18 位汉字、英文字母、数字或下划线，密码为 6–64 位非空白字符，两次输入必须一致。注册后自动登录。头像菜单可退出并返回认证页。
2. 登录后首页按发布时间倒序排列。可翻页，按标题、正文、摘要、作者、分类、标签全文检索，并按月份、标签、分类组合筛选。点击卡片或“阅读全文”进入详情。
3. 点击“写文章”，填写标题、分类、摘要（必填，最多 200 字）、标签和正文。可选已有标签或回车创建。Markdown 模式支持标题、列表、加粗、代码和 GFM 表格，支持实时预览。富文本模式可直接排版。两种模式在本页分别保留输入，只提交当前模式。发布成功后回首页；编辑后回到详情。
4. “归档”按年月分组，支持年份筛选、可折叠月份时间线、标签、点击阅读和发文量统计。“我的”提供头像、姓名、简介、详细介绍、邮箱、技术栈、兴趣及三个外链。游客仅能看到默认模板，编辑按钮禁用。
5. 未登录访问归档、写作或编辑地址时，PrivateRoute 记录原路径，认证后返回。无权限编辑显示 403，未知页面和不存在的文章显示 404。旧版哈希链接仍可打开。

## 项目结构与数据

- src/App.js 管理导航、BrowserRouter、主题和路由守卫。src/store.js 通过 Context 和 useState 共享状态。
- src/api/blogApi.js 使用 fetch 调用项目实际资源 /Post 与 /User，区分大小写。本项目记录带有 mountain-letters-v2 标记。未带标记的手工文章若包含有效的 id、title、author、date 和 content，即可只读展示。默认生成的 100 条样例不参与显示和编辑。用户的 username 关联文章 author，更新用户时使用服务端返回的记录 id。
- 读取使用 GET，注册和发布使用 POST，更新使用 PUT，删除使用 DELETE。服务端成功后才更新页面。刷新另一个浏览器即可读到线上修改；登录状态与主题偏好保持在各自浏览器。请求失败时显示提示，离线阅读使用上次缓存或打包的样例，不把失败的写入标记为已同步。
- src/api/mockData.js 提供本地样例。可在 .env.local 中设置 REACT_APP_API_BASE_URL 覆盖默认项目根地址，明确设为空值可切换到仅本地模式。修改配置后需重新启动或构建。旧版本的本地文章不会自动上传。
- src/pages 包含首页、认证与个人中心、文章详情、写作和归档。src/components 中的 Header、Footer、PostCard 和 PostActions 复用导航、页脚、文章卡片与操作按钮。ArticleBody.js 使用 ReactMarkdown 与 remark-gfm 渲染 Markdown，使用 DOMPurify 清理富文本。
- 加分功能包括响应式布局、深浅主题、Recharts 统计图、全文搜索和高级筛选、交互动效、PWA 安装与离线阅读。首次打开生产页面需联网，待缓存完成后可断网刷新。

## 发布和验收

正式站点使用 GitHub Pages。main 保存源代码，gh-pages 根目录放构建产物。PowerShell 下先运行 `$env:PAGES_BUILD="1"`，再运行 `npm run build`。postbuild.cjs 生成离线清单、.nojekyll、404.html 以及常用页面和示例文章的入口文件。更新 gh-pages 时需包含隐藏文件。部署后使用未登录托管平台的浏览器核对正式地址。

普通构建使用 `npm run build`，不设置 PAGES_BUILD。build 中的 _redirects 支持按课程指南上传到 Netlify 并回退至 index.html。不要上传源码、node_modules 和课程文档作为网页。新增文章走数据接口，无需重新发布前端。GitHub Pages 对未预生成的新文章直达路径可能返回 HTTP 404，客户端会通过自定义 404 页面继续加载该文章。

验收时检查 /about、/archive、/post/55 刷新结果和浏览器 Network 面板。确认接口返回 JSON，发布获得 POST 成功响应及新编号，再用第二个浏览器刷新查看。修改资料应出现 PUT /User/编号。删除测试文章后，再次刷新应找不到该文章。


