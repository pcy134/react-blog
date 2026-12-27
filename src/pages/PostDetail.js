import { Link, useParams } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Missing } from './NotFound';
import Actions from '../components/PostActions';
import ArticleBody from '../components/ArticleBody';
import { Meta } from '../components/PostCard';
import { useBlog } from '../store';
export function Detail() {
  const { id } = useParams();
  const { posts, user } = useBlog();
  const post = posts.find((p) => p.id === id) || posts.find((p) => p.seedKey === id);
  if (!post) return <Missing />;
  return (
    <article className="panel paper">
      <div className="row">
        <Link to={user ? '/' : '/browse'}>
          <ArrowLeftOutlined /> 首页
        </Link>
        <Actions post={post} detail />
      </div>
      <h1>{post.title}</h1>
      <Meta post={post} />
      <div className="tags">
        <Link to={'/?cat=' + encodeURIComponent(post.category)}>{post.category}</Link>
        {post.tags.map((t) => (
          <Link key={t} to={'/?tag=' + encodeURIComponent(t)}>
            #{t}
          </Link>
        ))}
      </div>
      <img className="banner" src={post.cover + '.webp'} alt="" />
      <ArticleBody content={post.content} format={post.format} />
    </article>
  );
}
