# 🌿 AuraSound - 禅意白噪声与 AI 疗愈空间

AuraSound 是一款基于 **React 19** 和 **Google Gemini API** 构建的沉浸式白噪声应用。它融合了 Web Audio 物理合成引擎、GLSL 降雨着色器以及 AI 驱动的情绪调音系统。

## 🚀 快速部署指南

由于本项目采用了现代浏览器的原生 ES Modules (ESM) 架构，部署极其简单，无需复杂的构建过程。

### 方案 A：使用 Vercel 部署（推荐）

1. **准备代码**：将代码上传至你的 GitHub 仓库。
2. **导入项目**：登录 [Vercel](https://vercel.com)，点击 "Add New" -> "Project"，选择该仓库。
3. **配置环境变量**：
   - 在 **Environment Variables** 选项卡中，添加：
     - `API_KEY`: 你的 Google Gemini API Key。
4. **部署**：点击 "Deploy"。Vercel 会自动识别 `index.html` 并托管应用。

### 方案 B：使用 Netlify 部署

1. 拖拽包含所有文件的文件夹到 Netlify 仪表盘，或连接 GitHub。
2. 在 **Site settings** -> **Environment variables** 中配置 `API_KEY`。

---

## 🌐 绑定自定义域名

1. **获取域名**：确保你已在阿里云、腾讯云或 GoDaddy 等平台购买域名。
2. **在托管平台配置**：
   - **Vercel**: 进入项目控制台 -> `Settings` -> `Domains`，输入你的域名（如 `zen.yourdomain.com`）。
   - **DNS 设置**: 按照托管平台提示，在你的域名服务商处添加以下记录：
     - **类型**: `CNAME`
     - **主机记录**: `@` 或 `www` (根据需求)
     - **记录值**: 托管平台提供的别名（例如 `cname.vercel-dns.com`）
3. **SSL 证书**：托管平台通常会自动为你签发免费的 Let's Encrypt SSL 证书，请确保 HTTPS 已启用。

---

## 🛠️ 技术架构

- **核心框架**: React 19 (UMD/ESM)
- **样式方案**: Tailwind CSS (CDN 注入)
- **AI 引擎**: Google Generative AI (Gemini 2.5/3.0 系列)
- **音频处理**: 原生 Web Audio API + 自研 `AudioEngine`
- **视觉特效**: WebGL / GLSL 自定义着色器 (RainShader)
- **图标库**: Lucide React

---

## 🔐 安全与隐私说明

- **API 安全**: 本应用在客户端直接调用 API。在生产环境中，建议通过云函数 (Vercel Functions) 进行请求转发以完全隐藏 API Key。
- **权限请求**: 应用会请求麦克风权限仅用于浏览器端的语音识别功能，不会上传任何原始音频数据。

## 🎨 设计系统 (Aura Design System)

- **Canvas**: `#FAFAF9` (暖色米白)
- **Primary**: `#86EFAC` (疗愈抹茶绿)
- **Text**: `#334155` (深岩灰)
- **Border-Radius**: `24px` (圆润卡片)
- **Motion**: 遵循 4-7-8 呼吸节律的缓动动画

---

*由 AuraSound 团队精心打造。愿这片宁静与你同在。*
