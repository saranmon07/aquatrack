# AquaTrack — Personal Water Reminder Application

AquaTrack is a modern, responsive hydration tracking web application built with **React**, **Vite**, **JavaScript**, **Tailwind CSS**, **React Router**, **Lucide React**, **Recharts**, and **Supabase**.

## Features

- **Dashboard**: Welcome header, live date, circular hydration progress ring, quick intake buttons (`100 ml`, `200 ml`, `250 ml`, `500 ml`), glasses consumed, remaining goal, current streak, responsive virtual plant growth card (Stages 0–5), and recent intake history with Undo support.
- **Reminders**: Master toggle, start/end time window, reminder interval selector, saved confirmation, live schedule preview, and real **Browser Notification API** alerts (permission prompt, test notification button, and automatic in-tab scheduling).
- **Statistics**: Daily intake summary, weekly total, average daily intake, best day, Recharts weekly bar chart with goal reference line, and daily breakdown bars.
- **Achievements**: Dynamic locked/unlocked cards for *First Glass*, *Daily Goal Completed*, *3-Day Streak*, *7-Day Streak*, and *Hydration Champion*.
- **Settings**: User profile, daily hydration goal, preferred glass size, light/dark theme switcher, connection status badge, reset today's log, and logout.
- **Authentication**: `/login`, `/register`, and password reset powered by **Supabase Auth** (with graceful fallback to **Local Demo Mode** when `.env.local` is not configured).
- **Responsive Navigation**: Desktop sidebar navigation and mobile bottom navigation bar.

## Getting Started (Local Demo Mode)

```bash
npm install
npm run dev
```

Without a `.env.local` file, AquaTrack automatically runs in **Local Demo Mode** using sample data and browser `localStorage`.

## Connecting Supabase (Cloud Auth & Database)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `profiles`, `water_logs`, and `reminder_settings` tables with Row Level Security (RLS) and automatic profile creation on signup.
3. Copy `.env.example` to `.env.local` and paste your project credentials from **Project Settings → API**:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

4. Restart `npm run dev`. AquaTrack automatically switches from **Local Demo Mode** to **Supabase Connected** mode with real sign-up/sign-in, password reset emails, database sync, live 7-day history, and streak tracking.

## Production Build

```bash
npm run build
```

## Deploying to Vercel or Netlify (Mobile HTTPS + Add to Home Screen)

AquaTrack already includes:
- `vercel.json` and `public/_redirects` for React Router SPA refresh support.
- `public/manifest.webmanifest` and `public/icon.svg` for installing to your phone's home screen.

Steps:
1. Push this project to a GitHub repository (`.env.local` is safely ignored by `.gitignore`).
2. Import the repository into [vercel.com](https://vercel.com) or [netlify.com](https://netlify.com).
3. Add these environment variables in your host dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy and copy your live `https://...` URL.
5. In **Supabase → Authentication → URL Configuration**, add your deployed `https://...` URL to **Site URL** and **Redirect URLs**.
6. Open the live URL on your phone and tap **Add to Home Screen**.

## Project Structure

```
supabase/
└── schema.sql          # PostgreSQL tables, RLS policies, and signup trigger
src/
├── components/
│   ├── dashboard/      # CircularProgress, VirtualPlantCard, QuickAddButtons, IntakeHistoryCard
│   ├── layout/         # AppLayout, Sidebar, BottomNav
│   └── ui/             # BrandLogo, Card, StatCard
├── context/            # HydrationContext (Supabase + localStorage fallback + notification timer)
├── data/               # sampleData.js (defaults & sample logs for local demo mode)
├── lib/                # supabaseClient.js
├── pages/              # Login, Register, Dashboard, Reminders, Statistics, Achievements, Settings
├── services/           # hydrationService.js (Supabase CRUD & streak calculations)
├── utils/              # hydrationUtils.js, notifications.js
├── App.jsx
├── index.css
└── main.jsx
```
