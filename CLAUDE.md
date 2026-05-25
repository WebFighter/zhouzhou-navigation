# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指导。

## 项目概述

周周导航（ZhouZhou Navigation）—— 一个多功能导航站，集成搜索、AI 工具、书签管理等功能。支持多用户系统和管理员权限。

## 常用命令

```bash
pnpm dev              # 启动开发服务器 (http://localhost:3000)
pnpm build            # 生产构建
pnpm lint             # 运行 ESLint
pnpm db:migrate       # 运行 Prisma 迁移（交互式，需输入迁移名称）
pnpm db:push          # 推送 schema 到数据库（不生成迁移文件）
pnpm db:seed          # 填充测试数据
pnpm db:studio        # 打开 Prisma Studio 数据库管理界面
pnpm db:generate      # 修改 schema 后重新生成 Prisma Client
```

修改 `prisma/schema.prisma` 后，运行 `pnpm db:migrate` 创建迁移并重新生成客户端。

## 技术栈

- **框架**: Next.js 16（App Router, Turbopack）
- **样式**: Tailwind CSS v4 + shadcn/ui（base-nova 风格，使用 `@base-ui/react` —— **不支持 `asChild` 属性**，需使用 `render` 属性替代）
- **ORM**: Prisma v6（provider: `prisma-client-js`，从 `@prisma/client` 导入）
- **认证**: NextAuth v5 beta（Auth.js，Credentials 登录方式，JWT 会话）
- **数据库**: PostgreSQL
- **包管理器**: pnpm

## 架构

### 路由组

- `app/(main)/` — 主应用布局，包含 Header + Sidebar。服务端组件布局通过 `auth()` 获取会话。
- `app/(auth)/` — 登录/注册页面，独立布局（无侧边栏/顶栏）。
- `app/api/auth/[...nextauth]/` — NextAuth API 路由处理。
- `app/api/register/` — 用户注册接口。

### 中间件

`middleware.ts` 使用 `next-auth/jwt` 的 `getToken()`（兼容 Edge Runtime，不导入 Prisma）。保护 `/admin` 和 `/profile` 路由；已登录用户访问认证页面时重定向到首页。

### 认证流程

- `lib/auth.ts` — NextAuth 配置，使用 `PrismaAdapter`、Credentials 提供者、JWT 策略。导出 `handlers`、`auth`、`signIn`、`signOut`。
- `lib/auth.config.ts` — TypeScript 类型扩展，为 `next-auth` 的 Session/JWT 添加 `id`、`role` 字段。
- `lib/prisma.ts` — PrismaClient 单例（开发环境缓存在 `globalThis`）。
- 密码使用 bcryptjs 哈希（cost factor 12）。

### 数据库模型

所有表使用 snake_case 列名（通过 `@map()` 映射）。五个模型：
- **User** (`users`) — 邮箱、姓名、哈希密码、角色枚举（USER/ADMIN）
- **Category** (`categories`) — 名称、图标、排序，属于 User
- **Link** (`links`) — 标题、URL、描述、图标，属于 Category 和 User
- **Tag** (`tags`) — 唯一名称
- **LinkToTag** (`link_to_tag`) — 多对多关联表（复合主键: linkId + tagId）

级联删除：User → Category/Link，Category → Link，Link/Tag → LinkToTag。

### shadcn/ui 注意事项

本项目使用 shadcn/ui v4，`base-nova` 风格（底层为 `@base-ui/react`）。组件**不支持** Radix 的 `asChild` 模式。需要渲染为不同元素时，使用 `render` 属性（如 `<DropdownMenuItem render={<Link href="/foo" />}>`）。

### 关键文件

- `components.json` — shadcn/ui 配置
- `components/providers.tsx` — 客户端 `SessionProvider` 包装组件
- `components/layout/` — Header（用户菜单）、Sidebar（导航链接）
- `app/globals.css` — Tailwind + shadcn 主题变量（oklch 色彩空间，支持亮/暗色）

### 环境变量

- `DATABASE_URL` — PostgreSQL 连接字符串
- `AUTH_SECRET` — NextAuth JWT 签名密钥

## 测试数据

运行 `pnpm db:seed` 后：
- 管理员：`admin@zhouzhou.com` / `admin123`（角色: ADMIN）
- 普通用户：`test@zhouzhou.com` / `admin123`（角色: USER）
- 5 个分类、7 个示例链接、4 个标签


## 注意
   - 所有对话和git提交优先使用中文。
   - 在我不主动说提交代码时，请勿提交代码。