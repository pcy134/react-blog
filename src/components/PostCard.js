import { Link } from 'react-router-dom';
import { Avatar, Card } from 'antd';
import { ArrowRightOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useBlog, plain } from '../store';
export function Meta({ post }) {
  const { author, users } = useBlog();
  return (
    <div className="meta">
      <Avatar size={26} src={users.find((u) => u.id === post.author)?.avatar}>
        {author(post.author)[0]}
      </Avatar>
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
