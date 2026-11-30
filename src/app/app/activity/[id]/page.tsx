"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarClock, Camera, Flag, Headphones, MapPin, PartyPopper, Play, Repeat, Target, Timer, Users } from "lucide-react";
import { typeById, unitFor } from "@/data/catalog";
import { FormatBadge, LevelBadge, TypeIcon } from "@/components/activity";
import { ReportSheet, SAFETY_RULES, SafetyNotice, Sheet } from "@/components/safety";
import { Avatar, Button, ButtonLink, CAT_STYLE, Card, Empty, Verified, cn } from "@/components/ui";
import { ME, formatWhen, goalProgress, isJoined, isLiveNow, userById, visibleParticipants } from "@/lib/repo";
import { useAlong } from "@/lib/store";

export default function ActivityDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const state = useAlong();
  const { join, leave, report, markInPersonBriefingSeen, seenInPersonBriefing } = state;
  const [reportOpen, setReportOpen] = useState(false);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const a = state.activities.find((x) => x.id === id);
  const hidden = a && !reportOpen && (state.blockedIds.includes(a.hostId) || state.hiddenActivityIds.includes(a.id));

  if (!a || hidden) {
    return (
      <div className="pt-10">
        <Empty icon={<Flag className="size-5" />} title="This activity isn't available">
          It may have been removed, or you reported or blocked its host.
          <div className="mt-4"><ButtonLink href="/app" variant="secondary" size="sm">Back to Discover</ButtonLink></div>
        </Empty>
      </div>
    );
  }

  const t = typeById(a.typeId);
  const host = userById(state, a.hostId);
  const people = visibleParticipants(state, a);
  const joined = isJoined(a);
  const isHost = a.hostId === ME;
  const full = a.participantIds.length >= a.maxParticipants;
  const live = isLiveNow(a);
  const justCreated = isHost && openedAt - new Date(a.createdAt).getTime() < 2 * 60e3;
  const progress = a.format === "async" ? goalProgress(state, a.id) : null;

  function onJoin() {
    if (a!.format === "in-person" && !seenInPersonBriefing) {
      setBriefingOpen(true);
      return;
    }
    join(a!.id);
  }

  return (
    <div>
      <button onClick={() => router.back()} className="-ml-2 mb-3 rounded-full p-2 hover:bg-surface-2" aria-label="Back">
        <ArrowLeft className="size-5" />
      </button>

      {justCreated && (
        <div className="animate-pop mb-4 flex items-center gap-3 rounded-2xl bg-brand-soft p-3.5 text-sm font-medium">
          <PartyPopper className="size-5 text-brand" aria-hidden /> Your activity is live. People who match will see it in Discover.
        </div>
      )}

      <div className={cn("rounded-[28px] p-5", CAT_STYLE[t.category].bg)}>
        <div className="flex items-center gap-3">
          <TypeIcon typeId={a.typeId} size={52} />
          <div>
            <p className={cn("text-sm font-semibold", CAT_STYLE[t.category].text)}>{t.label}</p>
            {live && <span className="text-xs font-bold text-accent">● Happening now</span>}
          </div>
        </div>
        <h1 className="mt-4 font-display text-[28px] font-semibold leading-tight tracking-tight">{a.title}</h1>
        <div className="mt-3 flex flex-wrap gap-2"><FormatBadge format={a.format} className="bg-surface" /><LevelBadge level={a.level} /></div>
      </div>

      <Card className="mt-4 divide-y divide-line">
        <InfoRow icon={Target} label="Goal" value={a.goal} />
        {a.format === "async" ? (
          <InfoRow icon={Repeat} label="Target" value={`${a.target} ${unitFor(a, a.target)} · resets ${a.recurring === "daily" ? "daily" : "weekly"}`} />
        ) : (
          <InfoRow icon={CalendarClock} label="When" value={`${formatWhen(a)} · ${a.durationMin} min${a.recurring ? ` · ${a.recurring}` : ""}`} />
        )}
        {a.format === "in-person" && (
          <InfoRow
            icon={MapPin}
            label="Where"
            value={joined ? `${a.meetingPlace}, ${a.city}` : `${a.city} · exact spot shown after joining`}
          />
        )}
        {a.format === "virtual" && (
          <InfoRow
            icon={a.virtualMode === "timer" ? Timer : Headphones}
            label="How"
            value={a.virtualMode === "timer" ? "Shared timer, no audio needed" : "Audio check-in at start and end"}
            extra={<span className="mt-1 flex items-center gap-1 text-xs text-muted"><Camera className="size-3.5" aria-hidden /> Camera optional</span>}
          />
        )}
        <InfoRow icon={Users} label="Spots" value={`${people.length} of ${a.maxParticipants} joined`} />
      </Card>

      {a.format === "in-person" && <SafetyNotice className="mt-4" />}

      {progress && (
        <Card className="mt-4 p-4">
          <p className="text-sm font-semibold">Your progress</p>
          <p className="mt-1 text-2xl font-bold">{progress.mine} <span className="text-base font-medium text-muted">/ {a.target} {unitFor(a, a.target)}</span></p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (progress.mine / (a.target ?? 1)) * 100)}%` }} />
          </div>
          {joined && <ButtonLink href="/app/goals" variant="secondary" size="sm" className="mt-3">Log progress</ButtonLink>}
        </Card>
      )}

      {host && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Hosted by</h2>
          <Link href={isHost ? "/app/profile" : `/app/people/${host.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <Avatar user={host} size={44} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 font-bold">{isHost ? "You" : host.name} {host.verified && <Verified />}</p>
              <p className="truncate text-sm text-muted">{isHost ? "You're the host" : host.bio}</p>
            </div>
          </Link>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Who&apos;s going</h2>
        <div className="flex flex-wrap gap-3">
          {people.map((p) => (
            <div key={p.id} className="flex w-16 flex-col items-center gap-1 text-center">
              <Avatar user={p} size={44} />
              <span className="w-full truncate text-xs font-medium">{p.id === ME ? "You" : p.name}</span>
            </div>
          ))}
        </div>
      </section>

      {!isHost && (
        <button onClick={() => setReportOpen(true)} className="mt-8 flex items-center gap-2 text-sm font-medium text-muted hover:text-danger">
          <Flag className="size-4" aria-hidden /> Report this activity
        </button>
      )}

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-md gap-2">
          {joined ? (
            <>
              {a.format === "async" ? (
                <ButtonLink href="/app/goals" size="lg" className="flex-1">Check in</ButtonLink>
              ) : (
                <ButtonLink href={`/app/session/${a.id}`} size="lg" variant={live ? "accent" : "primary"} className="flex-1">
                  <Play className="size-4 fill-current" aria-hidden /> {live ? "Join live session" : "Start session"}
                </ButtonLink>
              )}
              {!isHost && <Button size="lg" variant="secondary" onClick={() => leave(a.id)}>Leave</Button>}
            </>
          ) : (
            <Button size="lg" className="flex-1" disabled={full} onClick={onJoin}>
              {full ? "This activity is full" : a.format === "async" ? "Join the goal" : "Join activity"}
            </Button>
          )}
        </div>
      </div>

      <ReportSheet
        open={reportOpen}
        onClose={() => {
          setReportOpen(false);
          const s = useAlong.getState();
          if (s.hiddenActivityIds.includes(a.id) || s.blockedIds.includes(a.hostId)) router.push("/app");
        }}
        targetName={`"${a.title}"`}
        canBlock={false}
        onSubmit={(reason) => report("activity", a.id, reason)}
      />

      <Sheet open={briefingOpen} onClose={() => setBriefingOpen(false)} title="Before your first meetup">
        <ul className="space-y-3">
          {SAFETY_RULES.slice(0, 4).map((r) => (
            <li key={r.title} className="text-sm"><span className="font-semibold">{r.title}.</span> <span className="text-muted">{r.body}</span></li>
          ))}
        </ul>
        <Button
          className="mt-5 w-full"
          onClick={() => {
            markInPersonBriefingSeen();
            join(a.id);
            setBriefingOpen(false);
          }}
        >
          Got it, join
        </Button>
        <p className="mt-3 text-center text-xs text-muted">If anything feels off, you can block {host?.name ?? "the host"} from their profile.</p>
      </Sheet>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, extra }: { icon: typeof Target; label: string; value: string; extra?: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        <p className="font-medium">{value}</p>
        {extra}
      </div>
    </div>
  );
}
