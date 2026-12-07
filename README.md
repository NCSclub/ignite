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
| `npm run test:db` | Test the database rules (`supabase/schema.sql`) offline. Must say "0 failed". |

---

## 2. Folder structure

```
ignite/
├── app/                      ← PAGES. The folder name is the URL.
│   ├── layout.tsx            ← Shared frame: Navbar + page + Footer (on every page)
│   ├── page.tsx              ← Landing page  "/"  (Hero → Countdown → Schedule)
│   ├── register/page.tsx     ← Registration page  "/register"
│   ├── submit/page.tsx       ← Project submission page  "/submit" (team lead must be registered)
│   ├── dashboard/page.tsx    ← Organizers only  "/dashboard" (sign-ups + projects, CSV export)
│   ├── not-found.tsx         ← Friendly 404 page
│   └── globals.css           ← Site-wide styles (Tailwind is loaded here)
├── components/               ← One file per section. This is where you work.
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── Countdown.tsx
│   ├── Schedule.tsx
│   ├── Footer.tsx
│   ├── RegistrationForm.tsx
│   ├── SubmissionForm.tsx
│   └── AdminDashboard.tsx
├── lib/                      ← Non-visual code
│   ├── event.ts              ← ALL event text, date and schedule (edit here, not in components)
│   ├── supabase.ts           ← The Supabase connection
│   ├── registration.ts       ← registerUser(): sends a registration to Supabase
│   ├── submissions.ts        ← submitProject(): sends a team's project to Supabase
│   └── admin.ts              ← Dashboard: organizer login link, load data, CSV
├── types/                    ← TypeScript "shapes" of our data
│   ├── event.ts
│   ├── registration.ts
│   └── submission.ts
├── supabase/schema.sql       ← Database table + security rules
├── .env.example              ← Template for your secret .env.local
└── .github/pull_request_template.md
```

Every stub file starts with a comment block: **PURPOSE, PROPS, WHAT IT SHOULD DISPLAY, CONCEPTS YOU'LL PRACTISE, DONE WHEN, HINTS**. Read it before you start.

---

## 3. Who does what

### The team: everyone has ONE branch, named after them

| Person     | Side      | Your branch | Your tasks                                                    | Your reviewer |
| ---------- | --------- | ----------- | ------------------------------------------------------------- | ------------- |
| **Fadi**   | Backend   | `fadi`      | Supabase project, `.env.local` keys, `supabase/schema.sql`, `lib/supabase.ts`, `/submit`, `/dashboard`, `components/Hero.tsx`, `app/not-found.tsx` | Moufdi |
| **Moufdi** | Backend   | `moufdi`    | `lib/registration.ts` (`registerUser`: saves a sign-up; first version written by Fadi, read it and improve) | Fadi |
| **Manar**  | Frontend  | `manar`     | `components/Navbar.tsx`, `app/layout.tsx`, `app/page.tsx`     | Fadi          |
| **Wassim** | Frontend  | `wassim`    | `components/Countdown.tsx`, `app/register/page.tsx`, `components/RegistrationForm.tsx` | Manar |
| **Rayan**  | Frontend  | `rayan`     | `components/Footer.tsx` (hidden in `app/layout.tsx` until it is ready) | Manar   |
| **Salma**  | Frontend  | `salma`     | `components/Schedule.tsx`, `lib/event.ts` (real text, date, schedule) | Manar |

Essam oversees the project (no tasks). The owner and branch are also written at the top of each file.
Your branch already exists on GitHub: just check it out (see "Your first day" below).

### Order and who waits for whom

1. **Day 1:** Fadi creates the Supabase project, runs `schema.sql`, and sends the keys **privately** to the people who need to test sign-ups (Moufdi, Wassim). Never in the group chat, never on GitHub.
2. Everyone else can start right away: the site already runs without Supabase.
3. Wassim's form calls Moufdi's `registerUser()`. Wassim builds the whole page and form first (the placeholder already returns an error, so the error message can be tested). Moufdi and Wassim test the full sign-up together once both branches are merged.
4. Rayan: **Footer**. Salma: **Schedule**. Stuck for more than 30 minutes? Ask Manar (frontend) or Fadi (backend).

### Organizers and the dashboard

`/dashboard` shows every sign-up and every submitted project (search + CSV download). Login = a link sent by email, no password.
Only emails in the `admins` table can log in. To add an organizer, Fadi runs this in Supabase → SQL Editor:

```sql
insert into public.admins (email) values ('their.email@gmail.com');
```

Note: Supabase's free email service only sends login links to members of the Supabase organization, so new organizers must also be invited there (or we set up our own email sender).
Before going live: add the real website address to Supabase → Authentication → URL Configuration.

## 4. Git rules (read before your first commit)

1. **Never work on `main`.** `main` is the live, working version. Nobody pushes to it directly.
2. **Work only on your own branch** (your name, from the table above). It already exists on GitHub.
3. **Only edit your own files.** Need a change in someone else's file (or in `lib/event.ts`)? Ask them first.
4. **Start every day by updating:**
   ```bash
   git checkout main
   git pull
   git checkout your-name
   git merge main
   ```
5. **Commit small and often**, with a clear message that says what changed:
   `feat(hero): add register button` · `fix(countdown): stop negative numbers` · `style(footer): stack on phones`
6. **Before opening a Pull Request:** `npm run lint` and `npm run build` must both pass, and you checked your page on a phone-size screen (browser DevTools → toggle device).
7. **Pull Request into `main`**, fill in the checklist, and get **1 approval** from your reviewer in the table above. The reviewer merges, not the author.
8. **Never commit `.env.local`** or any key. If you did by mistake, tell Fadi right away (the key must be changed).
9. Merge conflict and you're unsure? **Stop and ask** Manar (frontend) or Fadi (backend). Don't delete other people's code to make it go away.

### Your first day, step by step (example for Rayan: use YOUR name)

```bash
git clone https://github.com/NCSclub/ignite.git
cd ignite
npm install
git checkout rayan                    # YOUR branch = your name
npm run dev                           # open http://localhost:3000
# ... edit components/Hero.tsx, save, check the page ...
git add components/Hero.tsx
git commit -m "feat(hero): add title and register button"
git push
```

You can open one Pull Request per finished task (e.g. "Hero done"), then keep working on the same branch.
Then open GitHub → **Compare & pull request**.

---

## 5. Tips for beginners

- Your stub already shows on the page as a dashed box. Change something tiny, save, and watch it update: that's your feedback loop.
- Errors show up in the browser (red overlay) and in the terminal running `npm run dev`. Read the **first** line; it usually says the file and line number.
- Tailwind cheat sheet: https://tailwindcss.com/docs · Next.js docs: https://nextjs.org/docs
