import { REASONS, typeById } from "@/data/catalog";
import type { Activity, Profile, TimeSlot, User } from "./types";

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
