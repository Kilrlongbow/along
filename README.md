# along.

**Find your people. Do more together.**

Along is a swipe-based activity-matching app: discover people and activities, swipe, match, and turn the match into a plan. It borrows the mechanics of dating apps, but it's about doing things together (running, studying, the gym, hobbies, body doubling), not dating. This repo is the MVP and clickable prototype.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

Open it at phone width (about 390px) for the intended experience. It also works on desktop.

## What's in the MVP

| Screen | Route | What works |
| --- | --- | --- |
| Landing | `/` | Positioning ("not dating, doing things together"), how swiping works, safety promise |
| Onboarding | `/onboarding` | Interests, **currently looking for**, reasons, formats, availability, level, location, **age (18+ gate)**, optional gender, safety agreement |
| Discover | `/app` | **Swipe deck** with a People / Activities toggle. Drag or flick, buttons, or ← / → keys. Undo, filters. Tap a "looking for" item to like someone *for that activity*. Mutual likes open a match screen with a suggested first activity |
| Matches | `/app/matches` | "Want to do something with you" (shown openly, never paywalled), regular partners, matches grouped by activity |
| Messages | `/app/messages`, `/app/messages/[id]` | Chats per match, activity-specific starter prompts, send a plan (existing or newly created activity), scripted replies, unmatch, report, block |
| Activities | `/app/activities` | Coming up, groups, more to join, links to shared goals and progress, create |
| Profile | `/app/profile` | Intro, "currently looking for" editor, group preference, **match preferences** (gender, age, same city; all optional), privacy, blocked list, theme, demo reset |
| Existing | `/app/activity/[id]`, `/app/session/[id]`, `/app/goals`, `/app/progress`, `/app/people/[id]`, `/app/create` | Activity details and joining, live body-doubling sessions, shared goals, progress, person profiles, creating activities (`?type=…&invite=<matchId>` sends the new activity as a plan) |

### How matching works
`src/lib/matching.ts` → `compatibility()` scores people 0–100 using the concept's starting weights: shared interests 30, availability 30, goals and level 25, distance and format 15. Pairs without a shared activity are scaled down, since being free at the same time means little without something to do together. `bestSharedActivity()` picks the overlap that drives the card, the match and `suggestPlan()`. Mutual likes are simulated in the prototype: demo users in `LIKES_ME` (`src/data/seed.ts`) or a very strong fit (75+) match back.

### Safety built in from v1
- In-person activities must use a public place. The create form rejects private places ("my house") and street addresses.
- Only city or neighbourhood is ever shown. The app never collects an address or live location.
- Camera is always optional, and mic and camera start off.
- Block and report on every person, chat and activity. Blocking hides that person everywhere and removes your match and messages.
- Adults only (18+). Match preferences are optional; by default everyone can match.
- A "keep it about the activity" community rule, plus a public-place tip on every match and new chat.

## How it's built
- Next.js 16 (App Router), React 19, Tailwind CSS v4, lucide icons, Zustand.
- **No backend yet.** All data lives in the browser (`localStorage`, key `along-v2`), seeded with demo people, activities, groups and check-ins. Use **Profile → Reset demo data** to start fresh.
- `src/lib/types.ts`: the domain model (Activity, User, SessionLog, GoalCheckIn, Group, …)
- `src/data/catalog.ts`: categories, activity types, reasons, formats, public-place validation
- `src/data/seed.ts`: demo data, with dates relative to today
- `src/lib/store.ts`: state and actions (create, join, leave, check in, complete session, block, report)
- `src/lib/repo.ts`: read helpers the screens use. Swap these for API calls when a backend arrives.
- `src/lib/matching.ts`: scores activities and partners on interests, format, city (in person only), availability, level and reasons, and returns readable reasons

## Next steps (not in v1)
1. Real accounts and database (auth provider + Postgres), replacing `store.ts` and `repo.ts`; real mutual likes and realtime chat
2. Freemium limits (daily swipes; `Profile` has no counter yet), never on safety or messaging
3. Real-time presence and audio for virtual sessions (WebSockets or WebRTC)
4. Notifications and reminders for upcoming sessions
5. ID verification, moderation queue for reports
6. Native mobile wrapper; organiser tools and premium matching (monetisation)
7. User research: validate the combined "move + focus + do life" proposition with a small pilot community before opening in-person sport widely
