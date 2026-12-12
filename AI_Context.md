# JanshoAI Frontend — AI Engineering Context & Coding Standards

> **Purpose:** Reference guide for AI coding assistants and engineers working in `Text-To-Speech-FE`. Every UI change, API integration, and refactor must follow these project patterns, responsive UI/UX standards, and TypeScript/Vercel build rules.

---

## 1. Tech Stack & Hosting
- **Framework:** React `19` + TypeScript (`~5.8`, `strict: true`, `noUnusedLocals: true`).
- **Bundler:** Vite `7` (`npm run build` executes `tsc -b && vite build`).
- **Styling & UI:** Tailwind CSS `v4` (`@tailwindcss/vite`, CSS variables in `src/index.css`) + shadcn/ui (Radix primitives + `cn()` from `src/lib/utils.ts`) + Lucide icons.
- **Routing:** `react-router-dom` `v7` using `HashRouter` (`src/App.tsx`, role routes in `src/routes/`).
- **State & Data:**
  - **Auth / Global Client State:** Redux Toolkit (`src/slice/auth.slice.ts`, typed hooks `useAppDispatch` / `useAppSelector`).
  - **Server State / Caching:** TanStack React Query `v5` (`useQuery`, `useMutation`, `useQueryClient`).
  - **Forms & Validation:** `react-hook-form` + `@hookform/resolvers` + `zod`.
  - **Notifications:** `sonner` (`toast.success`, `toast.error`).
- **Hosting Target:** **Vercel** (`vercel.json` SPA fallback rewrite).

---

## 2. Project Structure & Layer Rules

```text
src/
├── api/
│   ├── axiosInstance.ts   # Base URL resolution, Bearer interceptor, single-flight 401 refresh queue
│   ├── tokenStorage.ts    # In-memory access token ONLY (XSS-safe; never localStorage)
│   └── index.ts           # Exports api.axios
├── service/               # Typed API modules & SSE stream readers (no UI/toast logic inside pure API calls)
├── types/                 # Shared TypeScript interfaces & pure formatters (e.g., document.types.ts)
├── slice/                 # Redux store, auth.slice.ts, typed hooks
├── routes/                # AppRoute, OpenRoute, PublicRoute, UserRoute, SuperAdminRoute
├── data/                  # Constants (VOICES, SPEEDS, PITCHES) & sidebarData.tsx
├── components/
│   ├── ui/                # Reusable shadcn/ui primitives
│   ├── docAnalyzer/       # Modular Doc Analyzer subcomponents
│   ├── auth/              # LoginForm, SignForm
│   ├── landingPage/       # Navbar and landing modules
│   ├── app-sidebar.tsx    # Dashboard sidebar navigation
│   └── NavUser.tsx        # Top-bar user menu
├── pages/                 # Route-level page components (LandingPage, Auth, User/Home, User/DocAnalyzer)
├── Layout.tsx             # Authenticated shell (Sidebar + Sticky Header + Responsive Main)
└── index.css              # Design tokens, typography variables, dark/light themes
```

---

## 3. Security & API Integration Standards

1. **In-Memory Token Storage (OWASP XSS Protection):**
   - Access tokens are stored **strictly in memory** via `TokenStorage` (`src/api/tokenStorage.ts`). Never write tokens, secrets, or user passwords to `localStorage` or `sessionStorage`.
   - Long-lived refresh tokens are managed by the browser as `HttpOnly` cookies (`withCredentials: true`).
2. **Axios & Streaming Auth:**
   - Standard API requests go through `api.axios` (`src/api/index.ts`), which handles automatic `401` single-flight token refresh and global error toasts.
   - **Direct Signed-URL Uploads:** When uploading directly to external object storage (Supabase/Firebase `uploadMode: "signed-url"`), use standalone `axios.put(url, file, { headers })` **without** `api.axios` so backend `Authorization` headers or `withCredentials` do not break cloud CORS/signatures.
   - **SSE Streaming (`fetch`):** When streaming chat via `fetch` (`streamDocChatApi`), read `TokenStorage.getAccessToken()` and retry once after calling `/auth/refresh` if `response.status === 401`.
3. **Client-Side Validation First:**
   - Validate files immediately on drop/select (non-empty, supported extension/MIME, `<= MAX_DOC_FILE_SIZE_BYTES` — **2 MB**) before initiating network calls.
   - Use `react-hook-form` + `zod` for all user forms with accessible inline `<FormMessage />` errors.

---

## 4. shadcn/ui, Tailwind CSS & Product UI/UX Rules

Every new screen or component must look like a polished SaaS product and strictly use our component system:

1. **shadcn/ui First (No Raw HTML Controls):**
   - **Always use shadcn/ui primitives from `@/components/ui/*`** instead of raw HTML `<button>`, `<input>`, `<textarea>`, `<label>`, `<select>`, or hand-rolled modals/dropdowns:
     - Actions → `<Button>` (`variant`, `size`)
     - Text fields → `<Input>`, `<Textarea>`, `<Label>`
     - Forms → `<Form>`, `<FormField>`, `<FormItem>`, `<FormLabel>`, `<FormControl>`, `<FormMessage>`
     - Containers & Feedback → `<Card>`, `<Badge>`, `<Skeleton>`, `<Separator>`, `<Avatar>`, `<Tooltip>`
     - Overlays → `<Dialog>`, `<DropdownMenu>`, `<Sheet>`
   - **Need a new primitive?** Install the official shadcn component via `npx shadcn@latest add <component>` (`components.json` is configured with `new-york` style + `lucide` icons + `@/components/ui`) instead of writing raw HTML workarounds.
   - **Exceptions:** Raw `<input type="file" className="hidden" />` for custom file dropzones or `<a href=...>` for native file downloads are permitted when wrapped inside styled shadcn/React components.

