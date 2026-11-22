import Link from "next/link";
import { ArrowRight, Globe2, Lock, MapPin, ShieldCheck, Sparkles, Target, Users } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { Logo } from "@/components/shell";

const PILLAR_STYLE = {
  move: { bg: "bg-move-soft", text: "text-move", emoji: "🏃" },
  focus: { bg: "bg-focus-soft", text: "text-focus", emoji: "📚" },
  life: { bg: "bg-life-soft", text: "text-life", emoji: "🍳" },
  explore: { bg: "bg-explore-soft", text: "text-explore", emoji: "🎨" },
} as const;

const FORMATS = [
  { icon: Globe2, title: "Virtual", body: "Do it alongside someone through audio or a shared timer. Great for studying, home workouts, cleaning and creative work. Camera is always optional." },
  { icon: MapPin, title: "In person", body: "Find people nearby for runs, walks, gym sessions and hobbies. Always at public places, never at someone's home." },
  { icon: Target, title: "Shared goal", body: "Work towards the same goal on your own schedule. Weekly walking challenges, reading goals, a month of running." },
];

const STEPS = [
  { n: "1", title: "Tell us what you're into", body: "Pick activities and why you're here: motivation, company, routine, or trying something new." },
  { n: "2", title: "Find someone to do it with", body: "Join a session, start one, or get matched with people who share your activity and schedule." },
  { n: "3", title: "Show up together", body: "Set an intention, start the timer, cheer each other on. Then look back on how consistent you've been." },
];

export default function Landing() {
  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo className="text-2xl" />
        <nav className="flex items-center gap-2">
          <Link href="/app" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink sm:block">
            Open app
          </Link>
          <Link href="/onboarding" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-ink">
            Get started
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:pt-16">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent">
            <Sparkles className="size-4" aria-hidden /> You don&apos;t have to do it alone
          </p>
          <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            Life is better when we do it <em className="text-brand">together.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Find someone to move with, work with, learn with, or simply get things done with. Along connects you with people through the things you want to do.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/onboarding" className="inline-flex h-13 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-brand-ink hover:brightness-110">
              Find someone to do it with <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/app" className="inline-flex h-13 items-center rounded-full border border-line bg-surface px-6 font-semibold hover:bg-surface-2">
              Browse activities
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">One app. Endless activities. Better together.</p>
        </div>

        {/* Phone preview */}
        <div className="relative mx-auto w-full max-w-[340px]" aria-hidden>
          <div className="animate-breathe absolute -inset-6 -z-10 rounded-[48px] bg-brand-soft blur-2xl" />
          <div className="rounded-[40px] border border-line bg-surface p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between px-1">
              <Logo className="text-lg" />
              <span className="size-8 rounded-full bg-[#1F6F5C]" />
            </div>
            <div className="rounded-3xl bg-accent p-4 text-white">
              <p className="text-xs font-semibold opacity-80">HAPPENING NOW</p>
              <p className="mt-1 text-lg font-bold">Silent study hall</p>
              <p className="text-sm opacity-90">4 people focusing · 32 min left</p>
            </div>
            {[
              { e: "🏃", t: "Beginner 5K, no one left behind", m: "Tomorrow · 07:30 · Eindhoven", c: "bg-move-soft" },
              { e: "🧹", t: "Sunday reset: 30-minute tidy", m: "Today · 17:00 · Virtual", c: "bg-life-soft" },
              { e: "🎨", t: "Draw-along, any skill", m: "Thu · 19:00 · Virtual", c: "bg-explore-soft" },
            ].map((x) => (
              <div key={x.t} className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3">
                <span className={`flex size-10 items-center justify-center rounded-xl text-xl ${x.c}`}>{x.e}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{x.t}</p>
                  <p className="text-xs text-muted">{x.m}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Whatever it is, do it with someone.</h2>
          <p className="mt-2 max-w-2xl text-muted">From your first 5K to finally cleaning the kitchen. Along is for anyone who wants company, motivation or a bit of accountability.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => {
              const s = PILLAR_STYLE[c.id];
              return (
                <div key={c.id} className={`rounded-3xl p-6 ${s.bg}`}>
                  <span className="text-4xl" aria-hidden>{s.emoji}</span>
                  <h3 className={`mt-4 text-xl font-bold ${s.text}`}>{c.label}</h3>
                  <p className="mt-2 text-sm text-ink/80">{c.examples}.</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formats */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Three ways to join in</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FORMATS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-3xl border border-line bg-surface p-6">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Icon className="size-5" aria-hidden /></span>
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white">{s.n}</span>
                <div>
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safety */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 rounded-[36px] bg-brand p-8 text-brand-ink md:grid-cols-2 md:p-12">
          <div>
            <ShieldCheck className="size-10" aria-hidden />
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight">Safe by design</h2>
            <p className="mt-3 opacity-90">Meeting new people should feel good. That&apos;s why safety is built in from the start, not added later.</p>
          </div>
          <ul className="space-y-3 text-[15px]">
            {[
              [MapPin, "In-person activities meet only in public places"],
              [Lock, "Only your city or neighbourhood is shown. Never your address or live location"],
              [Globe2, "Camera is always optional in virtual sessions"],
              [Users, "Verified profiles, plus block and report on every person and activity"],
            ].map(([Icon, text], i) => {
              const I = Icon as typeof MapPin;
              return (
                <li key={i} className="flex gap-3"><I className="mt-0.5 size-5 shrink-0" aria-hidden />{text as string}</li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 pb-20 text-center sm:px-6">
        <h2 className="font-display text-4xl font-semibold tracking-tight">Find someone to do it with. Whatever it is.</h2>
        <Link href="/onboarding" className="mt-8 inline-flex h-13 items-center gap-2 rounded-full bg-accent px-7 font-semibold text-white hover:brightness-105">
          Get started, it&apos;s free <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        <Logo className="text-base text-ink" /> · A prototype for everyday body doubling
      </footer>
    </div>
  );
}
