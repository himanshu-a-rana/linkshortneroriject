# Link Shortener — Agent Coding Standards
**⚠️ BEFORE GENERATING ANY CODE: It is INCREDIBLY IMPORTANT to ALWAYS read the relevant individual instruction files within the `/docs` directory. These files take precedence and contain domain-specific rules that MUST be followed.**

This is the primary instruction file for LLM agents contributing to the **Link Shortener** project. Read this document in full before making any changes. Additional agent instruction files in this directory take precedence for their specific domains.


For detailed guidelines on specific topics, refer to the modular documentation in the `/docs` directory. ALWAYS refer to the relevant .md file BEFORE generating any code.

**UI Layer:** All UI elements must use shadcn/ui components. Do NOT create custom UI components. See [docs/UI_AGENT.md](docs/UI_AGENT.md) for details.

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Directory Structure](#3-directory-structure)
4. [Environment Variables](#4-environment-variables)
5. [Database — Drizzle ORM + Neon](#5-database--drizzle-orm--neon)
6. [Authentication — Clerk](#6-authentication--clerk)
7. [TypeScript Standards](#7-typescript-standards)
8. [Next.js App Router Standards](#8-nextjs-app-router-standards)
9. [UI & Styling](#9-ui--styling)
10. [API Routes](#10-api-routes)
11. [Error Handling](#11-error-handling)
12. [Security](#12-security)
13. [Naming Conventions](#13-naming-conventions)
14. [Comments & Documentation](#14-comments--documentation)
15. [Linting & Build Validation](#15-linting--build-validation)
16. [Agent Workflow Rules](#16-agent-workflow-rules)

17. [Authentication Agent Instructions](docs/AUTH_AGENT.md)
18. [UI Agent Instructions](docs/UI_AGENT.md)

---

## 1. Project Overview

A full-stack URL shortener built with Next.js. Users can create short links, manage them through a dashboard, and track click analytics. Authentication is handled by Clerk; persisted data lives in a Neon Postgres database accessed through Drizzle ORM.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Auth | Clerk (`@clerk/nextjs` v7) |
| Database | Neon Serverless Postgres |
| ORM | Drizzle ORM (`drizzle-orm` + `drizzle-kit`) |
| Styling | Tailwind CSS v4 |
| Component library | shadcn/ui (Radix UI primitives) |
| Icons | Lucide React |
| Class utilities | `clsx` + `tailwind-merge` via `cn()` in `lib/utils.ts` |

---

## 3. Directory Structure

```
/
├── app/                    # Next.js App Router pages and layouts
│   ├── layout.tsx          # Root layout — ClerkProvider lives here
│   ├── page.tsx            # Home / landing page
│   ├── globals.css         # Global styles and Tailwind directives
│   └── [slug]/             # Dynamic catch-all for short-link redirects
│       └── page.tsx
│
├── db/
│   ├── index.ts            # Drizzle client (single export: `db`)
│   └── schema.ts           # ALL table definitions — do not split
│
├── lib/
│   └── utils.ts            # Shared helpers (cn, slug generation, etc.)
│
├── docs/                   # Agent instruction files (Markdown only)
│
├── drizzle.config.ts       # Drizzle Kit config (do not edit casually)
├── next.config.ts          # Next.js config
├── components.json         # shadcn/ui config
└── tsconfig.json
```

**Rules:**
- New pages go under `app/`.
- New reusable React components go under `components/` (create the directory if absent; follow shadcn conventions).
- Server-only utilities (e.g., database helpers, slug generators) go in `lib/` or dedicated files under `db/`.
- Never place business logic directly inside a page or layout file — extract it into a `lib/` helper or a Server Action.

---

## 4. Environment Variables

All environment variables must be defined in `.env.local` (never committed). Reference them only via `process.env.*`.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |

**Rules:**
- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser — never put secrets there.
- Always use the non-null assertion (`process.env.DATABASE_URL!`) only in server-side modules (e.g., `db/index.ts`, Server Actions, Route Handlers). Never in client components.
- Do not hardcode any URLs, tokens, or credentials.

---

## 5. Database — Drizzle ORM + Neon

### Client

The single `db` instance is exported from `db/index.ts`. Import it directly:

```ts
import { db } from '@/db';
```

### Schema

All table definitions live in `db/schema.ts`. Do not create additional schema files.

```ts
// db/schema.ts — example table
import { pgTable, text, timestamp, integer } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2'; // or nanoid

export const links = pgTable('links', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  originalUrl: text('original_url').notNull(),
  slug: text('slug').notNull().unique(),
  userId: text('user_id').notNull(),           // Clerk user ID
  clicks: integer('clicks').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
```

### Query Patterns

Always use Drizzle query builder — never raw SQL strings unless absolutely necessary, and document why.

```ts
// Fetch all links for a user
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

const userLinks = await db
  .select()
  .from(links)
  .where(eq(links.userId, userId));
```

### Migrations

Run migrations with Drizzle Kit:

```bash
npx drizzle-kit generate   # generate migration files
npx drizzle-kit migrate    # apply migrations to Neon
```

Never mutate the database schema at runtime.

---

## 6. Authentication — Clerk

`ClerkProvider` wraps the entire application in `app/layout.tsx`. Do not add another provider instance.

### Server-side (Server Components & Route Handlers)

```ts
import { auth, currentUser } from '@clerk/nextjs/server';

// Get userId in a Server Component or Route Handler
const { userId } = await auth();
if (!userId) {
  // handle unauthenticated state
}
```

### Client-side

```tsx
import { useUser, useAuth } from '@clerk/nextjs';

const { user, isLoaded } = useUser();
```

### Protecting Routes

Use Clerk middleware (`middleware.ts` at the project root) to protect private routes. Match patterns that require authentication.

```ts
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtected = createRouteMatcher(['/dashboard(.*)']);

export default clerkMiddleware((auth, req) => {
  if (isProtected(req)) auth().protect();
});

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
};
```

**Rules:**
- Never store Clerk user data redundantly in the database beyond `userId`.
- Use `userId` (string from Clerk) as the foreign key in all tables linking data to a user.

---

## 7. TypeScript Standards

- **No `any`** — use `unknown` and narrow the type, or define a proper interface/type.
- All function parameters and return types must be explicitly typed.
- Prefer `type` for object shapes and unions; use `interface` when declaration merging is needed.
- Use `satisfies` for config objects where type inference is preferred over assertion.

```ts
// Good
async function createShortLink(payload: CreateLinkPayload): Promise<Link> { ... }

// Bad
async function createShortLink(payload: any): Promise<any> { ... }
```

- Use path alias `@/` (maps to project root) for all internal imports — configured in `tsconfig.json`.

```ts
import { db } from '@/db';
import { cn } from '@/lib/utils';
```

---

## 8. Next.js App Router Standards

### Server vs. Client Components

- **Default to Server Components.** Only add `'use client'` when the component uses browser APIs, React hooks (`useState`, `useEffect`, etc.), or Clerk client hooks.
- Keep Client Components as leaf nodes — push data fetching and auth up to Server Components.

### Data Fetching

Fetch data in Server Components or via Server Actions — never via `useEffect` + `fetch` from a Client Component unless dealing with real-time data.

```tsx
// app/dashboard/page.tsx — Server Component
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { links } from '@/db/schema';
import { eq } from 'drizzle-orm';

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const userLinks = await db.select().from(links).where(eq(links.userId, userId));

  return <LinkList links={userLinks} />;
}
```

### Server Actions

Define Server Actions in separate files under `lib/actions/` and annotate with `'use server'`.

```ts
// lib/actions/links.ts
'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function deleteLink(id: string): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  await db.delete(links).where(and(eq(links.id, id), eq(links.userId, userId)));
}
```

### Redirects

```ts
import { redirect } from 'next/navigation';
```

### Metadata

Set per-page `metadata` exports in every `page.tsx`.

---

## 9. UI & Styling

### Tailwind CSS v4

- Use Tailwind utility classes exclusively for styling — no inline `style` props unless dynamically computed values are unavoidable.
- Tailwind v4 uses `@import "tailwindcss"` — do not use the v3 `@tailwind` directives.
- Custom design tokens belong in `app/globals.css` as CSS custom properties.

### shadcn/ui Components

Install new shadcn components using the CLI, which respects `components.json`:

```bash
npx shadcn@latest add button
npx shadcn@latest add input
```

Installed components land in `components/ui/`. Do not manually edit generated shadcn files unless absolutely necessary; prefer wrapping them.

### Class Utilities

Always use the `cn()` helper from `lib/utils.ts` for conditional class combinations:

```tsx
import { cn } from '@/lib/utils';

<button className={cn('base-classes', isActive && 'active-class', className)} />
```

### Icons

Use Lucide React. Import individual icons — do not import the entire library.

```tsx
import { Link2, Copy, Trash2 } from 'lucide-react';
```

### Accessibility

- All interactive elements must have accessible labels (`aria-label`, `aria-describedby`, or visible text).
- Use semantic HTML: `<nav>`, `<main>`, `<section>`, `<button>`, `<a>` appropriately.
- Keyboard navigation must work on all interactive UI elements.

---

## 10. API Routes

Place Route Handlers under `app/api/` following the App Router convention.

```ts
// app/api/links/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // ...
}
```

**Rules:**
- Always authenticate at the top of every handler that touches user data.
- Validate request body/params before any database call. Prefer `zod` for schema validation if added.
- Return consistent JSON shapes: `{ data: T }` for success, `{ error: string }` for errors.
- Use appropriate HTTP status codes: `200`, `201`, `400`, `401`, `403`, `404`, `500`.

---

## 11. Error Handling

- Wrap database calls in `try/catch` within Route Handlers and Server Actions.
- Never expose raw error messages or stack traces to the client.
- Log errors server-side (`console.error`) with enough context to debug.

```ts
try {
  const result = await db.insert(links).values(payload).returning();
  return NextResponse.json({ data: result[0] }, { status: 201 });
} catch (err) {
  console.error('[create-link]', err);
  return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
}
```

---

## 12. Security

- **Ownership checks:** Before any mutating operation (update, delete), verify `userId` matches the record's owner in the database. Do not trust client-supplied IDs alone.
- **Slug validation:** Slugs must be alphanumeric with hyphens only (`/^[a-z0-9-]+$/`). Reject anything else.
- **URL validation:** Validate that `originalUrl` is a well-formed HTTP/HTTPS URL before storing.
- **Rate limiting:** Add rate limiting on the redirect and create-link endpoints before production deployment.

---

## 13. Naming Conventions

| Entity | Convention | Example |
|---|---|---|
| Files (components) | PascalCase | `LinkCard.tsx` |
| Files (utils/actions) | camelCase | `generateSlug.ts` |
| React components | PascalCase | `LinkCard` |
| Functions / variables | camelCase | `createShortLink` |
| Database table names | snake_case | `links`, `click_events` |
| Database column names | snake_case | `original_url`, `created_at` |
| Drizzle schema exports | camelCase | `links`, `clickEvents` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_SLUG_LENGTH` |
| Types / Interfaces | PascalCase | `LinkRecord`, `CreateLinkPayload` |

---

## 14. Comments & Documentation

- Use JSDoc for all exported functions and types:

```ts
/**
 * Generates a cryptographically random URL slug.
 * @param length - Desired slug character length (default: 6)
 * @returns A lowercase alphanumeric slug string
 */
export function generateSlug(length = 6): string { ... }
```

- Inline comments should explain *why*, not *what*.
- Remove all TODO comments before merging unless they reference a tracked issue (`// TODO(#42): ...`).

---

## 15. Linting & Build Validation

Before submitting any changes:

```bash
npm run lint     # ESLint (eslint-config-next)
npm run build    # TypeScript type-check + Next.js build
```

All lint and build errors must be resolved. Do not disable ESLint rules with `eslint-disable` comments without a written justification in the same comment.

---

## 16. Agent Workflow Rules

1. **Read before writing.** Always read the relevant existing file(s) before modifying them.
2. **No breaking changes** without explicit instruction. If a change is risky, note it clearly.
3. **Prefer refactoring over rewriting.** Keep diffs small and targeted.
4. **Update `/docs`** when introducing new patterns, dependencies, or architectural decisions.
5. **Do not create new files speculatively.** Only create files that are required by the task.
6. **One concern per file.** Do not merge unrelated logic into a single file.
7. **Check schema before querying.** Always read `db/schema.ts` before writing any Drizzle query to ensure column names and types are correct.
8. **Verify auth on every mutation.** No database write or delete may occur without a verified `userId` from Clerk.
9. **Do not commit secrets.** Never write `.env` values into source files.
10. **Separate agent instructions into separate `.md` files** in `/docs` by domain (e.g., `DATABASE_AGENT.md`, `AUTH_AGENT.md`, `UI_AGENT.md`).

---

*Last updated: 2026-03-04*
