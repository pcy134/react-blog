import { online } from '../api/blogApi';
export default function Footer() {
  return (
    <footer className="wrap">
      山野来信 © {new Date().getFullYear()}{' '}
      <span>{online ? '云端演示 · 仅填写虚拟资料' : '本地演示 · 数据只保存在本机'}</span>
    </footer>
  );
}
