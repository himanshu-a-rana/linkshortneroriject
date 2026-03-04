# Authentication Agent Instructions

This document defines the standards for authentication in the Link Shortener app. All agents must follow these rules when implementing or modifying authentication logic.

---

## 1. Auth Provider: Clerk Only
- **Clerk** (`@clerk/nextjs` v7) is the sole authentication provider.
- No other auth methods, libraries, or custom logic are permitted.

## 2. Protected Routes
- The `/dashboard` page is protected and requires the user to be logged in.
- Use Clerk middleware in `middleware.ts` to enforce authentication for protected routes.
- Example:
  ```ts
  import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
  const isProtected = createRouteMatcher(['/dashboard(.*)']);
  export default clerkMiddleware((auth, req) => {
    if (isProtected(req)) auth().protect();
  });
  export const config = { matcher: ['/((?!_next|.*\\..*).*)'] };
  ```

## 3. Homepage Redirect
- If a logged-in user accesses the homepage (`/`), redirect them to `/dashboard`.
- Use Clerk's server-side `auth()` in the homepage Server Component:
  ```ts
  import { auth } from '@clerk/nextjs/server';
  import { redirect } from 'next/navigation';
  export default async function HomePage() {
    const { userId } = await auth();
    if (userId) redirect('/dashboard');
    // ...render landing page for unauthenticated users
  }
  ```

## 4. Sign In / Sign Up Modals
- Sign in and sign up must always launch as Clerk modals, not as standalone pages.
- Use Clerk's modal components in the UI:
  ```tsx
  import { SignIn, SignUp } from '@clerk/nextjs';
  // Render <SignIn /> or <SignUp /> in a modal dialog
  ```
- Do not implement custom modal logic for authentication.

## 5. No Redundant User Data
- Do not store Clerk user data in the database except for `userId` (string).
- Use `userId` as the foreign key for all user-linked data.

## 6. Reference
- For more details, see [AGENTS.md](../AGENTS.md) and Clerk documentation.

---

*Last updated: 2026-03-04*
