"use client";

import Link from "next/link";
import { CalendarDays, ChevronRight, Plus, Target, TrendingUp } from "lucide-react";
import { typeById } from "@/data/catalog";
import { ActivityCard, TypeIcon } from "@/components/activity";
import { AvatarStack, Button, ButtonLink, Empty, PageHeader, SectionTitle } from "@/components/ui";
import { rank, scoreActivity } from "@/lib/matching";
import { ME, isJoined, myGoals, myUpcoming, userById, visibleActivities } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { User } from "@/lib/types";

export default function ActivitiesPage() {
  const state = useAlong();
  const { profile, groups, joinGroup, leaveGroup } = state;

  const upcoming = myUpcoming(state);
  const goals = myGoals(state);
  const more = rank(visibleActivities(state).filter((a) => !isJoined(a)).map((a) => scoreActivity(profile, a)))
    .filter((m) => m.score > 0)
    .slice(0, 5);

  const visibleGroups = groups
    .map((g) => ({
      ...g,
      members: g.memberIds.map((id) => userById(state, id)).filter((u): u is User => !!u && !state.blockedIds.includes(u.id)),
      mine: g.memberIds.includes(ME),
    }))
    .sort((a, b) => Number(b.mine) - Number(a.mine) || Number(profile.interests.includes(b.typeId)) - Number(profile.interests.includes(a.typeId)));

  return (
    <div>
      <PageHeader
        title="Activities"
        subtitle="What you're doing, and who with."
        right={<ButtonLink href="/app/create" size="sm" variant="accent"><Plus className="size-4" aria-hidden /> Create</ButtonLink>}
      />

      <div className="grid grid-cols-2 gap-3">
        <Shortcut href="/app/goals" icon={Target} label="Shared goals" sub={`${goals.length} active`} />
        <Shortcut href="/app/progress" icon={TrendingUp} label="Progress" sub={`${state.sessions.length} sessions`} />
      </div>

      <section className="mt-8">
        <SectionTitle>Coming up</SectionTitle>
        {upcoming.length === 0 ? (
          <Empty icon={<CalendarDays className="size-5" />} title="Nothing planned yet">
            Swipe right on activities in Discover, or send a plan to a match.
          </Empty>
        ) : (
          <div className="space-y-3">{upcoming.map((a) => <ActivityCard key={a.id} activity={a} compact />)}</div>
        )}
      </section>

      <section className="mt-8">
        <SectionTitle>Groups</SectionTitle>
        <p className="-mt-1 mb-3 text-sm text-muted">Small groups take the pressure off meeting one new person.</p>
        <div className="space-y-3">
          {visibleGroups.map((g) => (
            <div key={g.id} className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-4">
              <TypeIcon typeId={g.typeId} size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-snug">{g.name}</p>
                <p className="truncate text-sm text-muted">{g.description}</p>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                  <AvatarStack users={g.members} size={20} max={4} /> {g.city ?? "Online"} · {typeById(g.typeId).label}
                </div>
              </div>
              <Button size="sm" variant={g.mine ? "secondary" : "primary"} onClick={() => (g.mine ? leaveGroup(g.id) : joinGroup(g.id))}>
                {g.mine ? "Joined" : "Join"}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {more.length > 0 && (
        <section className="mt-8">
          <SectionTitle action={<Link href="/app" className="text-sm font-semibold text-brand">Swipe through all</Link>}>More to join</SectionTitle>
          <div className="space-y-3">{more.map((m) => <ActivityCard key={m.item.id} activity={m.item} reasons={m.reasons} />)}</div>
        </section>
      )}
    </div>
  );
}

function Shortcut({ href, icon: Icon, label, sub }: { href: string; icon: typeof Target; label: string; sub: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-4">
      <Icon className="size-5 text-brand" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
      <ChevronRight className="size-4 text-muted" aria-hidden />
    </Link>
  );
}
