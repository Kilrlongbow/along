"use client";

import { Flame, Heart, Timer, Users } from "lucide-react";
import { CATEGORIES, typeById, unitFor } from "@/data/catalog";
import { TypeIcon } from "@/components/activity";
import { CAT_STYLE, Card, Empty, PageHeader, SectionTitle, cn } from "@/components/ui";
import { ME, goalProgress, myGoals } from "@/lib/repo";
import { useAlong } from "@/lib/store";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function ProgressPage() {
  const state = useAlong();
  const { sessions, checkIns } = state;

  const activeDays = new Set<string>([
    ...sessions.map((s) => dayKey(new Date(s.completedAt))),
    ...checkIns.filter((c) => c.userId === ME).map((c) => dayKey(new Date(c.at))),
  ]);

  // Streak: consecutive days up to today (or yesterday, so it isn't lost before you've had a chance today).
  let streak = 0;
  const cursor = new Date();
  if (!activeDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (activeDays.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // This week, Monday first.
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { d, active: activeDays.has(dayKey(d)), isToday: dayKey(d) === dayKey(today), future: d > today };
  });
  const activeThisWeek = week.filter((w) => w.active).length;

  const totalMin = sessions.reduce((n, s) => n + s.minutes, 0);
  const partners = new Set(sessions.flatMap((s) => s.partnerIds)).size;
  const felt = sessions.filter((s) => s.feeling);
  const enjoyed = felt.length ? Math.round((felt.filter((s) => (s.feeling ?? 0) >= 4).length / felt.length) * 100) : null;

  const byCat = CATEGORIES.map((c) => ({
    c,
    n: sessions.filter((s) => typeById(s.typeId).category === c.id).length,
  }));
  const maxCat = Math.max(1, ...byCat.map((b) => b.n));
  const goals = myGoals(state);

  return (
    <div>
      <PageHeader title="Your progress" subtitle="Consistency over intensity. Every time you show up counts." />

      <Card className="overflow-hidden">
        <div className="flex items-center gap-4 bg-accent-soft p-5">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-white"><Flame className="size-7" aria-hidden /></span>
          <div>
            <p className="text-3xl font-bold tabular-nums">{streak} day{streak === 1 ? "" : "s"}</p>
            <p className="text-sm text-muted">{streak ? "Current streak. Keep it gentle." : "Start a streak today, even 5 minutes counts."}</p>
          </div>
        </div>
        <div className="p-5">
          <p className="mb-3 text-sm font-semibold">This week · {activeThisWeek} active day{activeThisWeek === 1 ? "" : "s"}</p>
          <ol className="grid grid-cols-7 gap-1.5">
            {week.map((w) => (
              <li key={w.d.toISOString()} className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full text-xs font-bold",
                    w.active ? "bg-brand text-brand-ink" : w.future ? "border border-dashed border-line text-muted" : "bg-surface-2 text-muted",
                    w.isToday && "ring-2 ring-accent ring-offset-2 ring-offset-surface",
                  )}
                  aria-label={`${w.d.toLocaleDateString("en-GB", { weekday: "long" })}: ${w.active ? "active" : "not active"}`}
                >
                  {w.active ? "✓" : w.d.getDate()}
                </span>
                <span className="text-[11px] text-muted">{w.d.toLocaleDateString("en-GB", { weekday: "narrow" })}</span>
              </li>
            ))}
          </ol>
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat icon={Timer} value={totalMin >= 60 ? `${Math.floor(totalMin / 60)}h ${totalMin % 60}m` : `${totalMin}m`} label="Time together" />
        <Stat icon={Users} value={String(partners)} label="People met" />
        <Stat icon={Heart} value={enjoyed === null ? "–" : `${enjoyed}%`} label="Felt good" />
      </div>

      <section className="mt-8">
        <SectionTitle>Sessions by area</SectionTitle>
        <Card className="space-y-3 p-4">
          {byCat.map(({ c, n }) => (
            <div key={c.id} className="flex items-center gap-3 text-sm">
              <span className="w-16 font-medium">{c.short}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
                <span className={cn("block h-full rounded-full", CAT_STYLE[c.id].solid)} style={{ width: `${(n / maxCat) * 100}%` }} />
              </span>
              <span className="w-6 text-right tabular-nums text-muted">{n}</span>
            </div>
          ))}
        </Card>
      </section>

      {goals.length > 0 && (
        <section className="mt-8">
          <SectionTitle>Goals</SectionTitle>
          <div className="space-y-3">
            {goals.map((a) => {
              const { mine } = goalProgress(state, a.id);
              const t = a.target ?? 1;
              return (
                <Card key={a.id} className="flex items-center gap-3 p-4">
                  <Ring pct={Math.min(1, mine / t)} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{a.title}</p>
                    <p className="text-sm text-muted">{mine} / {t} {unitFor(a, t)}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-8">
        <SectionTitle>Recent sessions</SectionTitle>
        {sessions.length === 0 ? (
          <Empty icon={<Timer className="size-5" />} title="No sessions yet">Your first one is just a tap away.</Empty>
        ) : (
          <ul className="space-y-2">
            {sessions.slice(0, 8).map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                <TypeIcon typeId={s.typeId} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{s.intention}</p>
                  <p className="text-xs text-muted">
                    {new Date(s.completedAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {s.minutes} min
                    {s.partnerIds.length > 0 && ` · with ${s.partnerIds.length}`}
                  </p>
                </div>
                {s.feeling && <span aria-label={`Feeling ${s.feeling} of 5`}>{["😩", "😕", "🙂", "😊", "🤩"][s.feeling - 1]}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Timer; value: string; label: string }) {
  return (
    <Card className="p-3.5">
      <Icon className="size-4 text-muted" aria-hidden />
      <p className="mt-2 text-xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </Card>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 44 44" className="size-11 shrink-0 -rotate-90" aria-label={`${Math.round(pct * 100)}% complete`}>
      <circle cx="22" cy="22" r={r} strokeWidth="5" fill="none" className="stroke-surface-2" />
      <circle cx="22" cy="22" r={r} strokeWidth="5" fill="none" strokeLinecap="round" className="stroke-brand" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
    </svg>
  );
}
