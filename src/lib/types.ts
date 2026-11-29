export type CategoryId = "move" | "focus" | "life" | "explore";

export type Format = "virtual" | "in-person" | "async";

export type Level = "beginner" | "all" | "experienced";

export type Visibility = "open" | "friends" | "circle";

export type Reason =
  | "motivation"
  | "accountability"
  | "companionship"
  | "consistency"
  | "exploration"
  | "practical"
  | "social";

/** Rough time-of-day buckets, used for availability matching. */
export type TimeSlot = "morning" | "afternoon" | "evening";

export interface ActivityType {
  id: string;
  label: string;
  category: CategoryId;
  emoji: string;
  /** Unit used for shared-goal progress, e.g. "km" or "sessions". */
  unit: string;
  goalSuggestions: string[];
  /** Status lines shown for partners during a live session. */
  statusLines: string[];
}

export type Gender = "woman" | "man" | "non-binary";

export type GroupPref = "one-to-one" | "small-group" | "open";

/** "Currently looking for": a concrete thing someone wants to do, e.g. "Run 5 km on Saturday mornings". */
export interface LookingFor {
  id: string;
  typeId: string;
  text: string;
  level: Level;
  format: Format;
  slot?: TimeSlot;
}

export interface MatchPrefs {
  /** Empty or undefined means everyone. */
  genders?: Gender[];
  ageMin?: number;
  ageMax?: number;
  /** Only show in-person partners in my city. */
  sameCityOnly?: boolean;
}

export interface Swipe {
  targetType: "user" | "activity";
  targetId: string;
  /** The activity a person was liked for, if a specific one was chosen. */
  typeId?: string;
  dir: "left" | "right";
  at: string;
  /** Set when this swipe created a match, so undo can remove it. */
  matchId?: string;
}

/** A mutual like between me and another person, built around a shared activity. */
export interface MatchConn {
  id: string;
  userId: string;
  typeId: string;
  reasons: string[];
  suggestedPlan: string;
  createdAt: string;
  status: "new" | "chatting" | "planned";
}

export interface Message {
  id: string;
  matchId: string;
  from: string; // user id, or ME
  kind: "text" | "invite";
  text?: string;
  activityId?: string;
  at: string;
}

export interface User {
  id: string;
  name: string;
  age: number;
  gender?: Gender;
  avatarColor: string;
  city: string;
  neighbourhood?: string;
  bio: string;
  interests: string[]; // ActivityType ids
  reasons: Reason[];
  formats: Format[];
  availability: TimeSlot[];
  level: Level;
  verified: boolean;
  sessionsCompleted: number;
  lookingFor: LookingFor[];
  groupPref: GroupPref[];
}

export interface Activity {
  id: string;
  typeId: string;
  title: string;
  hostId: string;
  format: Format;
  goal: string;
  level: Level;
  /** ISO datetime of the next occurrence. For async goals this is the start date. */
  startsAt: string;
  durationMin: number;
  recurring?: "weekly" | "daily" | null;
  /** In person only: a public meeting place, never an address. */
  meetingPlace?: string;
  city?: string;
  /** Virtual only. */
  virtualMode?: "audio" | "timer";
  cameraOptional?: boolean;
  visibility: Visibility;
  maxParticipants: number;
  participantIds: string[];
  /** Async shared goal target, e.g. 4 sessions this week. */
  target?: number;
  /** Overrides the activity type's unit, e.g. "books" for a reading goal. */
  unit?: string;
  createdAt: string;
}

export interface SessionLog {
  id: string;
  activityId: string | null; // null = solo quick session
  typeId: string;
  intention: string;
  minutes: number;
  completedAt: string;
  feeling?: 1 | 2 | 3 | 4 | 5;
  reflection?: string;
  partnerIds: string[];
}

export interface GoalCheckIn {
  id: string;
  activityId: string;
  userId: string;
  amount: number;
  note?: string;
  at: string;
}

export interface Group {
  id: string;
  name: string;
  typeId: string;
  description: string;
  memberIds: string[];
  city?: string;
}

export interface Report {
  id: string;
  targetType: "user" | "activity";
  targetId: string;
  reason: string;
  at: string;
}

export interface Profile {
  name: string;
  age: number | null;
  gender?: Gender;
  bio: string;
  lookingFor: LookingFor[];
  groupPref: GroupPref[];
  matchPrefs: MatchPrefs;
  city: string;
  neighbourhood: string;
  interests: string[];
  reasons: Reason[];
  formats: Format[];
  availability: TimeSlot[];
  level: Level;
  acceptedSafety: boolean;
  shareApproxLocation: boolean;
  onboarded: boolean;
}
