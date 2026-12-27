import { useNavigate } from 'react-router-dom';
import { Button, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { allowed, useBlog } from '../store';
export default function Actions({ post, detail }) {
  const { user, remove } = useBlog();
  const navigate = useNavigate();
  if (!allowed(user, post)) return null;
  return (
    <div className="actions">
      <Button icon={<EditOutlined />} onClick={() => navigate('/edit/' + post.id)}>
        编辑
      </Button>
      <Popconfirm
        title="确认删除这篇文章？"
        description="删除后无法恢复。"
        okText="删除"
        onConfirm={async () => {
          if ((await remove(post)) && detail) navigate('/', { replace: true });
        }}
      >
        <Button icon={<DeleteOutlined />} danger>
          删除
        </Button>
      </Popconfirm>
    </div>
  );
}
