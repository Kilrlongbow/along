"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { ACTIVITY_TYPES, CATEGORIES, CITIES, FORMATS, LEVELS, REASONS, TIME_SLOTS } from "@/data/catalog";
import { Hydrated, Logo } from "@/components/shell";
import { SAFETY_RULES } from "@/components/safety";
import { Button, CAT_STYLE, Chip, Field, cn, inputCls } from "@/components/ui";
import { useAlong } from "@/lib/store";
import type { Format, Gender, Level, LookingFor, Reason, TimeSlot } from "@/lib/types";

const STEPS = ["Interests", "Looking for", "Reasons", "How & when", "About you"];

const GENDERS: { id: Gender; label: string }[] = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
  { id: "non-binary", label: "Non-binary" },
];

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export default function OnboardingPage() {
  return (
    <Hydrated>
      <Onboarding />
    </Hydrated>
  );
}

function Onboarding() {
  const router = useRouter();
  const profile = useAlong((s) => s.profile);
  const updateProfile = useAlong((s) => s.updateProfile);

  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [reasons, setReasons] = useState<Reason[]>(profile.reasons);
  const [formats, setFormats] = useState<Format[]>(profile.formats.length ? profile.formats : ["virtual"]);
  const [availability, setAvailability] = useState<TimeSlot[]>(profile.availability);
  const [level, setLevel] = useState<Level>(profile.level);
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [neighbourhood, setNeighbourhood] = useState(profile.neighbourhood);
  const [accepted, setAccepted] = useState(profile.acceptedSafety);
  const [wants, setWants] = useState<{ typeId: string; text: string }[]>(profile.lookingFor.map((l) => ({ typeId: l.typeId, text: l.text })));
  const [customWant, setCustomWant] = useState("");
  const [age, setAge] = useState(profile.age ? String(profile.age) : "");
  const [gender, setGender] = useState<Gender | undefined>(profile.gender);
  const ageNum = Number(age);
  const ageError = age && (!Number.isInteger(ageNum) || ageNum < 18) ? "Along is for adults aged 18 and over." : null;

  const canNext = [
    interests.length > 0,
    wants.length > 0,
    reasons.length > 0,
    formats.length > 0 && availability.length > 0,
    name.trim().length > 0 && accepted && ageNum >= 18 && ageNum < 120 && !ageError,
  ][step];

  const hasWant = (text: string) => wants.some((w) => w.text === text);
  function toggleWant(typeId: string, text: string) {
    setWants(hasWant(text) ? wants.filter((w) => w.text !== text) : [...wants, { typeId, text }].slice(-3));
  }

  function finish() {
    const lookingFor: LookingFor[] = wants.map((w, i) => ({
      id: `me-l${i}`,
      typeId: w.typeId,
      text: w.text,
      level,
      format: formats[0] ?? "virtual",
      slot: availability[0],
    }));
    updateProfile({
      interests, reasons, formats, availability, level, lookingFor,
      age: ageNum, gender,
      name: name.trim(), city, neighbourhood: neighbourhood.trim(),
      acceptedSafety: true, onboarded: true,
    });
    router.push("/app");
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-28 pt-4">
      <div className="mb-6 flex items-center justify-between">
        {step > 0 ? (
          <button onClick={() => setStep(step - 1)} className="-ml-2 rounded-full p-2 hover:bg-surface-2" aria-label="Back">
            <ArrowLeft className="size-5" />
          </button>
        ) : (
          <Logo className="text-xl" />
        )}
        <span className="text-sm font-medium text-muted">Step {step + 1} of {STEPS.length}</span>
      </div>
      <div className="mb-8 flex gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-brand" : "bg-line")} />
        ))}
      </div>

      {step === 0 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">What would you like to do with someone?</h1>
          <p className="mt-2 text-muted">Pick as many as you like. You can change these any time.</p>
          <div className="mt-6 space-y-6">
            {CATEGORIES.map((c) => (
              <div key={c.id}>
                <h2 className={cn("mb-2 text-sm font-bold uppercase tracking-wide", CAT_STYLE[c.id].text)}>{c.label}</h2>
                <div className="flex flex-wrap gap-2">
                  {ACTIVITY_TYPES.filter((t) => t.category === c.id).map((t) => (
                    <Chip key={t.id} active={interests.includes(t.id)} onClick={() => setInterests(toggle(interests, t.id))}>
                      <span aria-hidden>{t.emoji}</span> {t.label}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">What do you want to do right now?</h1>
          <p className="mt-2 text-muted">Pick up to three. This is the first thing people see on your card, and the reason to connect.</p>
          <div className="mt-6 space-y-5">
            {interests.map((id) => {
              const t = ACTIVITY_TYPES.find((x) => x.id === id)!;
              return (
                <div key={id}>
                  <h2 className="mb-2 text-sm font-bold">{t.emoji} {t.label}</h2>
                  <div className="flex flex-wrap gap-2">
                    {t.goalSuggestions.slice(0, 3).map((g) => (
                      <Chip key={g} active={hasWant(g)} onClick={() => toggleWant(id, g)}>{g}</Chip>
                    ))}
                  </div>
                </div>
              );
            })}
            <Field label="Or write your own" hint={`e.g. "Looking for a tennis partner" · ${wants.length}/3 picked`}>
              <div className="flex gap-2">
                <input className={inputCls} value={customWant} onChange={(e) => setCustomWant(e.target.value)} placeholder="Looking for…" maxLength={60} />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!customWant.trim() || !interests.length}
                  onClick={() => { toggleWant(interests[0], customWant.trim()); setCustomWant(""); }}
                >
                  Add
                </Button>
              </div>
            </Field>
            {wants.filter((w) => !ACTIVITY_TYPES.some((t) => t.goalSuggestions.includes(w.text))).map((w) => (
              <Chip key={w.text} active onClick={() => toggleWant(w.typeId, w.text)}>{w.text} ✕</Chip>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h1 className="font-display text-3xl font-semibold tracking-tight">What brings you to Along?</h1>
          <p className="mt-2 text-muted">This helps us find people who are looking for the same thing.</p>
          <div className="mt-6 grid gap-2">
            {REASONS.map((r) => {
              const on = reasons.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setReasons(toggle(reasons, r.id))}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition",
                    on ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-surface-2",
                  )}
                >
                  <span>
                    <span className="block font-semibold">{r.label}</span>
                    <span className="block text-sm text-muted">{r.help}</span>
                  </span>
                  <span className={cn("flex size-6 items-center justify-center rounded-full border", on ? "border-brand bg-brand text-brand-ink" : "border-line")}>
                    {on && <Check className="size-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-8">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">How do you like to join in?</h1>
            <div className="mt-5 grid gap-2">
              {FORMATS.map((f) => {
                const on = formats.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFormats(toggle(formats, f.id))}
                    className={cn("rounded-2xl border px-4 py-3.5 text-left", on ? "border-brand bg-brand-soft" : "border-line bg-surface")}
                  >
                    <span className="block font-semibold">{f.label}</span>
                    <span className="block text-sm text-muted">{f.help}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold">When are you usually free?</h2>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((t) => (
                <Chip key={t.id} active={availability.includes(t.id)} onClick={() => setAvailability(toggle(availability, t.id))}>{t.label}</Chip>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold">Your experience, generally</h2>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <Chip key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>{l.id === "all" ? "Somewhere in between" : l.label}</Chip>
              ))}
            </div>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <h1 className="font-display text-3xl font-semibold tracking-tight">Almost there</h1>
          <Field label="First name" hint="Only your first name is shown to others.">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex" autoComplete="given-name" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City">
              <select className={inputCls} value={city} onChange={(e) => setCity(e.target.value)}>
                {CITIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Neighbourhood" hint="Optional">
              <input className={inputCls} value={neighbourhood} onChange={(e) => setNeighbourhood(e.target.value)} placeholder="e.g. Strijp" />
            </Field>
          </div>
          <p className="text-sm text-muted">We never ask for your address. Others only see your city or neighbourhood.</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Age" error={ageError} hint="18+ only">
              <input className={inputCls} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="e.g. 27" />
            </Field>
            <Field label="Gender" hint="Optional. Helps people who prefer to match with, say, women only.">
              <select className={inputCls} value={gender ?? ""} onChange={(e) => setGender((e.target.value || undefined) as Gender | undefined)}>
                <option value="">Prefer not to say</option>
                {GENDERS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
              </select>
            </Field>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-4">
            <h2 className="font-bold">Our safety promise</h2>
            <ul className="mt-3 space-y-3">
              {SAFETY_RULES.map((r) => (
                <li key={r.title} className="text-sm">
                  <span className="font-semibold">{r.title}.</span> <span className="text-muted">{r.body}</span>
                </li>
              ))}
            </ul>
            <label className="mt-4 flex items-start gap-3 rounded-2xl bg-surface-2 p-3 text-sm font-medium">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 size-4 accent-[var(--brand)]" />
              I&apos;ll follow these guidelines and treat others with respect.
            </label>
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-md">
          <Button size="lg" className="w-full" disabled={!canNext} onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finish())}>
            {step < STEPS.length - 1 ? "Continue" : "Start swiping"}
          </Button>
        </div>
      </div>
    </div>
  );
}
