"use client";

import Link from "next/link";
import { useState } from "react";
import { Handshake, X } from "lucide-react";
import { typeById } from "@/data/catalog";
import { LIKES_ME } from "@/data/seed";
import { MatchScreen } from "@/components/swipe/MatchSheet";
import { Avatar, ButtonLink, Empty, PageHeader, SectionTitle, Verified } from "@/components/ui";
import { compatibility } from "@/lib/matching";
import { meAsUser, unreadCount, visibleMatches, visibleUsers } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { MatchConn } from "@/lib/types";

export default function MatchesPage() {
  const state = useAlong();
  const { swipe, profile, friendIds } = state;
  const [match, setMatch] = useState<MatchConn | null>(null);

  const matches = visibleMatches(state);
  const swiped = new Set(state.swipes.filter((w) => w.targetType === "user").map((w) => w.targetId));
  const matched = new Set(matches.map((m) => m.userId));
  // Shown openly, never blurred behind a paywall: knowing who wants to meet you is part of feeling safe.
  const likedMe = visibleUsers(state).filter((u) => LIKES_ME.includes(u.id) && !swiped.has(u.id) && !matched.has(u.id));
  const partners = visibleUsers(state).filter((u) => friendIds.includes(u.id));

  const byType = new Map<string, typeof matches>();
  for (const m of matches) byType.set(m.typeId, [...(byType.get(m.typeId) ?? []), m]);

  const matchedUser = match ? state.users.find((u) => u.id === match.userId) : undefined;

  return (
    <div>
      <PageHeader title="Matches" subtitle="Your activity connections and the people who want to do things with you." />

      {likedMe.length > 0 && (
        <section className="mb-8">
          <SectionTitle>Want to do something with you · {likedMe.length}</SectionTitle>
          <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {likedMe.map((u) => {
              const fit = compatibility(profile, u);
              const t = fit.shared ? typeById(fit.shared.typeId) : null;
              return (
                <li key={u.id} className="w-40 shrink-0 rounded-3xl border border-line bg-surface p-3">
                  <Link href={`/app/people/${u.id}`} className="block">
                    <Avatar user={u} size={48} />
                    <p className="mt-2 flex items-center gap-1 font-bold">{u.name}, {u.age} {u.verified && <Verified />}</p>
                    <p className="truncate text-xs text-muted">{t ? `${t.emoji} ${t.label}` : u.city}</p>
                  </Link>
                  <div className="mt-3 flex gap-1.5">
                    <button
                      aria-label={`Pass on ${u.name}`}
                      onClick={() => swipe("user", u.id, "left")}
                      className="flex size-11 items-center justify-center rounded-full border border-line text-muted hover:bg-surface-2 active:scale-90"
                    >
                      <X className="size-4" />
                    </button>
                    <button
                      onClick={() => { const m = swipe("user", u.id, "right"); if (m) setMatch(m); }}
                      className="flex h-11 flex-1 items-center justify-center gap-1 rounded-full bg-accent text-sm font-semibold text-white active:scale-95"
                    >
                      <Handshake className="size-4" aria-hidden /> Connect
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {partners.length > 0 && (
        <section className="mb-8">
          <SectionTitle>Regular partners</SectionTitle>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {partners.map((u) => (
              <Link key={u.id} href={`/app/people/${u.id}`} className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center">
                <Avatar user={u} size={56} />
                <span className="w-full truncate text-sm font-semibold">{u.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {matches.length === 0 ? (
        <Empty icon={<Handshake className="size-5" />} title="No matches yet">
          Swipe right on people in Discover. When they say yes too, you&apos;ll match here.
          <div className="mt-4"><ButtonLink href="/app" size="sm">Start discovering</ButtonLink></div>
        </Empty>
      ) : (
        [...byType.entries()].map(([typeId, list]) => {
          const t = typeById(typeId);
          return (
            <section key={typeId} className="mb-8">
              <SectionTitle>{t.emoji} {t.label}</SectionTitle>
              <ul className="space-y-2">
                {list.map((m) => {
                  const unread = unreadCount(state, m.id);
                  return (
                    <li key={m.id}>
                      <Link href={`/app/messages/${m.id}`} className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-3">
                        <Avatar user={m.user} size={48} />
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1 font-bold">
                            {m.user.name} {m.user.verified && <Verified />}
                            {m.status === "new" && <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-white">New</span>}
                          </p>
                          <p className="truncate text-sm text-muted">{m.status === "planned" ? "Plan sent ✓" : m.suggestedPlan}</p>
                        </div>
                        {unread > 0 && <span className="flex size-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{unread}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}

      {match && matchedUser && <MatchScreen match={match} me={meAsUser(state)} them={matchedUser} onClose={() => setMatch(null)} />}
    </div>
  );
}
