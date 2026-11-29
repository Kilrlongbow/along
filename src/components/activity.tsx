"use client";

import Link from "next/link";
import { Globe2, MapPin, Repeat, Target, Users } from "lucide-react";
import { typeById } from "@/data/catalog";
import { formatWhen, isLiveNow, visibleParticipants } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { Activity, Format, Level } from "@/lib/types";
import { AvatarStack, CAT_STYLE, cn } from "./ui";

export function FormatBadge({ format, className }: { format: Format; className?: string }) {
  const map = {
    virtual: { icon: Globe2, label: "Virtual" },
    "in-person": { icon: MapPin, label: "In person" },
    async: { icon: Target, label: "Shared goal" },
  }[format];
  const Icon = map.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink", className)}>
      <Icon className="size-3.5" aria-hidden /> {map.label}
    </span>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const label = level === "beginner" ? "Beginner" : level === "experienced" ? "Experienced" : "All levels";
  return <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted">{label}</span>;
}

export function TypeIcon({ typeId, size = 44 }: { typeId: string; size?: number }) {
  const t = typeById(typeId);
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center rounded-2xl", CAT_STYLE[t.category].bg)}
      style={{ width: size, height: size, fontSize: size * 0.48 }}
    >
      {t.emoji}
    </span>
  );
}

/** `link={false}` renders a plain card, for use inside another button (e.g. picking a plan). */
export function ActivityCard({ activity, reasons, compact, link = true }: { activity: Activity; reasons?: string[]; compact?: boolean; link?: boolean }) {
  const state = useAlong();
  const t = typeById(activity.typeId);
  const people = visibleParticipants(state, activity);
  const live = isLiveNow(activity);
  const full = activity.participantIds.length >= activity.maxParticipants;

  const cls = "group block rounded-3xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-[0_6px_24px_-12px_rgba(0,0,0,0.25)]";
  const body = (
    <>
      <div className="flex gap-3">
        <TypeIcon typeId={activity.typeId} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className={CAT_STYLE[t.category].text}>{t.label}</span>
            {live && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] text-white">
                <span className="size-1.5 rounded-full bg-white" /> Live
              </span>
            )}
          </div>
          <h3 className="mt-0.5 font-bold leading-snug group-hover:underline">{activity.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
            <span>{formatWhen(activity)}</span>
            {activity.recurring && activity.format !== "async" && (
              <span className="inline-flex items-center gap-1"><Repeat className="size-3.5" aria-hidden />{activity.recurring}</span>
            )}
            {activity.format === "in-person" && activity.city && <span>· {activity.city}</span>}
          </p>
        </div>
      </div>
      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FormatBadge format={activity.format} />
          <LevelBadge level={activity.level} />
          <span className="ml-auto flex items-center gap-2 text-xs text-muted">
            <AvatarStack users={people} max={3} size={24} />
            {full ? "Full" : <span className="inline-flex items-center gap-1"><Users className="size-3.5" aria-hidden />{people.length}/{activity.maxParticipants}</span>}
          </span>
        </div>
      )}
      {reasons && reasons.length > 0 && (
        <p className="mt-3 rounded-2xl bg-brand-soft px-3 py-2 text-xs font-medium text-ink">
          ✨ {reasons.join(" · ")}
        </p>
      )}
    </>
  );
  return link ? <Link href={`/app/activity/${activity.id}`} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}