2. **Tailwind CSS v4 & Design Token Standards:**
   - Style exclusively with Tailwind utility classes and semantic CSS theme tokens (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-destructive`) defined in `src/index.css` so **both Light and Dark modes** work seamlessly.
   - Always merge conditional class names with `cn(...)` from `@/lib/utils` (`clsx` + `tailwind-merge`).
   - Avoid inline `style={{ ... }}` for static styling, spacing, or colors (reserve inline `style` strictly for dynamic runtime values like progress bar percentages).

3. **Consistent Container & Padding Rhythm:**
   - **Public / Marketing Pages:** Always wrap sections in `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (avoid Tailwind's unconfigured `container` class which snaps inconsistently on ultra-wide screens).
   - **Dashboard Pages:** Use `max-w-6xl` or `max-w-7xl mx-auto` inside `Layout.tsx`'s `p-4 sm:p-6`. Use `h-dvh` (`100dvh`) instead of `h-screen` so mobile browser toolbars never clip content.
   - **Multi-Pane Workspaces:** Provide desktop split grids (`lg:grid-cols-12`) with `min-h-0` scroll regions, paired with a mobile/tablet view switcher (`lg:hidden`) so phones and tablets get full-height usable views.

4. **Typography & High-Contrast Legibility:**
   - Fonts are configured in `index.html` & `src/index.css`: `font-display` (**Plus Jakarta Sans**) for headings (`h1–h4`), `font-sans` (**Inter**) for UI/body, `font-mono` (**JetBrains Mono**) for technical badges/citations.
   - **Minimum Readable Sizes:**
     - Primary body, chat messages, summaries, and form inputs: **`text-sm` (`14px`)** or **`text-base` (`16px`)** with `leading-relaxed`.
     - Secondary metadata, helper captions, and citation pills: **`text-xs` (`12px`)**. Never use `text-[10px]` for readable content.
   - **Contrast:** On dark surfaces (`bg-zinc-950` / `bg-zinc-900`), never use `text-zinc-600` or `placeholder:text-zinc-600` for readable text—use `text-zinc-300` / `text-zinc-400` and `placeholder:text-zinc-500`.

5. **Accessibility, States & Authentic Product Polish:**
   - **a11y:** Every icon-only `<Button size="icon">` MUST have an `aria-label` (and `title` when helpful). Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
   - **Complete UI States:** Every data-driven view must handle **Loading** (`<Skeleton>` or spinner), **Empty**, **Error** (with retry action), and **Success** states.
   - **Touch-Friendly:** Never hide critical actions (e.g., delete/retry buttons) behind `:hover` on touch devices—use `sm:opacity-0 sm:group-hover:opacity-100` so mobile/tablet users see them immediately.
   - Avoid fake skeleton placeholder bars on marketing pages or decorative `Sparkles` icons on auth/form submit buttons. Present real product workflows and truthful feature statuses (`Live` vs `Roadmap`/`Soon`).

---

## 5. React, TypeScript & Performance Rules

1. **React Fast Refresh Compatibility:**
   - Component files (`*.tsx` inside `src/components/` or `src/pages/`) should **only export React components**. Place shared constants, types, and pure helper functions (like `formatBytes`) in `src/types/` or `src/lib/`.
2. **No `any` & No Unused Locals:**
   - Never use `any` in new frontend code; handle caught errors with `unknown` and a typed helper (`getErrorMessage`).
   - Remember `tsconfig.app.json` enforces `noUnusedLocals` during `npm run build` (`tsc -b && vite build`), which Vercel runs on deploy—never leave unused imports or destructured variables (like `_unused`).
3. **Memory, Bundle & Render Hygiene:**
   - Always revoke `URL.createObjectURL(...)` in `useEffect` cleanup or after download triggers.
   - Wrap derived arrays passed into `useEffect` dependencies with `useMemo`.
   - Debounce search inputs (`250ms–300ms`) before firing React Query fetches, and invalidate relevant query keys (`queryClient.invalidateQueries`) after mutations.
   - Prefer route-level code splitting (`React.lazy` + `<Suspense>`) for heavy feature pages when growing the app so initial landing bundle stays fast.

---

## 6. Pre-Completion Verification Checklist

Before concluding any frontend task:
1. Run `npx eslint` on all created/modified files and verify **0 errors and 0 warnings**.
2. Run `npm run build` (`tsc -b && vite build`) inside `Text-To-Speech-FE` and verify **exit code `0`** (ensures Vercel production build will pass).
3. Check layout responsiveness at mobile (`375px`), tablet (`768px`), laptop (`1280px`), and large desktop (`1440px+`) breakpoints, plus both Light and Dark modes for dashboard pages.
