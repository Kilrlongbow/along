"use client";

import { CalendarClock, Check, MapPin, Users } from "lucide-react";
import { FORMATS, LEVELS, typeById } from "@/data/catalog";
import { formatWhen, userById } from "@/lib/repo";
import type { PersonCandidate } from "@/lib/repo";
import type { AlongState } from "@/lib/store";
import type { Activity } from "@/lib/types";
import { FormatBadge, LevelBadge, TypeIcon } from "../activity";
import { Avatar, CAT_STYLE, Verified, cn } from "../ui";

const GROUP_LABEL = { "one-to-one": "1-to-1", "small-group": "Small groups", open: "Open groups" } as const;

/** A person, shown through what they want to do rather than how they look. */
export function PersonCard({
  candidate,
  chosenTypeId,
  onChoose,
}: {
  candidate: PersonCandidate;
  chosenTypeId?: string;
  onChoose: (typeId: string) => void;
}) {
  const { user: u, fit } = candidate;
  const lead = typeById(chosenTypeId ?? fit.shared?.typeId ?? u.interests[0]);
  const cat = CAT_STYLE[lead.category];
  const chosen = chosenTypeId ?? fit.shared?.typeId;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[32px] border border-line bg-surface shadow-xl">
      <div className={cn("relative flex h-[38%] min-h-36 shrink-0 items-end p-5", cat.bg)}>
        <div aria-hidden className="absolute right-4 top-4 flex gap-1.5 text-2xl">
          {u.interests.slice(0, 3).map((i) => (
            <span key={i} className="flex size-11 items-center justify-center rounded-2xl bg-surface/70">{typeById(i).emoji}</span>
          ))}
        </div>
        <div className="flex items-end gap-3">
          <Avatar user={u} size={72} ring />
          <div className="pb-1">
            <h2 className="flex items-center gap-1.5 font-display text-[26px] font-semibold leading-none">
              {u.name}, {u.age} {u.verified && <Verified className="size-5" />}
            </h2>
            <p className="mt-1.5 flex items-center gap-1 text-sm text-muted">
              <MapPin className="size-3.5" aria-hidden /> {u.neighbourhood ? `${u.neighbourhood}, ` : ""}{u.city}
            </p>
          </div>
        </div>
        <span className="absolute bottom-5 right-5 rounded-full bg-surface px-2.5 py-1 text-sm font-bold text-brand shadow-sm">
          {fit.score}% fit
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-5">
        <p className="line-clamp-2 text-[15px]">{u.bio}</p>

        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">Currently looking for · tap to pick</p>
          <ul className="space-y-1.5">
            {u.lookingFor.slice(0, 2).map((l) => {
              const on = chosen === l.typeId;
              const t = typeById(l.typeId);
              return (
                <li key={l.id}>
                  <button
                    data-no-drag
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChoose(l.typeId)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition",
                      on ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-2",
                    )}
                  >
                    <span aria-hidden className="text-xl">{t.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{l.text}</span>
                      <span className="block text-xs text-muted">
                        {LEVELS.find((x) => x.id === l.level)?.label} · {FORMATS.find((f) => f.id === l.format)?.short}
                        {l.slot ? ` · ${l.slot}s` : ""}
                      </span>
                    </span>
                    {on && <Check className="size-4 shrink-0 text-accent" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {fit.reasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {fit.reasons.map((r) => (
              <span key={r} className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold">{r}</span>
            ))}
          </div>
        )}

        <p className="mt-auto flex items-center gap-1.5 text-xs text-muted">
          <Users className="size-3.5" aria-hidden /> {u.groupPref.map((g) => GROUP_LABEL[g]).join(" · ")} · {u.sessionsCompleted} sessions done
        </p>
      </div>
    </article>
  );
}

/** Something happening nearby or online that you can join with a swipe. */
export function ActivitySwipeCard({ state, activity: a, reasons }: { state: AlongState; activity: Activity; reasons: string[] }) {
  const t = typeById(a.typeId);
  const cat = CAT_STYLE[t.category];
  const host = userById(state, a.hostId);
  const spots = a.maxParticipants - a.participantIds.length;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[32px] border border-line bg-surface shadow-xl">
      <div className={cn("relative flex h-[42%] min-h-40 shrink-0 flex-col justify-end p-5", cat.bg)}>
        <span aria-hidden className="absolute right-5 top-5 text-6xl">{t.emoji}</span>
        <p className={cn("text-sm font-bold", cat.text)}>{t.label}</p>
        <h2 className="mt-1 font-display text-[26px] font-semibold leading-tight">{a.title}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <FormatBadge format={a.format} className="bg-surface" />
          <LevelBadge level={a.level} />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">
        <p className="text-[15px]">{a.goal}</p>
        <p className="flex items-center gap-2 text-sm font-medium">
          <CalendarClock className="size-4 text-muted" aria-hidden /> {formatWhen(a)} · {a.durationMin} min{a.recurring ? ` · ${a.recurring}` : ""}
        </p>
        {a.format === "in-person" && (
          <p className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="size-4 text-muted" aria-hidden /> {a.city} · exact spot after joining
          </p>
        )}
        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {reasons.map((r) => <span key={r} className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold">{r}</span>)}
          </div>
        )}
        <div className="mt-auto flex items-center gap-3 border-t border-line pt-3">
          {host ? <Avatar user={host} size={32} /> : <TypeIcon typeId={a.typeId} size={32} />}
          <p className="min-w-0 flex-1 truncate text-sm">
            Hosted by <span className="font-semibold">{host?.name ?? "someone"}</span>
          </p>
          <span className="text-xs font-semibold text-muted">{spots} spot{spots === 1 ? "" : "s"} left</span>
        </div>
      </div>
    </article>
  );
}
