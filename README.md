# along.

**Find someone to do it with. Whatever it is.**

Along is a body-doubling and shared-activity app for everyone: people who want company, motivation, structure or accountability while they run, study, clean, cook, or try a new hobby. This repo is the first MVP and clickable prototype.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

Open it at phone width (about 390px) for the intended experience. It also works on desktop.

## What's in the MVP

| Screen | Route | What works |
| --- | --- | --- |
| Landing | `/` | Positioning, the four pillars, three formats, how it works, safety promise |
| Onboarding | `/onboarding` | Interests, reasons for joining, formats, availability, level, coarse location, safety agreement |
| Discover | `/app` | "Start now", upcoming sessions, recommendations ranked by matching (with reasons), search, category and format filters, compatible people |
| Create | `/app/create` | Universal activity model: activity → format → goal and level → when or target → place or how, who can join, size → review → publish |
| Activity | `/app/activity/[id]` | Join or leave, safety briefing before the first in-person join, exact place shown only after joining, report |
| Live session | `/app/session/[id]` (`quick` for an instant one) | Intention, shared timer (with a 1-minute demo option), simulated partner presence and status, check-ins and cheers, mic and camera off by default, reflection, "add partner" |
| Shared goals | `/app/goals` | Async challenges, check-ins, group leaderboard and feed |
| People | `/app/people`, `/app/people/[id]` | Partners, groups (join or leave), compatible partners, profile, report, block |
| Progress | `/app/progress` | Streak, weekly consistency, time together, people met, "felt good", sessions by area, goals |
| Profile and safety | `/app/profile`, `/app/safety` | Preferences, neighbourhood visibility, blocked list, theme (system, light or dark), demo reset |

### Safety built in from v1
- In-person activities must use a public place. The create form rejects private places ("my house") and street addresses.
- Only city or neighbourhood is ever shown. The app never collects an address or live location.
- Camera is always optional, and mic and camera start off.
- Block and report on every person and activity. Blocking hides that person everywhere.

## How it's built
- Next.js 16 (App Router), React 19, Tailwind CSS v4, lucide icons, Zustand.
- **No backend yet.** All data lives in the browser (`localStorage`, key `along-v1`), seeded with demo people, activities, groups and check-ins. Use **Profile → Reset demo data** to start fresh.
- `src/lib/types.ts`: the domain model (Activity, User, SessionLog, GoalCheckIn, Group, …)
- `src/data/catalog.ts`: categories, activity types, reasons, formats, public-place validation
- `src/data/seed.ts`: demo data, with dates relative to today
- `src/lib/store.ts`: state and actions (create, join, leave, check in, complete session, block, report)
- `src/lib/repo.ts`: read helpers the screens use. Swap these for API calls when a backend arrives.
- `src/lib/matching.ts`: scores activities and partners on interests, format, city (in person only), availability, level and reasons, and returns readable reasons

## Next steps (not in v1)
1. Real accounts and database (auth provider + Postgres), replacing `store.ts` and `repo.ts`
2. Real-time presence and audio for virtual sessions (WebSockets or WebRTC)
3. Notifications and reminders for upcoming sessions
4. ID verification, moderation queue for reports
5. Native mobile wrapper; organiser tools and premium matching (monetisation)
6. User research: validate the combined "move + focus + do life" proposition with a small pilot community before opening in-person sport widely
