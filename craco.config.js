// craco.config.js
const CracoLessPlugin = require('craco-less');

module.exports = {
  plugins: [
    {
      plugin: CracoLessPlugin,
      options: {
        lessLoaderOptions: {
          lessOptions: {
            modifyVars: {
              // 主题颜色定制
              '@primary-color': '#1890ff', // 全局主色
              '@link-color': '#1890ff', // 链接色
              '@success-color': '#52c41a', // 成功色
              '@warning-color': '#faad14', // 警告色
              '@error-color': '#f5222d', // 错误色
              '@font-size-base': '14px', // 主字号
              '@heading-color': 'rgba(0, 0, 0, 0.85)', // 标题色
              '@text-color': 'rgba(0, 0, 0, 0.65)', // 主文本色
              '@text-color-secondary': 'rgba(0, 0, 0, 0.45)', // 次文本色
              '@disabled-color': 'rgba(0, 0, 0, 0.25)', // 失效色
              '@border-radius-base': '4px', // 组件/浮层圆角
              '@border-color-base': '#d9d9d9', // 边框色
              '@box-shadow-base': '0 2px 8px rgba(0, 0, 0, 0.15)', // 浮层阴影
              
              // 布局相关变量
              '@layout-header-background': '#001529', // 头部背景色
              '@layout-trigger-background': '#002140', // 触发器背景色
              '@menu-dark-bg': '#001529', // 暗色菜单背景
              '@menu-dark-submenu-bg': '#000c17', // 暗色子菜单背景
              
              // 表格相关变量
              '@table-header-bg': '#fafafa', // 表头背景
              '@table-header-color': '@heading-color', // 表头文字颜色
              '@table-row-hover-bg': '#f5f5f5', // 行hover背景
              
              // 按钮相关变量
              '@btn-border-radius-base': '@border-radius-base',
              '@btn-border-radius-sm': '@border-radius-base',
              
              // 输入框相关变量
              '@input-border-color': '@border-color-base',
              '@input-hover-border-color': '#40a9ff',
            },
            javascriptEnabled: true,
          },
        },
      },
    },
  ],
  
  
  // 开发服务器配置
  devServer: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
      },
    },
    hot: true,
    open: true,
  },
  
  // Babel 配置
  babel: {
    plugins: [
      // 按需加载 Ant Design
      ['import', { libraryName: 'antd', style: true }],
      // 其他 Babel 插件
    ],
  },
};