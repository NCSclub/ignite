# Ignite 2027 – Tech Club Event Website

A small website for our club's event: a **landing page** (Hero, Countdown, Schedule) and a **registration page** that saves attendees in **Supabase**.

Built with **Next.js (App Router) + React + TypeScript + Tailwind CSS + Supabase**.

> Right now every component is a **stub**: a coloured dashed box that shows where it goes.
> Your job is to replace your stub with the real thing. The site runs from day one.

---

## 1. Install (first time only)

You need: [Node.js 20.9 or newer](https://nodejs.org) (LTS), [Git](https://git-scm.com), and [VS Code](https://code.visualstudio.com).

```bash
git clone <REPO-URL>
cd ignite
npm install
npm run dev
```

You do **not** need a `.env.local` file to work on the design: the site runs without it. Only Fadi manages the keys.

Open **http://localhost:3000**. Edit a file, save, and the page updates by itself.

VS Code will offer to install the recommended extensions (Tailwind, ESLint): say **yes**.

### How this project was created (for reference, you don't need to run this)

```bash
npx create-next-app@latest ignite --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --turbopack
cd ignite
npm install @supabase/supabase-js
```

### Supabase setup (Fadi only)

1. Create a free project on [supabase.com](https://supabase.com).
2. **SQL Editor → New query** → paste [`supabase/schema.sql`](supabase/schema.sql) → **Run**. This creates the `registrations` table and its security rules.
3. **Project Settings → API Keys**: copy the project URL and the **publishable** key into `.env.local`. Fadi sends them privately to whoever needs them (never on GitHub, never in the group chat).
4. Restart `npm run dev`.

The site works without Supabase too; only the "Register" submit will say it's not configured.

### Useful commands

| Command         | What it does                                         |
| --------------- | ---------------------------------------------------- |
| `npm run dev`   | Start the site at http://localhost:3000              |
| `npm run lint`  | Check the code for mistakes                          |
| `npm run build` | Build like the real server does. **Must pass before every PR.** |

---

## 2. Folder structure

```
ignite/
├── app/                      ← PAGES. The folder name is the URL.
│   ├── layout.tsx            ← Shared frame: Navbar + page + Footer (on every page)
│   ├── page.tsx              ← Landing page  "/"  (Hero → Countdown → Schedule)
│   ├── register/page.tsx     ← Registration page  "/register"
│   ├── not-found.tsx         ← Friendly 404 page
│   └── globals.css           ← Site-wide styles (Tailwind is loaded here)
├── components/               ← One file per section. This is where you work.
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── Countdown.tsx
│   ├── Schedule.tsx
│   ├── Footer.tsx
│   └── RegistrationForm.tsx
├── lib/                      ← Non-visual code
│   ├── event.ts              ← ALL event text, date and schedule (edit here, not in components)
│   ├── supabase.ts           ← The Supabase connection
│   └── registration.ts       ← registerUser(): sends a registration to Supabase
├── types/                    ← TypeScript "shapes" of our data
│   ├── event.ts
│   └── registration.ts
├── supabase/schema.sql       ← Database table + security rules
├── .env.example              ← Template for your secret .env.local
└── .github/pull_request_template.md
```

Every stub file starts with a comment block: **PURPOSE, PROPS, WHAT IT SHOULD DISPLAY, CONCEPTS YOU'LL PRACTISE, DONE WHEN, HINTS**. Read it before you start.

---

## 3. Who does what (component → branch)

### The team

| Person     | Side      | Role                                                                 |
| ---------- | --------- | -------------------------------------------------------------------- |
| **Fadi**   | Backend   | Senior · Supabase project, database, `.env.local` keys · reviews backend + the registration page |
| **Moufdi** | Backend   | `registerUser()`: the function that saves a sign-up                  |
| **Manar**  | Frontend  | Senior · Navbar, page layout · reviews the frontend PRs              |
| **Wassim** | Frontend  | Countdown + the whole Registration page (page + form)                |
| **Rayan**  | Frontend  | Hero, Footer, 404 page                                               |
| **Salma**  | Frontend  | Schedule + the real event text, date and schedule                    |

### Tasks

| File                                                    | Branch                   | Owner      | Reviewer |
| ------------------------------------------------------- | ------------------------ | ---------- | -------- |
| Supabase project + `.env.local` keys (not in Git)       | none                     | **Fadi**   | -        |
| `supabase/schema.sql` + `lib/supabase.ts`               | `feature/database`       | **Fadi**   | Moufdi   |
| `lib/registration.ts` (`registerUser`)                  | `feature/register-user`  | **Moufdi** | Fadi     |
| `components/Navbar.tsx`                                 | `feature/navbar`         | **Manar**  | Wassim   |
| `app/layout.tsx` + `app/page.tsx`                       | `feature/layout`         | **Manar**  | Wassim   |
| `components/Countdown.tsx`                              | `feature/countdown`      | **Wassim** | Manar    |
| `app/register/page.tsx` + `components/RegistrationForm.tsx` | `feature/register-page` | **Wassim** | Fadi   |
| `components/Hero.tsx`                                   | `feature/hero`           | **Rayan**  | Manar    |
| `components/Footer.tsx`                                 | `feature/footer`         | **Rayan**  | Manar    |
| `app/not-found.tsx`                                     | `feature/not-found`      | **Rayan**  | Manar    |
| `components/Schedule.tsx`                               | `feature/schedule`       | **Salma**  | Manar    |
| `lib/event.ts` (real texts, date, schedule)             | `content/event-info`     | **Salma**  | Manar    |

The owner is also written at the top of each file (**OWNER** line). Your branch already exists on GitHub: just check it out.

### Order and who waits for whom

1. **Day 1:** Fadi creates the Supabase project, runs `schema.sql`, and sends the keys **privately** to the people who need to test sign-ups (Moufdi, Wassim). Never in the group chat, never on GitHub.
2. Everyone else can start right away: the site already runs without Supabase.
3. Wassim's form calls Moufdi's `registerUser()`. Wassim builds the whole page and form first (the placeholder already returns an error, so the error message can be tested). Moufdi and Wassim test the full sign-up together once both branches are merged.
4. Rayan and Salma: start with **Hero** and **Schedule**. Stuck for more than 30 minutes? Ask Manar (frontend) or Fadi (backend).

## 4. Git rules (read before your first commit)

1. **Never work on `main`.** `main` is the live, working version. Nobody pushes to it directly.
2. **Work only on your own branch** from the table above (they already exist on GitHub).
3. **Only edit your own files.** Need a change in someone else's file (or in `lib/event.ts`)? Ask them first.
4. **Start every day by updating:**
   ```bash
   git checkout main
   git pull
   git checkout feature/your-branch
   git merge main
   ```
5. **Commit small and often**, with a clear message that says what changed:
   `feat(hero): add register button` · `fix(countdown): stop negative numbers` · `style(footer): stack on phones`
6. **Before opening a Pull Request:** `npm run lint` and `npm run build` must both pass, and you checked your page on a phone-size screen (browser DevTools → toggle device).
7. **Pull Request into `main`**, fill in the checklist, and get **1 approval** from the reviewer in the table above. The reviewer merges, not the author.
8. **Never commit `.env.local`** or any key. If you did by mistake, tell Fadi right away (the key must be changed).
9. Merge conflict and you're unsure? **Stop and ask** Manar (frontend) or Fadi (backend). Don't delete other people's code to make it go away.

### Your first branch, step by step

```bash
git checkout main
git pull
git checkout feature/hero             # YOUR branch from the table (it already exists)
git merge main
# ... edit components/Hero.tsx, save, check http://localhost:3000 ...
git add components/Hero.tsx
git commit -m "feat(hero): add title and register button"
git push -u origin feature/hero
```

Then open GitHub → **Compare & pull request**.

---

## 5. Tips for beginners

- Your stub already shows on the page as a dashed box. Change something tiny, save, and watch it update: that's your feedback loop.
- Errors show up in the browser (red overlay) and in the terminal running `npm run dev`. Read the **first** line; it usually says the file and line number.
- Tailwind cheat sheet: https://tailwindcss.com/docs · Next.js docs: https://nextjs.org/docs
