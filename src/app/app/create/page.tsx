"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Camera, Headphones, Timer } from "lucide-react";
import {
  ACTIVITY_TYPES, CATEGORIES, CITIES, FORMATS, LEVELS, PUBLIC_PLACE_SUGGESTIONS,
  typeById, validatePublicPlace,
} from "@/data/catalog";
import { FormatBadge, LevelBadge, TypeIcon } from "@/components/activity";
import { SafetyNotice } from "@/components/safety";
import { Button, CAT_STYLE, Card, Chip, Field, cn, inputCls } from "@/components/ui";
import { useAlong } from "@/lib/store";
import type { CategoryId, Format, Level, Visibility } from "@/lib/types";

const STEPS = ["Activity", "Format", "Goal", "When", "Details", "Review"] as const;

function defaultDateTime() {
  const d = new Date(Date.now() + 864e5);
  d.setMinutes(0, 0, 0);
  d.setHours(18);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CreateActivity() {
  const router = useRouter();
  const profile = useAlong((s) => s.profile);
  const createActivity = useAlong((s) => s.createActivity);
  const sendInvite = useAlong((s) => s.sendInvite);
  // From a chat: /app/create?type=running&invite=<matchId> prefills the activity and sends it as an invite.
  const params = useSearchParams();
  const presetType = ACTIVITY_TYPES.some((t) => t.id === params.get("type")) ? params.get("type")! : null;
  const inviteMatch = params.get("invite");

  const [step, setStep] = useState(0);
  const firstType = presetType ?? profile.interests[0];
  const [cat, setCat] = useState<CategoryId>(() => (firstType ? typeById(firstType).category : "move"));
  const [typeId, setTypeId] = useState<string>(firstType ?? "running");
  const [format, setFormat] = useState<Format>(profile.formats[0] ?? "virtual");
  const [goal, setGoal] = useState("");
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState<Level>("all");
  const [when, setWhen] = useState(defaultDateTime);
  const [duration, setDuration] = useState(45);
  const [recurring, setRecurring] = useState<"" | "daily" | "weekly">("");
  const [target, setTarget] = useState(4);
  const [place, setPlace] = useState("");
  const [placeTouched, setPlaceTouched] = useState(false);
  const [city, setCity] = useState(profile.city === "Online only" ? "Eindhoven" : profile.city);
  const [virtualMode, setVirtualMode] = useState<"audio" | "timer">("audio");
  const [visibility, setVisibility] = useState<Visibility>("open");
  const [size, setSize] = useState(6);

  const type = typeById(typeId);
  const placeError = format === "in-person" ? validatePublicPlace(place) : null;
  const finalTitle = title.trim() || goal.trim() || `${type.label} together`;

  const valid = useMemo(
    () => [
      Boolean(typeId),
      Boolean(format),
      goal.trim().length >= 3,
      format === "async" ? target > 0 : Boolean(when) && duration > 0,
      format !== "in-person" || !placeError,
      true,
    ],
    [typeId, format, goal, when, duration, target, placeError],
  );

  function publish() {
    const id = createActivity({
      typeId,
      title: finalTitle,
      format,
      goal: goal.trim(),
      level,
      startsAt: format === "async" ? new Date().toISOString() : new Date(when).toISOString(),
      durationMin: format === "async" ? 30 : duration,
      recurring: format === "async" ? (recurring || "weekly") : recurring || null,
      meetingPlace: format === "in-person" ? place.trim() : undefined,
      city: format === "in-person" ? city : undefined,
      virtualMode: format === "virtual" ? virtualMode : undefined,
      cameraOptional: format === "virtual" ? true : undefined,
      visibility,
      maxParticipants: size,
      target: format === "async" ? target : undefined,
    });
    if (inviteMatch) {
      sendInvite(inviteMatch, id);
      router.push(`/app/messages/${inviteMatch}`);
      return;
    }
    router.push(`/app/activity/${id}`);
  }

  function next() {
    if (step === 4 && format === "in-person") setPlaceTouched(true);
    if (!valid[step]) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else publish();
  }

  return (
    <div className="pb-24">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => (step ? setStep(step - 1) : router.back())}
          className="-ml-2 rounded-full p-2 hover:bg-surface-2"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <span className="text-sm font-medium text-muted">{STEPS[step]} · {step + 1}/{STEPS.length}</span>
      </div>
      <div className="mb-6 flex gap-1.5" aria-hidden>
        {STEPS.map((s, i) => <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-accent" : "bg-line")} />)}
      </div>

      {step === 0 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">What do you want to do?</h1>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => {
                  setCat(c.id);
                  setTypeId(ACTIVITY_TYPES.find((t) => t.category === c.id)!.id);
                }}
                className={cn(
                  "rounded-2xl border p-3 text-left font-semibold",
                  cat === c.id ? cn("border-transparent", CAT_STYLE[c.id].bg, CAT_STYLE[c.id].text) : "border-line bg-surface",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {ACTIVITY_TYPES.filter((t) => t.category === cat).map((t) => (
              <Chip key={t.id} active={typeId === t.id} onClick={() => setTypeId(t.id)}>
                <span aria-hidden>{t.emoji}</span> {t.label}
              </Chip>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">How do you want to participate?</h1>
          <div className="mt-5 grid gap-2">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={format === f.id}
                onClick={() => setFormat(f.id)}
                className={cn("rounded-2xl border px-4 py-4 text-left", format === f.id ? "border-brand bg-brand-soft" : "border-line bg-surface")}
              >
                <span className="block font-semibold">
                  {f.id === "async" ? "Work towards a shared goal independently" : f.label}
                </span>
                <span className="block text-sm text-muted">{f.help}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <h1 className="font-display text-3xl font-semibold tracking-tight">What would you like to achieve?</h1>
          <Field label="Goal">
            <input className={inputCls} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={type.goalSuggestions[0]} />
          </Field>
          <div className="flex flex-wrap gap-2">
            {type.goalSuggestions.map((g) => (
              <Chip key={g} className="text-xs" active={goal === g} onClick={() => setGoal(g)}>{g}</Chip>
            ))}
          </div>
          <Field label="Title" hint="Optional. We'll use your goal if you leave this empty.">
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g. ${type.label} for beginners`} />
          </Field>
          <div>
            <span className="mb-2 block text-sm font-semibold">Experience level</span>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => <Chip key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>{l.label}</Chip>)}
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{format === "async" ? "Set the target" : "When?"}</h1>
          {format === "async" ? (
            <>
              <Field label={`Target (${type.unit})`} hint="Everyone works towards this on their own schedule.">
                <input type="number" min={1} className={inputCls} value={target} onChange={(e) => setTarget(Math.max(1, Number(e.target.value)))} />
              </Field>
              <div>
                <span className="mb-2 block text-sm font-semibold">Resets</span>
                <div className="flex gap-2">
                  <Chip active={recurring !== "daily"} onClick={() => setRecurring("weekly")}>Every week</Chip>
                  <Chip active={recurring === "daily"} onClick={() => setRecurring("daily")}>Every day</Chip>
                </div>
              </div>
            </>
          ) : (
            <>
              <Field label="Date and time">
                <input type="datetime-local" className={inputCls} value={when} onChange={(e) => setWhen(e.target.value)} />
              </Field>
              <div>
                <span className="mb-2 block text-sm font-semibold">Duration</span>
                <div className="flex flex-wrap gap-2">
                  {[15, 25, 45, 60, 90, 120].map((m) => <Chip key={m} active={duration === m} onClick={() => setDuration(m)}>{m} min</Chip>)}
                </div>
              </div>
              <div>
                <span className="mb-2 block text-sm font-semibold">Repeat</span>
                <div className="flex flex-wrap gap-2">
                  <Chip active={recurring === ""} onClick={() => setRecurring("")}>Just once</Chip>
                  <Chip active={recurring === "daily"} onClick={() => setRecurring("daily")}>Daily</Chip>
                  <Chip active={recurring === "weekly"} onClick={() => setRecurring("weekly")}>Weekly</Chip>
                </div>
                <p className="mt-2 text-sm text-muted">Recurring sessions help you find regular partners.</p>
              </div>
            </>
          )}
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {format === "in-person" ? "Where will you meet?" : "Who can join?"}
          </h1>
          {format === "in-person" && (
            <>
              <SafetyNotice>
                In-person activities must meet at a <strong>public place</strong>. Don&apos;t share a home address. Participants only see the place you enter here.
              </SafetyNotice>
              <div className="grid grid-cols-[1fr_auto] gap-3">
                <Field label="Public meeting place" error={placeTouched ? placeError : null}>
                  <input
                    className={inputCls}
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    onBlur={() => setPlaceTouched(true)}
                    placeholder="e.g. Park main entrance"
                  />
                </Field>
                <Field label="City">
                  <select className={inputCls} value={city} onChange={(e) => setCity(e.target.value)}>
                    {CITIES.filter((c) => c !== "Online only").map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <div className="flex flex-wrap gap-2">
                {PUBLIC_PLACE_SUGGESTIONS.map((p) => (
                  <Chip key={p} className="text-xs" onClick={() => { setPlace(p); setPlaceTouched(true); }}>{p}</Chip>
                ))}
              </div>
            </>
          )}
          {format === "virtual" && (
            <div>
              <span className="mb-2 block text-sm font-semibold">How you&apos;ll be together</span>
              <div className="grid grid-cols-2 gap-2">
                {([["audio", Headphones, "Audio", "Talk at start & end, quiet in between"], ["timer", Timer, "Shared timer", "No audio, just presence"]] as const).map(([id, Icon, label, help]) => (
                  <button key={id} type="button" aria-pressed={virtualMode === id} onClick={() => setVirtualMode(id)}
                    className={cn("rounded-2xl border p-3 text-left", virtualMode === id ? "border-brand bg-brand-soft" : "border-line bg-surface")}>
                    <Icon className="mb-2 size-5" aria-hidden />
                    <span className="block font-semibold">{label}</span>
                    <span className="block text-xs text-muted">{help}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Camera className="size-4" aria-hidden /> Camera is always optional for everyone.</p>
            </div>
          )}
          <div>
            <span className="mb-2 block text-sm font-semibold">Who can join</span>
            <div className="flex flex-wrap gap-2">
              <Chip active={visibility === "open"} onClick={() => setVisibility("open")}>Anyone</Chip>
              <Chip active={visibility === "friends"} onClick={() => setVisibility("friends")}>Friends</Chip>
              <Chip active={visibility === "circle"} onClick={() => setVisibility("circle")}>My circle</Chip>
            </div>
          </div>
          <Field label={`Group size: up to ${size} people`}>
            <input type="range" min={2} max={format === "async" ? 50 : 20} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </Field>
        </section>
      )}

      {step === 5 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Looks good?</h1>
          <Card className="mt-5 p-5">
            <div className="flex items-center gap-3">
              <TypeIcon typeId={typeId} />
              <div>
                <p className={cn("text-xs font-semibold", CAT_STYLE[type.category].text)}>{type.label}</p>
                <p className="font-bold">{finalTitle}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2"><FormatBadge format={format} /><LevelBadge level={level} /></div>
            <dl className="mt-4 space-y-2 text-sm">
              <Row k="Goal" v={goal} />
              {format === "async" ? (
                <Row k="Target" v={`${target} ${type.unit}, resets ${recurring === "daily" ? "daily" : "weekly"}`} />
              ) : (
                <Row k="When" v={`${new Date(when).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${duration} min${recurring ? ` · ${recurring}` : ""}`} />
              )}
              {format === "in-person" && <Row k="Where" v={`${place}, ${city}`} />}
              {format === "virtual" && <Row k="How" v={virtualMode === "audio" ? "Audio, camera optional" : "Shared timer only"} />}
              <Row k="Who" v={`${visibility === "open" ? "Anyone" : visibility === "friends" ? "Friends" : "My circle"}, up to ${size}`} />
            </dl>
          </Card>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto max-w-md">
          <Button size="lg" variant={step === STEPS.length - 1 ? "accent" : "primary"} className="w-full" disabled={step !== 4 && !valid[step]} onClick={next}>
            {step === STEPS.length - 1 ? "Publish activity" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-14 shrink-0 text-muted">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
