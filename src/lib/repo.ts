/**
 * Read helpers over the local store. Screens use these instead of touching raw
 * state, so a real backend can replace the store later behind the same shapes.
 */
import { ME } from "@/data/seed";
import type { AlongState } from "./store";
import type { Activity, User } from "./types";

export { ME };

export function meAsUser(s: AlongState): User {
  const p = s.profile;
  return {
    id: ME,
    name: p.name || "You",
    avatarColor: "#1F6F5C",
    city: p.city,
    neighbourhood: p.neighbourhood,
    bio: "",
    interests: p.interests,
    reasons: p.reasons,
    formats: p.formats,
    availability: p.availability,
    level: p.level,
    verified: false,
    sessionsCompleted: s.sessions.length,
  };
}

export function userById(s: AlongState, id: string): User | undefined {
  if (id === ME) return meAsUser(s);
  return s.users.find((u) => u.id === id);
}

/** Everyone except me and people I've blocked. */
export function visibleUsers(s: AlongState): User[] {
  return s.users.filter((u) => !s.blockedIds.includes(u.id));
}

/** Activities not hosted by blocked users and not reported/hidden by me. */
export function visibleActivities(s: AlongState): Activity[] {
  return s.activities.filter(
    (a) => !s.blockedIds.includes(a.hostId) && !s.hiddenActivityIds.includes(a.id),
  );
}

export function isJoined(a: Activity) {
  return a.participantIds.includes(ME);
}

export function visibleParticipants(s: AlongState, a: Activity): User[] {
  return a.participantIds
    .filter((id) => !s.blockedIds.includes(id))
    .map((id) => userById(s, id))
    .filter((u): u is User => Boolean(u));
}

/** Next occurrence time for an activity, rolling recurring ones forward. */
export function nextOccurrence(a: Activity, now = new Date()): Date {
  const start = new Date(a.startsAt);
  if (!a.recurring || start >= now) return start;
  const step = a.recurring === "daily" ? 864e5 : 7 * 864e5;
  const end = start.getTime() + a.durationMin * 6e4;
  if (end >= now.getTime()) return start; // happening now
  const n = Math.ceil((now.getTime() - start.getTime()) / step);
  return new Date(start.getTime() + n * step);
}

export function isLiveNow(a: Activity, now = new Date()) {
  if (a.format === "async") return false;
  const start = nextOccurrence(a, now).getTime();
  return start <= now.getTime() && now.getTime() < start + a.durationMin * 6e4;
}

export function myUpcoming(s: AlongState, now = new Date()): Activity[] {
  return visibleActivities(s)
    .filter((a) => isJoined(a) && a.format !== "async")
    .filter((a) => {
      const t = nextOccurrence(a, now).getTime();
      return t + a.durationMin * 6e4 > now.getTime();
    })
    .sort((a, b) => nextOccurrence(a, now).getTime() - nextOccurrence(b, now).getTime());
}

export function myGoals(s: AlongState): Activity[] {
  return visibleActivities(s).filter((a) => a.format === "async" && isJoined(a));
}

export function goalProgress(s: AlongState, activityId: string) {
  const items = s.checkIns.filter(
    (c) => c.activityId === activityId && !s.blockedIds.includes(c.userId),
  );
  const mine = items.filter((c) => c.userId === ME).reduce((n, c) => n + c.amount, 0);
  const byUser = new Map<string, number>();
  for (const c of items) byUser.set(c.userId, (byUser.get(c.userId) ?? 0) + c.amount);
  return { items, mine, byUser };
}

export function formatWhen(a: Activity, now = new Date()): string {
  if (a.format === "async") return a.recurring ? `Every ${a.recurring === "daily" ? "day" : "week"}` : "Any time";
  if (isLiveNow(a, now)) return "Happening now";
  const d = nextOccurrence(a, now);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((new Date(d).setHours(0, 0, 0, 0) - today.getTime()) / 864e5);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const day =
    diffDays === 0
      ? "Today"
      : diffDays === 1
        ? "Tomorrow"
        : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${day} · ${time}`;
}
