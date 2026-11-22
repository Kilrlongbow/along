"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  ME,
  SEED_GROUPS,
  SEED_USERS,
  makeSeedActivities,
  makeSeedCheckIns,
  makeSeedSessions,
} from "@/data/seed";
import type {
  Activity,
  GoalCheckIn,
  Group,
  Profile,
  Report,
  SessionLog,
  User,
} from "./types";

export const DEFAULT_PROFILE: Profile = {
  name: "",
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
  resetDemo: () => void;
}

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function seedState() {
  const now = new Date();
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
    (set) => ({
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
        set((s) => ({
          blockedIds: s.blockedIds.includes(userId) ? s.blockedIds : [...s.blockedIds, userId],
          friendIds: s.friendIds.filter((f) => f !== userId),
        })),

      unblock: (userId) => set((s) => ({ blockedIds: s.blockedIds.filter((b) => b !== userId) })),

      report: (targetType, targetId, reason) =>
        set((s) => ({
          reports: [...s.reports, { id: uid("r"), targetType, targetId, reason, at: new Date().toISOString() }],
          hiddenActivityIds:
            targetType === "activity" ? [...s.hiddenActivityIds, targetId] : s.hiddenActivityIds,
        })),

      markInPersonBriefingSeen: () => set({ seenInPersonBriefing: true }),

      resetDemo: () => set(seedState()),
    }),
    {
      name: "along-v1",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
    },
  ),
);
