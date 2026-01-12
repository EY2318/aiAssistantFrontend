# AI Assistant Frontend

一个基于 Vue 3 + Vite + Element Plus 的现代化 AI 助手前端应用，提供智能对话、知识库管理和文档检索功能。

![Vue](https://img.shields.io/badge/Vue-3.5.26-42b883?style=flat&logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-7.3.0-646cff?style=flat&logo=vite)
![Element Plus](https://img.shields.io/badge/Element%20Plus-2.13.1-409eff?style=flat&logo=element)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## ✨ 功能特性

### 🤖 智能对话
- **流式响应**：基于 Server-Sent Events (SSE) 的实时流式对话
- **多模型支持**：支持多个 AI 模型选择（qwen-max、qwen-plus 等）
- **联网搜索**：可选启用网络搜索功能
- **会话管理**：支持多会话切换，自动保存对话历史
- **取消输出**：支持取消正在进行的流式输出

### 📚 知识库管理
- **文档上传**：支持 TXT、Markdown、PDF 格式文档上传
- **批量上传**：支持一次性上传多个文档
- **文本上传**：支持直接上传文本内容
- **文档下载**：下载已上传的文档
- **文档删除**：删除不需要的文档

### 👤 用户认证
- **用户注册**：支持用户名、密码、邮箱注册
- **用户登录**：安全的用户登录系统
- **双 Token 机制**：Access Token + Refresh Token
- **自动刷新**：Token 过期自动刷新
- **安全登出**：清除本地认证信息

### 🎨 界面设计
- **响应式布局**：适配不同屏幕尺寸
- **现代化 UI**：基于 Element Plus 的精美界面
- **流畅动画**：平滑的过渡效果
- **侧边栏导航**：可折叠的侧边栏设计

## 🚀 快速开始

### 环境要求

- Node.js: ^20.19.0 || >=22.12.0
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器（默认运行在 http://localhost:5173）：

```bash
npm run dev
```

### 生产构建

构建生产版本到 `dist/` 目录：

```bash
npm run build
```

### 预览生产构建

预览构建后的应用：

```bash
npm run preview
```

## 📁 项目结构

```
ai_assistant_frontend/
├── public/                 # 静态资源
│   └── favicon.ico
├── src/
│   ├── api/               # API 接口封装
│   │   ├── auth.js        # 认证相关接口
│   │   ├── chat.js        # 聊天相关接口
│   │   └── documents.js   # 文档管理接口
│   ├── assets/            # 样式和资源
│   │   ├── base.css       # 基础样式
│   │   ├── main.css       # 主样式
│   │   └── logo.svg       # Logo
│   ├── components/        # 公共组件
│   │   ├── KnowledgeView.vue  # 知识库视图
│   │   └── icons/         # 图标组件
│   ├── router/            # 路由配置
│   │   └── index.js
│   ├── stores/            # Pinia 状态管理
│   │   ├── app.js         # 应用状态
│   │   ├── chat.js        # 聊天状态
│   │   ├── knowledge.js   # 知识库状态
│   │   └── user.js        # 用户状态
│   ├── utils/             # 工具函数
│   │   └── request.js     # Axios 封装
│   ├── views/             # 页面组件
│   │   ├── Chat.vue       # 聊天主页面
│   │   ├── Login.vue      # 登录页面
│   │   └── Register.vue   # 注册页面
│   ├── App.vue            # 根组件
│   └── main.js            # 入口文件
├── index.html             # HTML 模板
├── vite.config.js         # Vite 配置
├── package.json           # 依赖配置
└── README.md              # 项目说明
```

## 🔧 技术栈

- **Vue 3.5.26**: 渐进式 JavaScript 框架
- **Vite 7.3.0**: 下一代前端构建工具
- **Element Plus 2.13.1**: 基于 Vue 3 的组件库
- **Pinia 3.0.4**: Vue 3 状态管理库
- **Vue Router 4.6.4**: Vue.js 官方路由
- **Axios 1.13.2**: HTTP 客户端
- **@element-plus/icons-vue 2.3.2**: Element Plus 图标库

## 📖 开发指南

### 添加新的 API 接口

1. 在 `src/api/` 目录下创建或编辑对应的模块文件
2. 使用 `request` 工具发送请求
3. 在组件中导入并使用

示例：

```javascript
// src/api/example.js
import request from '@/utils/request'

export function getExampleData() {
  return request({
    url: '/example/data',
    method: 'get'
  })
}
```

### 添加新的状态

1. 在 `src/stores/` 目录下创建新的 Store 文件
2. 使用 Pinia 的 `defineStore` 函数
3. 在组件中通过 `useXxxStore()` 使用

示例：

```javascript
// src/stores/example.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useExampleStore = defineStore('example', () => {
  const data = ref([])
  
  function setData(newData) {
    data.value = newData
  }
  
  return { data, setData }
})
```

### 修改主题样式

1. 修改 `src/assets/` 目录下的 CSS 文件
2. 或在组件中使用 scoped 样式覆盖 Element Plus 样式

## 🔐 认证机制

系统支持双 Token 认证：

- **Access Token**: 有效期 1 小时，用于 API 认证
- **Refresh Token**: 有效期 7 天，用于刷新 Access Token

自动刷新流程：
1. 请求失败（401/403）时自动尝试刷新 Token
2. 刷新成功后重新发送原请求
3. 刷新失败则清除 Token 并提示重新登录

## 🌐 API 代理

开发环境下，Vite 配置了 API 代理：

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      secure: false
    }
  }
}
```

所有 `/api` 开头的请求会被代理到后端服务。

## 🛠️ 开发工具推荐

- **IDE**: VS Code + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) 插件
- **浏览器**: Chrome/Edge + [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- **调试**: vite-plugin-vue-devtools

## 📝 注意事项

1. **Node.js 版本**: 确保使用符合要求的 Node.js 版本（^20.19.0 || >=22.12.0）
2. **API 代理**: 开发环境下确保后端服务运行在 `http://localhost:8080`
3. **Token 管理**: Token 存储在 localStorage 中，生产环境建议使用更安全的方式
4. **流式消息**: 确保消息缓冲机制正常工作，避免消息丢失

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 🔗 相关链接

- [Vue 3 官方文档](https://vuejs.org/)
- [Vite 官方文档](https://vite.dev/)
- [Element Plus 官方文档](https://element-plus.org/)
- [Pinia 官方文档](https://pinia.vuejs.org/)
- [Vue Router 官方文档](https://router.vuejs.org/)

## 📮 联系方式

如有问题或建议，欢迎通过 Issue 联系我们。

---

⭐ 如果这个项目对你有帮助，请给我们一个 Star！