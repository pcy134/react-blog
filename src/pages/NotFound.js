import { Link } from 'react-router-dom';
import { Result } from 'antd';
export function Missing({ denied = false }) {
  return (
    <Result
      status={denied ? '403' : '404'}
      title={denied ? '没有编辑权限' : '页面或文章不存在'}
      extra={<Link to="/">返回首页</Link>}
    />
  );
}
