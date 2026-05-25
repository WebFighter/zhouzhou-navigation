# zhouzhou-navigation - Project Foundation Design

## Overview

Multi-functional navigation site with search, AI tools, and bookmark management. Multi-user system with admin capabilities.

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.x |
| Styling | Tailwind CSS | v4 |
| UI Components | shadcn/ui | latest |
| ORM | Prisma | latest |
| Auth | Auth.js (NextAuth v5) | beta |
| Database | PostgreSQL | any |

## Project Structure

```
zhouzhou-navigation/
├── app/
│   ├── (auth)/           # Auth pages (login/register)
│   │   ├── login/
│   │   └── register/
│   ├── (main)/           # Main app layout
│   │   ├── layout.tsx    # Main layout (sidebar + header)
│   │   ├── page.tsx      # Home (navigation page)
│   │   ├── profile/      # User settings
│   │   └── admin/        # Admin panel (category/link management)
│   ├── api/
│   │   └── auth/[...nextauth]/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components (Header, Sidebar)
│   └── navigation/       # Navigation components (Card, Category, SearchBar)
├── lib/
│   ├── prisma.ts         # Prisma client singleton
│   ├── auth.ts           # NextAuth config
│   └── utils.ts          # Utility functions
├── prisma/
│   ├── schema.prisma     # Data model
│   └── seed.ts           # Seed data
└── types/                # TypeScript types
```

## Data Model

### User
- id: String (cuid, primary)
- email: String (unique)
- name: String
- password: String (bcrypt hashed)
- image: String? (avatar URL)
- role: Enum (USER, ADMIN)
- createdAt, updatedAt: DateTime

### Category
- id: String (cuid, primary)
- name: String
- icon: String? (icon name/URL)
- sort: Int (ordering)
- userId: String → User
- links: Link[]
- createdAt, updatedAt: DateTime

### Link
- id: String (cuid, primary)
- title: String
- url: String
- description: String?
- icon: String? (favicon/URL)
- categoryId: String → Category
- userId: String → User
- sort: Int (ordering)
- tags: Tag[] (many-to-many via _LinkToTag)
- createdAt, updatedAt: DateTime

### Tag
- id: String (cuid, primary)
- name: String (unique)
- links: Link[] (many-to-many)

## Auth

- Provider: Credentials (email + password)
- Session: JWT strategy
- Password: bcrypt hash
- Middleware: protect /admin and /profile routes

## Database Connection

```
postgresql://postgres:123456@localhost:5432/zhouzhou_navigation
```

## Implementation Scope (This Phase)

Infrastructure setup only, no complete business features:

1. Install and configure Prisma + PostgreSQL connection
2. Initialize data models + run migration
3. Configure shadcn/ui (components + theme)
4. Configure NextAuth.js (Auth.js v5)
5. Create base layout (Header + Sidebar skeleton)
6. Seed data (test user + sample categories/links)
