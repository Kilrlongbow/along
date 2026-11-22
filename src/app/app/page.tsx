"use client";

import Link from "next/link";
import { useState } from "react";
import { Play, Search, UserRound } from "lucide-react";
import { ACTIVITY_TYPES, CATEGORIES, FORMATS } from "@/data/catalog";
import { ActivityCard } from "@/components/activity";
import { Logo } from "@/components/shell";
import { Avatar, ButtonLink, Chip, Empty, SectionTitle, Verified, cn, inputCls } from "@/components/ui";
import { rank, scoreActivity, scorePartner } from "@/lib/matching";
import { isJoined, isLiveNow, myUpcoming, visibleActivities, visibleUsers } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { CategoryId, Format } from "@/lib/types";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Discover() {
  const state = useAlong();
  const { profile } = state;
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [format, setFormat] = useState<Format | "all">("all");
  const [q, setQ] = useState("");

  const upcoming = myUpcoming(state).slice(0, 3);
  const liveNow = visibleActivities(state).filter((a) => isLiveNow(a) && a.format === "virtual");

  const query = q.trim().toLowerCase();
  const recommended = rank(
      visibleActivities(state)
        .filter((a) => !isJoined(a))
        .filter((a) => cat === "all" || ACTIVITY_TYPES.find((t) => t.id === a.typeId)?.category === cat)
        .filter((a) => format === "all" || a.format === format)
        .filter((a) => !query || `${a.title} ${a.goal} ${a.typeId} ${a.city ?? ""}`.toLowerCase().includes(query))
        .map((a) => scoreActivity(profile, a)),
  );

  const partners = rank(visibleUsers(state).map((u) => scorePartner(profile, u))).slice(0, 6);

  return (
    <div>
      <header className="mb-5 flex items-center justify-between pt-1">
        <Logo className="text-2xl" />
        <Link href="/app/profile" aria-label="Profile" className="flex size-10 items-center justify-center rounded-full bg-brand text-brand-ink">
          {profile.name ? <span className="font-bold">{profile.name[0].toUpperCase()}</span> : <UserRound className="size-5" />}
        </Link>
      </header>

      <h1 className="font-display text-[30px] font-semibold leading-tight tracking-tight">
        {greeting()}{profile.name ? `, ${profile.name}` : ""}.
        <span className="block text-muted">What are we doing today?</span>
      </h1>

      {/* Start now */}
      <Link
        href="/app/session/quick"
        className="mt-5 flex items-center gap-4 rounded-3xl bg-accent p-4 text-white transition hover:brightness-105"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-white/20"><Play className="size-6 fill-white" aria-hidden /></span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Start now</span>
          <span className="block text-sm opacity-90">
            {liveNow.length > 0 ? `${liveNow.reduce((n, a) => n + a.participantIds.length, 0)} people are in a session right now` : "Jump into a quick session with whoever's around"}
          </span>
        </span>
      </Link>

      {upcoming.length > 0 && (
        <section className="mt-8">
          <SectionTitle>Your upcoming sessions</SectionTitle>
          <div className="space-y-3">
            {upcoming.map((a) => <ActivityCard key={a.id} activity={a} compact />)}
          </div>
        </section>
      )}

      <section className="mt-8">
        <SectionTitle action={<Link href="/app/create" className="text-sm font-semibold text-brand">Create one</Link>}>
          Recommended for you
        </SectionTitle>
        <label className="relative mb-3 block">
          <span className="sr-only">Search activities</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className={cn(inputCls, "pl-11")} placeholder="Search running, study, cooking…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          <Chip active={cat === "all"} onClick={() => setCat("all")}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.short}</Chip>
          ))}
        </div>
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Chip className="py-1.5 text-xs" active={format === "all"} onClick={() => setFormat("all")}>Any format</Chip>
          {FORMATS.map((f) => (
            <Chip key={f.id} className="py-1.5 text-xs" active={format === f.id} onClick={() => setFormat(f.id)}>{f.short}</Chip>
          ))}
        </div>
        {recommended.length === 0 ? (
          <Empty icon={<Search className="size-5" />} title="Nothing here yet">
            Be the first. <Link href="/app/create" className="font-semibold text-brand">Create an activity</Link> and others can join you.
          </Empty>
        ) : (
          <div className="space-y-3">
            {recommended.slice(0, 8).map((m) => <ActivityCard key={m.item.id} activity={m.item} reasons={m.reasons} />)}
          </div>
        )}
      </section>

      <section className="mt-8">
        <SectionTitle action={<Link href="/app/people" className="text-sm font-semibold text-brand">See all</Link>}>
          People you might click with
        </SectionTitle>
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {partners.map(({ item: u, reasons }) => (
            <Link key={u.id} href={`/app/people/${u.id}`} className="w-40 shrink-0 rounded-3xl border border-line bg-surface p-4">
              <Avatar user={u} size={48} />
              <p className="mt-3 flex items-center gap-1 font-bold">{u.name} {u.verified && <Verified />}</p>
              <p className="text-xs text-muted">{u.neighbourhood ? `${u.neighbourhood}, ` : ""}{u.city}</p>
              {reasons[0] && <p className="mt-2 line-clamp-2 text-xs font-medium text-brand">{reasons[0]}</p>}
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-8">
        <ButtonLink href="/app/safety" variant="secondary" className="w-full">How we keep meetups safe</ButtonLink>
      </div>
    </div>
  );
}
