# 天赋测试 H5 项目

基于多元智能理论的30道天赋测试，支持数据统计后台。

## 功能特性

- ✅ 30道情境题，8大智能维度
- ✅ 16种天赋类型，深度解读
- ✅ 精美H5界面，小红书风格
- ✅ 数据统计后台
- ✅ 支持扩展更多测试

## 部署到 Vercel

### 方式一：通过 GitHub 部署（推荐）

1. **推送代码到 GitHub**
   ```bash
   # 在项目目录执行
   git init
   git add .
   git commit -m "Initial commit"
   # 创建GitHub仓库并推送
   ```

2. **在 Vercel 部署**
   - 打开 https://vercel.com
   - 用 GitHub 登录
   - 点击 "New Project" → 导入你的仓库
   - 点击 "Deploy"

3. **获取网址**
   - 部署完成后，Vercel 会给你一个网址
   - 例如：`https://talent-test.vercel.app`

### 方式二：通过 Vercel CLI 部署

```bash
npm i -g vercel
vercel login
vercel
```

## 访问地址

部署完成后：
- **H5测试页**: `https://your-project.vercel.app/`
- **统计后台**: `https://your-project.vercel.app/admin/`

默认后台密码: `admin123`

## 数据存储

- 使用 Vercel KV (Redis) 存储数据
- 免费额度：每月10,000次读取，10,000次写入
- 如果KV不可用，会使用内存存储（仅演示用，重启后数据丢失）

## 添加 KV 数据库（可选）

1. 打开 https://vercel.com/dashboard/kv
2. 创建新的 KV 数据库
3. 在 Vercel 项目设置中添加环境变量：
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`

## 扩展更多测试

在 `api/submit.js` 中可以通过 `testId` 区分不同测试：

```javascript
{
  testId: 'talent-v2',  // 新测试
  scores: {...},
  talentType: '...'
}
```

后台会自动按 `testId` 分开统计。

## 技术栈

- 前端：原生 HTML/CSS/JS
- 后端：Vercel Edge Functions
- 数据库：Vercel KV (Redis)

## 目录结构

```
talent-test/
├── index.html          # H5测试页面
├── api/
│   └── submit.js       # 提交API
├── admin/
│   └── index.html      # 统计后台
├── package.json
└── vercel.json         # Vercel配置
```
