"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { typeById } from "@/data/catalog";
import { TypeIcon } from "@/components/activity";
import { Avatar, AvatarStack, Button, Empty, PageHeader, SectionTitle, Verified } from "@/components/ui";
import { rank, scorePartner } from "@/lib/matching";
import { ME, userById, visibleUsers } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { User } from "@/lib/types";

export default function PeoplePage() {
  const state = useAlong();
  const { profile, friendIds, groups, joinGroup, leaveGroup } = state;
  const users = visibleUsers(state);
  const friends = users.filter((u) => friendIds.includes(u.id));
  const matches = rank(users.filter((u) => !friendIds.includes(u.id)).map((u) => scorePartner(profile, u))).slice(0, 8);
  const visibleGroups = groups.map((g) => ({ ...g, members: g.memberIds.map((id) => userById(state, id)).filter((u): u is User => !!u && !state.blockedIds.includes(u.id)) }));
  const myGroups = visibleGroups.filter((g) => g.memberIds.includes(ME));
  const otherGroups = rank(
    visibleGroups.filter((g) => !g.memberIds.includes(ME)).map((g) => ({ item: g, score: profile.interests.includes(g.typeId) ? 1 : 0, reasons: [] })),
  ).map((m) => m.item);

  return (
    <div>
      <PageHeader title="People" subtitle="Your partners, circles and people who share your interests." />

      <section>
        <SectionTitle>Your partners</SectionTitle>
        {friends.length === 0 ? (
          <Empty icon={<Users className="size-5" />} title="No partners yet">After a session, add the people you enjoyed doing it with.</Empty>
        ) : (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {friends.map((u) => (
              <Link key={u.id} href={`/app/people/${u.id}`} className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center">
                <Avatar user={u} size={56} />
                <span className="w-full truncate text-sm font-semibold">{u.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <SectionTitle>Groups</SectionTitle>
        <div className="space-y-3">
          {[...myGroups, ...otherGroups].map((g) => {
            const mine = g.memberIds.includes(ME);
            return (
              <div key={g.id} className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-4">
                <TypeIcon typeId={g.typeId} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug">{g.name}</p>
                  <p className="truncate text-sm text-muted">{g.description}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                    <AvatarStack users={g.members} size={20} max={4} /> {g.city ?? "Online"} · {typeById(g.typeId).label}
                  </div>
                </div>
                <Button size="sm" variant={mine ? "secondary" : "primary"} onClick={() => (mine ? leaveGroup(g.id) : joinGroup(g.id))}>
                  {mine ? "Joined" : "Join"}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle>Compatible partners</SectionTitle>
        <ul className="space-y-3">
          {matches.map(({ item: u, reasons }) => (
            <li key={u.id}>
              <Link href={`/app/people/${u.id}`} className="flex items-start gap-3 rounded-3xl border border-line bg-surface p-4">
                <Avatar user={u} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 font-bold">{u.name} {u.verified && <Verified />}</p>
                  <p className="text-sm text-muted">{u.neighbourhood ? `${u.neighbourhood}, ` : ""}{u.city} · {u.sessionsCompleted} sessions</p>
                  {reasons.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {reasons.map((r) => <span key={r} className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium">{r}</span>)}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
