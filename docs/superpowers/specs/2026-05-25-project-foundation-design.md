# 周周导航 - 项目基础设计

## 概述

多功能导航站，集成搜索、AI 工具、书签管理。多用户系统，支持管理员权限。

## 技术栈

| 层面 | 技术 | 版本 |
|------|------|------|
| 框架 | Next.js (App Router) | 16.x |
| 样式 | Tailwind CSS | v4 |
| UI 组件 | shadcn/ui | 最新 |
| ORM | Prisma | v6 |
| 认证 | Auth.js (NextAuth v5) | beta |
| 数据库 | PostgreSQL | 任意 |

## 项目结构

```
zhouzhou-navigation/
├── app/
│   ├── (auth)/           # 认证页面（登录/注册）
│   │   ├── login/
│   │   └── register/
│   ├── (main)/           # 主应用布局
│   │   ├── layout.tsx    # 主布局（侧边栏 + 顶栏）
│   │   ├── page.tsx      # 首页（导航页面）
│   │   ├── profile/      # 用户设置
│   │   └── admin/        # 管理后台（分类/链接管理）
│   ├── api/
│   │   └── auth/[...nextauth]/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/               # shadcn/ui 组件
│   ├── layout/           # 布局组件（Header, Sidebar）
│   └── navigation/       # 导航组件（Card, Category, SearchBar）
├── lib/
│   ├── prisma.ts         # Prisma 客户端单例
│   ├── auth.ts           # NextAuth 配置
│   └── utils.ts          # 工具函数
├── prisma/
│   ├── schema.prisma     # 数据模型
│   └── seed.ts           # 种子数据
└── types/                # TypeScript 类型定义
```

## 数据模型

### User（用户）
- id: String (cuid, 主键)
- email: String (唯一)
- name: String
- password: String (bcrypt 哈希)
- image: String? (头像 URL)
- role: Enum (USER, ADMIN)
- createdAt, updatedAt: DateTime

### Category（分类）
- id: String (cuid, 主键)
- name: String
- icon: String? (图标名称/URL)
- sort: Int (排序)
- userId: String → User
- links: Link[]
- createdAt, updatedAt: DateTime

### Link（链接）
- id: String (cuid, 主键)
- title: String
- url: String
- description: String?
- icon: String? (网站图标/URL)
- categoryId: String → Category
- userId: String → User
- sort: Int (排序)
- tags: Tag[] (多对多，通过 LinkToTag)
- createdAt, updatedAt: DateTime

### Tag（标签）
- id: String (cuid, 主键)
- name: String (唯一)
- links: Link[] (多对多)

## 认证

- 提供者: Credentials（邮箱 + 密码）
- 会话: JWT 策略
- 密码: bcrypt 哈希
- 中间件: 保护 /admin 和 /profile 路由

## 数据库连接

```
postgresql://postgres:123456@localhost:5432/zhouzhou_navigation
```

## 实施范围（本阶段）

仅搭建基础设施，不实现完整业务功能：

1. 安装配置 Prisma + PostgreSQL 连接
2. 初始化数据模型 + 运行迁移
3. 配置 shadcn/ui（组件 + 主题）
4. 配置 NextAuth.js (Auth.js v5)
5. 创建基础布局（Header + Sidebar 骨架）
6. 种子数据（测试用户 + 示例分类/链接）
