"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Compass, Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { ACTIVITY_TYPES, CATEGORIES, FORMATS, typeById } from "@/data/catalog";
import { Logo } from "@/components/shell";
import { SAFETY_RULES, Sheet } from "@/components/safety";
import { SwipeDeck, type SwipeDir } from "@/components/swipe/Deck";
import { ActivitySwipeCard, PersonCard } from "@/components/swipe/cards";
import { MatchScreen } from "@/components/swipe/MatchSheet";
import { Button, ButtonLink, Chip, cn } from "@/components/ui";
import { activityDeck, meAsUser, peopleDeck, type PersonCandidate } from "@/lib/repo";
import type { Match } from "@/lib/matching";
import { useAlong } from "@/lib/store";
import type { Activity, CategoryId, Format, MatchConn } from "@/lib/types";

type Mode = "people" | "activities";

export default function Discover() {
  const state = useAlong();
  const { swipe, undoSwipe, join, resetPasses, markInPersonBriefingSeen, seenInPersonBriefing, swipes } = state;
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("people");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [format, setFormat] = useState<Format | "all">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [match, setMatch] = useState<MatchConn | null>(null);
  const [briefingFor, setBriefingFor] = useState<Activity | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const inCat = (typeId: string) => cat === "all" || typeById(typeId).category === cat;
  const people = peopleDeck(state, (u) =>
    (cat === "all" || u.interests.some(inCat)) && (format === "all" || u.formats.includes(format)),
  );
  const activities = activityDeck(state, (a) => inCat(a.typeId) && (format === "all" || a.format === format));

  const last = swipes.at(-1);
  const canUndo = Boolean(last && last.targetType === (mode === "people" ? "user" : "activity"));
  const filtersOn = cat !== "all" || format !== "all";

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  function onPerson(c: PersonCandidate, dir: SwipeDir) {
    const m = swipe("user", c.user.id, dir, dir === "right" ? chosen[c.user.id] : undefined);
    if (m) setMatch(m);
    else if (dir === "right") flash(`Sent! You'll match if ${c.user.name} says yes too.`);
  }

  function joinActivity(a: Activity) {
    swipe("activity", a.id, "right");
    join(a.id);
    flash(`You joined "${a.title}". Find it under Activities.`);
  }

  function onActivity(m: Match<Activity>, dir: SwipeDir) {
    const a = m.item;
    if (dir === "left") return void swipe("activity", a.id, "left");
    // First in-person join? Show the safety briefing before committing.
    if (a.format === "in-person" && !seenInPersonBriefing) return setBriefingFor(a);
    joinActivity(a);
  }

  function undo() {
    const w = undoSwipe();
    if (w) flash("Brought back your last card");
  }

  const matchedUser = match ? state.users.find((u) => u.id === match.userId) : undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="mb-3 flex shrink-0 items-center justify-between">
        <Logo className="text-2xl" />
        <div className="flex items-center gap-2">
          <Link
            href="/app/session/quick"
            className="flex h-11 items-center gap-1.5 rounded-full bg-accent-soft px-4 text-sm font-semibold text-accent active:scale-95"
          >
            <Play className="size-3.5 fill-current" aria-hidden /> Start now
          </Link>
          <button
            onClick={() => setFiltersOpen(true)}
            aria-label="Filters"
            className={cn("relative flex size-11 items-center justify-center rounded-full border border-line bg-surface active:scale-95", filtersOn && "border-brand text-brand")}
          >
            <SlidersHorizontal className="size-4" />
            {filtersOn && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-accent" />}
          </button>
        </div>
      </header>

      <div role="tablist" aria-label="Discover" className="mb-3 grid shrink-0 grid-cols-2 rounded-full border border-line bg-surface p-1">
        {(["people", "activities"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn("rounded-full py-2.5 text-sm font-semibold capitalize transition", mode === m ? "bg-brand text-brand-ink" : "text-muted")}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === "people" ? (
        <SwipeDeck
          items={people}
          getKey={(c) => c.user.id}
          onSwipe={onPerson}
          onTap={(c) => router.push(`/app/people/${c.user.id}`)}
          onUndo={undo}
          canUndo={canUndo}
          renderCard={(c) => (
            <PersonCard
              candidate={c}
              chosenTypeId={chosen[c.user.id]}
              onChoose={(t) => setChosen((x) => ({ ...x, [c.user.id]: t }))}
              onInfo={() => router.push(`/app/people/${c.user.id}`)}
            />
          )}
          empty={
            <DeckEmpty
              title={filtersOn ? "No one matches these filters" : "You've seen everyone nearby"}
              onReset={() => resetPasses("user")}
              onClearFilters={filtersOn ? () => { setCat("all"); setFormat("all"); } : undefined}
            />
          }
        />
      ) : (
        <SwipeDeck
          items={activities}
          getKey={(m) => m.item.id}
          onSwipe={onActivity}
          onTap={(m) => router.push(`/app/activity/${m.item.id}`)}
          onUndo={undo}
          canUndo={canUndo}
          likeLabel="Join"
          renderCard={(m) => (
            <ActivitySwipeCard state={state} activity={m.item} reasons={m.reasons} onInfo={() => router.push(`/app/activity/${m.item.id}`)} />
          )}
          empty={
            <DeckEmpty
              title={filtersOn ? "No activities match these filters" : "No new activities right now"}
              onReset={() => resetPasses("activity")}
              onClearFilters={filtersOn ? () => { setCat("all"); setFormat("all"); } : undefined}
              create
            />
          }
        />
      )}


      {toast && (
        <div role="status" className="animate-pop fixed inset-x-4 bottom-[calc(10.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-2xl bg-ink px-4 py-3 text-center text-sm font-medium text-bg shadow-lg">
          {toast}
        </div>
      )}

      {match && matchedUser && <MatchScreen match={match} me={meAsUser(state)} them={matchedUser} onClose={() => setMatch(null)} />}

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold">Activity</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={cat === "all"} onClick={() => setCat("all")}>All</Chip>
              {CATEGORIES.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.short}</Chip>)}
            </div>
            {cat !== "all" && (
              <p className="mt-2 text-xs text-muted">
                {ACTIVITY_TYPES.filter((t) => t.category === cat).map((t) => `${t.emoji} ${t.label}`).join(" · ")}
              </p>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Format</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={format === "all"} onClick={() => setFormat("all")}>Any</Chip>
              {FORMATS.map((f) => <Chip key={f.id} active={format === f.id} onClick={() => setFormat(f.id)}>{f.short}</Chip>)}
            </div>
          </div>
          <p className="text-sm text-muted">
            Age, gender and distance preferences live in <Link href="/app/profile#match-prefs" className="font-semibold text-brand">your profile</Link>.
          </p>
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>Show results</Button>
        </div>
      </Sheet>

      <Sheet open={!!briefingFor} onClose={() => setBriefingFor(null)} title="Before your first meetup">
        <ul className="space-y-3">
          {SAFETY_RULES.slice(0, 4).map((r) => (
            <li key={r.title} className="text-sm"><span className="font-semibold">{r.title}.</span> <span className="text-muted">{r.body}</span></li>
          ))}
        </ul>
        <Button
          className="mt-5 w-full"
          onClick={() => {
            markInPersonBriefingSeen();
            if (briefingFor) joinActivity(briefingFor);
            setBriefingFor(null);
          }}
        >
          Got it, join
        </Button>
      </Sheet>
    </div>
  );
}

function DeckEmpty({ title, onReset, onClearFilters, create }: { title: string; onReset: () => void; onClearFilters?: () => void; create?: boolean }) {
  return (
    <div className="w-full rounded-[32px] border border-dashed border-line px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-surface-2 text-muted">
        <Compass className="size-6" />
      </div>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted">New people and activities show up every day.</p>
      <div className="mt-5 flex flex-col items-center gap-2">
        {onClearFilters && <Button size="sm" onClick={onClearFilters}>Clear filters</Button>}
        {create && <ButtonLink href="/app/create" size="sm" variant="accent">Create an activity</ButtonLink>}
        <Button size="sm" variant="secondary" onClick={onReset}><RotateCcw className="size-4" aria-hidden /> Review passed cards</Button>
      </div>
    </div>
  );
}
