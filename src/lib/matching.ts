import { REASONS, typeById } from "@/data/catalog";
import type { Activity, Format, Level, LookingFor, MatchPrefs, Profile, TimeSlot, User } from "./types";

export interface Match<T> {
  item: T;
  score: number;
  reasons: string[];
}

function slotOf(date: Date): TimeSlot {
  const h = date.getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

const sameCity = (a?: string, b?: string) =>
  Boolean(a && b && a.toLowerCase() === b.toLowerCase());

/** Scores how well an activity fits the user's profile. Returns human-readable reasons. */
export function scoreActivity(p: Profile, a: Activity): Match<Activity> {
  let score = 0;
  const reasons: string[] = [];
  const type = typeById(a.typeId);

  if (p.interests.includes(a.typeId)) {
    score += 40;
    reasons.push(`You like ${type.label.toLowerCase()}`);
  } else if (p.interests.some((i) => typeById(i).category === type.category)) {
    score += 15;
  }

  if (p.formats.includes(a.format)) {
    score += 15;
    reasons.push(a.format === "in-person" ? "In person, as you prefer" : a.format === "virtual" ? "Virtual, as you prefer" : "Shared goal, as you prefer");
  }

  if (a.format === "in-person") {
    if (sameCity(p.city, a.city)) {
      score += 20;
      reasons.push(`Near you in ${a.city}`);
    } else {
      score -= 40; // in-person in another city is rarely useful
    }
  }

  if (a.format !== "async" && p.availability.length) {
    if (p.availability.includes(slotOf(new Date(a.startsAt)))) {
      score += 10;
      reasons.push("Fits your schedule");
    }
  }

  if (a.level === "all" || a.level === p.level) {
    score += 8;
    if (a.level === "beginner" && p.level === "beginner") reasons.push("Beginner-friendly");
  } else if (a.level === "experienced" && p.level === "beginner") {
    score -= 15;
  }

  if (a.participantIds.length >= a.maxParticipants) score -= 50;

  return { item: a, score, reasons: reasons.slice(0, 3) };
}

/** Scores a potential partner. */
export function scorePartner(p: Profile, u: User): Match<User> {
  let score = 0;
  const reasons: string[] = [];

  const shared = u.interests.filter((i) => p.interests.includes(i));
  if (shared.length) {
    score += 20 * shared.length;
    reasons.push(`Both into ${shared.slice(0, 2).map((i) => typeById(i).label.toLowerCase()).join(" & ")}`);
  }

  const sharedReasons = u.reasons.filter((r) => p.reasons.includes(r));
  if (sharedReasons.length) {
    score += 8 * sharedReasons.length;
    const label = REASONS.find((r) => r.id === sharedReasons[0])?.label.toLowerCase();
    reasons.push(`Also here for ${label}`);
  }

  const slots = u.availability.filter((t) => p.availability.includes(t));
  if (slots.length) {
    score += 10;
    reasons.push(`Free ${slots[0]}s too`);
  }

  if (u.formats.some((f) => p.formats.includes(f))) score += 8;

  if (sameCity(p.city, u.city)) {
    score += 12;
    if (p.formats.includes("in-person") && u.formats.includes("in-person")) reasons.push(`Also in ${u.city}`);
  }

  if (u.verified) score += 3;

  return { item: u, score, reasons: reasons.slice(0, 3) };
}

export function rank<T>(items: Match<T>[]): Match<T>[] {
  return [...items].sort((a, b) => b.score - a.score);
}

// ---------------------------------------------------------------------------
// Swipe matching. Starting weights from the concept, not validated yet:
// shared interests 30, availability 30, goals & level 25, distance & format 15.
// ---------------------------------------------------------------------------

export const WEIGHTS = { interests: 30, availability: 30, goals: 25, place: 15 } as const;

export interface Compatibility {
  score: number; // 0–100
  reasons: string[];
  /** The activity this pair has most in common, used for the card headline and the match. */
  shared: SharedActivity | null;
}

export interface SharedActivity {
  typeId: string;
  /** Their "looking for" item, if the overlap is on one. */
  lookingFor?: LookingFor;
}

function levelsFit(a: Level, b: Level) {
  return a === b || a === "all" || b === "all";
}

const SLOT_TIME: Record<TimeSlot, [number, number]> = { morning: [9, 0], afternoon: [14, 0], evening: [19, 0] };

/** The activity two people overlap on most: their "looking for" first, then shared interests. */
export function bestSharedActivity(p: Profile, u: User): SharedActivity | null {
  const mine = new Set([...p.interests, ...p.lookingFor.map((l) => l.typeId)]);
  const ranked = u.lookingFor
    .filter((l) => mine.has(l.typeId))
    .map((l) => ({
      l,
      s:
        (p.lookingFor.some((m) => m.typeId === l.typeId) ? 3 : 0) +
        (l.slot && p.availability.includes(l.slot) ? 2 : 0) +
        (p.formats.includes(l.format) ? 1 : 0) +
        (levelsFit(l.level, p.level) ? 1 : 0),
    }))
    .sort((a, b) => b.s - a.s);
  if (ranked[0]) return { typeId: ranked[0].l.typeId, lookingFor: ranked[0].l };
  const shared = u.interests.find((i) => mine.has(i));
  return shared ? { typeId: shared } : null;
}

export function compatibility(p: Profile, u: User): Compatibility {
  const reasons: string[] = [];
  const shared = bestSharedActivity(p, u);

  // Shared interests (30)
  const mine = new Set([...p.interests, ...p.lookingFor.map((l) => l.typeId)]);
  const common = u.interests.filter((i) => mine.has(i));
  const lfOverlap = u.lookingFor.some((l) => mine.has(l.typeId));
  let interests = Math.min(1, common.length / 2) * 0.8 + (lfOverlap ? 0.2 : 0);
  interests = Math.min(1, interests);
  if (common.length) reasons.push(`Both into ${common.slice(0, 2).map((i) => typeById(i).label.toLowerCase()).join(" & ")}`);

  // Availability (30)
  const slots = u.availability.filter((t) => p.availability.includes(t));
  let availability = p.availability.length ? slots.length / Math.min(p.availability.length, u.availability.length || 1) : 0.5;
  availability = Math.min(1, availability);
  if (shared?.lookingFor?.slot && p.availability.includes(shared.lookingFor.slot)) availability = Math.max(availability, 0.9);
  if (slots.length) reasons.push(`Free ${slots[0]}s too`);

  // Goals & experience (25)
  const sharedReasons = u.reasons.filter((r) => p.reasons.includes(r));
  const goalLevel = shared?.lookingFor?.level ?? u.level;
  const goals =
    0.5 * Math.min(1, sharedReasons.length / 2) +
    0.5 * (levelsFit(goalLevel, p.level) ? 1 : goalLevel === "experienced" && p.level === "beginner" ? 0 : 0.5);
  if (sharedReasons.length) {
    const label = REASONS.find((r) => r.id === sharedReasons[0])?.label.toLowerCase();
    reasons.push(`Also here for ${label}`);
  }
  if (goalLevel === "beginner" && p.level === "beginner") reasons.push("Beginner-friendly");

  // Distance & format (15)
  const formats = u.formats.filter((f) => p.formats.includes(f));
  const inPerson = formats.includes("in-person");
  let place = 0;
  if (inPerson && sameCity(p.city, u.city)) {
    place = 1;
    reasons.push(`Also in ${u.city}`);
  } else if (formats.some((f) => f !== "in-person")) place = 0.8;
  else if (inPerson) place = 0.2;

  let score = Math.round(
    interests * WEIGHTS.interests + availability * WEIGHTS.availability + goals * WEIGHTS.goals + place * WEIGHTS.place,
  );
  // Matching is about doing something together: being free at the same time means little
  // without a shared activity, so pairs with nothing in common rank well below those who do.
  if (!shared) score = Math.round(score * 0.4);
  return { score: Math.max(0, Math.min(100, score)), reasons: reasons.slice(0, 3), shared };
}

/** Optional match preferences. Empty preferences mean everyone. */
export function passesPrefs(prefs: MatchPrefs, p: Profile, u: User): boolean {
  if (prefs.genders?.length && (!u.gender || !prefs.genders.includes(u.gender))) return false;
  if (prefs.ageMin && u.age < prefs.ageMin) return false;
  if (prefs.ageMax && u.age > prefs.ageMax) return false;
  if (prefs.sameCityOnly && !sameCity(p.city, u.city)) return false;
  return true;
}

/** "Saturday 09:00 · Run 5 km on Saturday mornings": a concrete first plan for a match. */
export function suggestPlan(p: Profile, shared: SharedActivity | null, now = new Date()): string {
  const typeId = shared?.typeId ?? p.interests[0] ?? "walking";
  const t = typeById(typeId);
  const slot: TimeSlot = shared?.lookingFor?.slot ?? p.availability[0] ?? "morning";
  const d = new Date(now);
  d.setDate(d.getDate() + 1);
  // Weekend for in-person meetups, so a first meeting is low-pressure.
  const fmt: Format | undefined = shared?.lookingFor?.format;
  if (fmt === "in-person") while (d.getDay() !== 6 && d.getDay() !== 0) d.setDate(d.getDate() + 1);
  const [h, m] = SLOT_TIME[slot];
  d.setHours(h, m, 0, 0);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day = d.toDateString() === tomorrow.toDateString() ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "long" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${day} ${time} · ${t.goalSuggestions[0]}`;
}
