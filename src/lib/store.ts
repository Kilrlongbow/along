"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { typeById } from "@/data/catalog";
import {
  LIKES_ME,
  ME,
  SEED_GROUPS,
  SEED_USERS,
  makeSeedActivities,
  makeSeedCheckIns,
  makeSeedMatches,
  makeSeedSessions,
} from "@/data/seed";
import { compatibility, suggestPlan } from "./matching";
import type {
  Activity,
  GoalCheckIn,
  Group,
  MatchConn,
  Message,
  Profile,
  Report,
  SessionLog,
  Swipe,
  User,
} from "./types";

export const DEFAULT_PROFILE: Profile = {
  name: "",
  age: null,
  bio: "",
  lookingFor: [],
  groupPref: ["one-to-one", "small-group"],
  matchPrefs: {},
  city: "Eindhoven",
  neighbourhood: "",
  interests: [],
  reasons: [],
  formats: [],
  availability: [],
  level: "all",
  acceptedSafety: false,
  shareApproxLocation: true,
  onboarded: false,
};

export interface AlongState {
  profile: Profile;
  users: User[];
  activities: Activity[];
  checkIns: GoalCheckIn[];
  sessions: SessionLog[];
  groups: Group[];
  /** Recurring partners / friends. */
  friendIds: string[];
  blockedIds: string[];
  hiddenActivityIds: string[];
  reports: Report[];
  /** Set once the user has seen the in-person safety briefing before a first join. */
  seenInPersonBriefing: boolean;
  swipes: Swipe[];
  matches: MatchConn[];
  messages: Message[];
  /** matchId → ISO time I last opened the chat, for unread badges. */
  lastReadAt: Record<string, string>;

  updateProfile: (patch: Partial<Profile>) => void;
  createActivity: (a: Omit<Activity, "id" | "hostId" | "participantIds" | "createdAt">) => string;
  join: (activityId: string) => void;
  leave: (activityId: string) => void;
  logCheckIn: (activityId: string, amount: number, note?: string) => void;
  completeSession: (s: Omit<SessionLog, "id" | "completedAt">) => void;
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  toggleFriend: (userId: string) => void;
  block: (userId: string) => void;
  unblock: (userId: string) => void;
  report: (targetType: Report["targetType"], targetId: string, reason: string) => void;
  markInPersonBriefingSeen: () => void;
  /** Records a swipe. Returns the new match when a right swipe on a person is mutual. */
  swipe: (targetType: Swipe["targetType"], targetId: string, dir: Swipe["dir"], typeId?: string) => MatchConn | null;
  undoSwipe: () => Swipe | null;
  /** Brings back everything I passed on, so an empty deck isn't a dead end. */
  resetPasses: (targetType: Swipe["targetType"]) => void;
  unmatch: (matchId: string) => void;
  sendMessage: (matchId: string, text: string) => void;
  sendInvite: (matchId: string, activityId: string) => void;
  markRead: (matchId: string) => void;
  resetDemo: () => void;
}

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Scripted replies so the prototype chat feels alive. A real backend replaces this. */
const REPLIES: Record<string, string[]> = {
  running: ["Yes! I'm slow though, is that okay?", "Saturday works for me. Park entrance?"],
  walking: ["Love that. I usually go around 10.", "Perfect, I'll bring coffee for after."],
  gym: ["Sounds good! I can show you the machines.", "Evenings are best for me."],
  study: ["Great, I need the accountability honestly.", "50/10 blocks? I'll set the timer."],
  default: ["Sounds great!", "I'm in. When suits you?", "Nice, let's do it."],
};

function pickReply(typeId: string, n: number) {
  const list = REPLIES[typeId] ?? REPLIES.default;
  return list[n % list.length];
}

