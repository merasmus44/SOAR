# Website

This folder contains the Soar website. It uses Next.js and TypeScript.

## Run it

```powershell
npm install
npm run dev
```

Open <http://localhost:3000>.

## Pages

- `/` — home
- `/login` — Google sign-in through Supabase Auth
- `/dashboard` — section links
- `/settings` — settings page
- `/stats` — stats page
- `/quests` — quests page
- `/quest/[slug]` — quest details route
- `/leaderboard` — leaderboard page
- `/polls` — polls page

Each route has a `page.tsx` file in `src/app/`. Shared layout and navigation components are in `src/components/`.

## Edit the design

- `src/app/globals.css` contains the light and dark palettes, base styles, and animations.
- `src/styles/components.css` styles shared elements such as the header, footer, and theme switch.
- `src/styles/pages.css` styles the home, login, dashboard, and feature pages.

## Google sign-in setup

1. Copy `.env.example` to `.env.local`.
2. In Supabase, open **Project Settings → API** and copy the **Project URL** and **anon/public key** into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In Supabase, open **Authentication → Sign In / Providers → Google** and enable Google. Copy the callback URL shown on that page.
4. In Google Cloud, create a **Web application** OAuth client. Add `http://localhost:3000` as an authorized JavaScript origin and the Supabase callback URL as an authorized redirect URI. Add the Google client ID and secret to the Supabase Google provider settings.
5. In Supabase **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`.
6. Restart the website with `npm run dev`.

The login page uses Google OAuth through Supabase. The dashboard checks the Supabase session on the server and app routes are protected by Next.js middleware. Sign-out clears the Supabase session. The browser uses the public anon key. The Google client secret stays in Supabase.

## Daily quests

1. In the SOAR Supabase project's SQL Editor, run [the quest tables migration](../supabase/migrations/202612080001_daily_quests.sql) and then [the automatic generation migration](../supabase/migrations/202612080002_auto_daily_quests.sql). If you ran the first migration earlier, run only the second.
2. In VS Code, add these two values to your existing `frontend/.env.local`:

```dotenv
GEMINI_API_KEY=your_gemini_key
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Use the project's Supabase secret key or legacy `service_role` key for `SUPABASE_SECRET_KEY`. Both keys above are server credentials. Keep them in the ignored env file without a `NEXT_PUBLIC_` prefix.

3. Run `npm run dev` from `frontend`. Sign in with Google, open **Quests**, and click **Generate today’s quest** if the day doesn’t have a saved quest yet. Open the details, mark it complete, and check your XP in **Stats**.

A signed-in user can request one shared quest for each Cincinnati calendar day. The server checks the response and saves it in Supabase. A backup quest is saved if Gemini cannot return a valid one. Page visits reuse the saved quest. **Skip** returns to the dashboard. Stats shows the five most recent completions and awards 5 XP per saved completion, including completions saved before XP was added.

Quest styles are in `src/styles/pages.css`.

After completing the daily quest, members can use **Generate another quest** to reveal a shared optional bonus quest. The bonus does not award XP. Run the [bonus quest migration](../supabase/migrations/202612080004_bonus_quests.sql) to enable it.

## Leaderboard

Run the [leaderboard migration](../supabase/migrations/202612080003_quest_leaderboard.sql) after the quest migrations. Signed-in members can see the first names and total XP of members who have completed a quest.
