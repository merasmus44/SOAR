# Soar

Soar is a Walnut Hills High School Programming Club project. It is a mobile-friendly website for daily activities, games, and ways to connect with other people.

Soar uses Next.js for the website and server code, and Supabase for authentication and data.

## Routes

| Page | URL | What it does now |
| --- | --- | --- |
| Home | `/` | Welcome page with a sign-in or dashboard link, depending on the current session |
| Login | `/login` | Google sign-in through Supabase Auth |
| Dashboard | `/dashboard` | Links to the main sections |
| Settings | `/settings` | Empty page for future settings |
| Stats | `/stats` | Shows your saved quest completion count |
| Quests | `/quests` | Shows today's shared quest and your completion status |
| Quest details | `/quest/[slug]` | Instructions and a button to mark the daily quest complete |
| Leaderboard | `/leaderboard` | Ranks quest participants by total XP |
| Polls | `/polls` | Empty page for polls |

`[slug]` is the quest date in `YYYY-MM-DD` format. See the frontend README for the daily quest setup.

## What the code does

The website is in `frontend/`. It uses the Next.js App Router, so each folder inside `frontend/src/app/` becomes a URL. A `page.tsx` file provides what that URL displays. Shared page layout and navigation are in `frontend/src/components/`.

Google sign-in uses Supabase Auth. The Next.js server calls Gemini for daily quests and stores quests and completions in Supabase. See the [frontend setup guide](frontend/README.md) for environment variables and database setup.

## Run the website

Install Node.js 20.9 or newer, then run these commands in PowerShell:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:3000>.

## Folders

```text
frontend/   Next.js pages, styles, and server code
supabase/   Database migrations
```