function seedState() {
  const now = new Date();
  const { matches, messages } = makeSeedMatches(now);
  return {
    profile: DEFAULT_PROFILE,
    users: SEED_USERS,
    activities: makeSeedActivities(now),
    checkIns: makeSeedCheckIns(now),
    sessions: makeSeedSessions(now),
    groups: SEED_GROUPS,
    friendIds: ["u2", "u15"],
    blockedIds: [] as string[],
    hiddenActivityIds: [] as string[],
    reports: [] as Report[],
    seenInPersonBriefing: false,
    swipes: [] as Swipe[],
    matches,
    messages,
    lastReadAt: { m1: now.toISOString() } as Record<string, string>,
  };
}

/** localStorage can throw (private mode, blocked storage); never let that break the app. */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

export const useAlong = create<AlongState>()(
  persist(
    (set, get) => ({
      ...seedState(),

      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),

      createActivity: (a) => {
        const id = uid("a");
        const activity: Activity = {
          ...a,
          id,
          hostId: ME,
          participantIds: [ME],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ activities: [activity, ...s.activities] }));
        return id;
      },

      join: (activityId) =>
        set((s) => ({
          activities: s.activities.map((a) =>
            a.id === activityId && !a.participantIds.includes(ME) && a.participantIds.length < a.maxParticipants
              ? { ...a, participantIds: [...a.participantIds, ME] }
              : a,
          ),
        })),

      leave: (activityId) =>
        set((s) => ({
          activities: s.activities.map((a) =>
            a.id === activityId && a.hostId !== ME
              ? { ...a, participantIds: a.participantIds.filter((p) => p !== ME) }
              : a,
          ),
        })),

      logCheckIn: (activityId, amount, note) =>
        set((s) => ({
          checkIns: [
            { id: uid("c"), activityId, userId: ME, amount, note, at: new Date().toISOString() },
            ...s.checkIns,
          ],
        })),

      completeSession: (log) =>
        set((s) => ({
          sessions: [{ ...log, id: uid("s"), completedAt: new Date().toISOString() }, ...s.sessions],
        })),

      joinGroup: (groupId) =>
        set((s) => ({
          groups: s.groups.map((g) =>
            g.id === groupId && !g.memberIds.includes(ME) ? { ...g, memberIds: [...g.memberIds, ME] } : g,
          ),
        })),

      leaveGroup: (groupId) =>
        set((s) => ({
          groups: s.groups.map((g) =>
            g.id === groupId ? { ...g, memberIds: g.memberIds.filter((m) => m !== ME) } : g,
          ),
        })),

      toggleFriend: (userId) =>
        set((s) => ({
          friendIds: s.friendIds.includes(userId)
            ? s.friendIds.filter((f) => f !== userId)
            : [...s.friendIds, userId],
        })),

      block: (userId) =>
        set((s) => {
          const gone = new Set(s.matches.filter((m) => m.userId === userId).map((m) => m.id));
          return {
            blockedIds: s.blockedIds.includes(userId) ? s.blockedIds : [...s.blockedIds, userId],
            friendIds: s.friendIds.filter((f) => f !== userId),
            matches: s.matches.filter((m) => !gone.has(m.id)),
            messages: s.messages.filter((m) => !gone.has(m.matchId)),
          };
        }),

      unblock: (userId) => set((s) => ({ blockedIds: s.blockedIds.filter((b) => b !== userId) })),

      report: (targetType, targetId, reason) =>
        set((s) => ({
          reports: [...s.reports, { id: uid("r"), targetType, targetId, reason, at: new Date().toISOString() }],
          hiddenActivityIds:
            targetType === "activity" ? [...s.hiddenActivityIds, targetId] : s.hiddenActivityIds,
        })),

      markInPersonBriefingSeen: () => set({ seenInPersonBriefing: true }),

      swipe: (targetType, targetId, dir, typeId) => {
        const s = get();
        const at = new Date().toISOString();
        let match: MatchConn | null = null;
        if (targetType === "user" && dir === "right") {
          const u = s.users.find((x) => x.id === targetId);
          const already = s.matches.some((m) => m.userId === targetId);
          if (u && !already) {
            const c = compatibility(s.profile, u);
            // Simulated "they liked you too": seeded likes, or a very strong fit.
            if (LIKES_ME.includes(u.id) || c.score >= 75) {
              const shared = typeId ? { typeId, lookingFor: u.lookingFor.find((l) => l.typeId === typeId) } : c.shared;
              const t = shared?.typeId ?? u.interests[0];
              match = {
                id: uid("m"),
                userId: u.id,
                typeId: t,
                reasons: c.reasons.length ? c.reasons : [`You both like ${typeById(t).label.toLowerCase()}`],
                suggestedPlan: suggestPlan(s.profile, shared),
                createdAt: at,
                status: "new",
              };
            }
          }
        }
        set((st) => ({
          swipes: [...st.swipes, { targetType, targetId, dir, typeId, at, matchId: match?.id }],
          matches: match ? [match, ...st.matches] : st.matches,
        }));
        return match;
      },

      undoSwipe: () => {
        const last = get().swipes.at(-1);
        if (!last) return null;
        set((s) => ({
          swipes: s.swipes.slice(0, -1),
          matches: last.matchId ? s.matches.filter((m) => m.id !== last.matchId) : s.matches,
          messages: last.matchId ? s.messages.filter((m) => m.matchId !== last.matchId) : s.messages,
          activities:
            last.targetType === "activity" && last.dir === "right"
              ? s.activities.map((a) =>
                  a.id === last.targetId && a.hostId !== ME
                    ? { ...a, participantIds: a.participantIds.filter((p) => p !== ME) }
                    : a,
                )
              : s.activities,
        }));
        return last;
      },

      resetPasses: (targetType) =>
        set((s) => ({ swipes: s.swipes.filter((w) => !(w.targetType === targetType && w.dir === "left")) })),

      unmatch: (matchId) =>
        set((s) => ({
          matches: s.matches.filter((m) => m.id !== matchId),
          messages: s.messages.filter((m) => m.matchId !== matchId),
        })),

      sendMessage: (matchId, text) => {
        const body = text.trim();
        if (!body) return;
        set((s) => ({
          messages: [...s.messages, { id: uid("msg"), matchId, from: ME, kind: "text", text: body, at: new Date().toISOString() }],
          matches: s.matches.map((m) => (m.id === matchId && m.status === "new" ? { ...m, status: "chatting" } : m)),
        }));
        const m = get().matches.find((x) => x.id === matchId);
        if (!m) return;
        const n = get().messages.filter((x) => x.matchId === matchId && x.from === m.userId).length;
        setTimeout(() => {
          const s = get();
          if (!s.matches.some((x) => x.id === matchId) || s.blockedIds.includes(m.userId)) return;
          set({
            messages: [
              ...s.messages,
              { id: uid("msg"), matchId, from: m.userId, kind: "text", text: pickReply(m.typeId, n), at: new Date().toISOString() },
            ],
          });
        }, 1400);
      },

      sendInvite: (matchId, activityId) => {
        const m = get().matches.find((x) => x.id === matchId);
        if (!m) return;
        set((s) => ({
          messages: [...s.messages, { id: uid("msg"), matchId, from: ME, kind: "invite", activityId, at: new Date().toISOString() }],
          matches: s.matches.map((x) => (x.id === matchId ? { ...x, status: "planned" } : x)),
        }));
        setTimeout(() => {
          const s = get();
          if (!s.matches.some((x) => x.id === matchId) || s.blockedIds.includes(m.userId)) return;
          set({
            messages: [
              ...s.messages,
              { id: uid("msg"), matchId, from: m.userId, kind: "text", text: "I'm in! See you there 🙌", at: new Date().toISOString() },
            ],
            // Demo: the match accepts and joins the activity.
            activities: s.activities.map((a) =>
              a.id === activityId && !a.participantIds.includes(m.userId) && a.participantIds.length < a.maxParticipants
                ? { ...a, participantIds: [...a.participantIds, m.userId] }
                : a,
            ),
          });
        }, 1600);
      },

      markRead: (matchId) => set((s) => ({ lastReadAt: { ...s.lastReadAt, [matchId]: new Date().toISOString() } })),

      resetDemo: () => set(seedState()),
    }),
    {
      name: "along-v2",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
    },
  ),
);
