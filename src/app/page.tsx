import Link from "next/link";
import { ArrowRight, Globe2, Handshake, Lock, MapPin, ShieldCheck, Sparkles, Target, Users, X } from "lucide-react";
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
  { n: "1", title: "Say what you want to do", body: "Pick your activities, when you're free, and what you're looking for right now: a gym partner, a study buddy, a Saturday run." },
  { n: "2", title: "Swipe to connect", body: "Swipe through people and activities. Swipe right on someone for a specific activity. When they do too, it's a match." },
  { n: "3", title: "Plan it and do it", body: "Every match comes with a suggested first activity. Send a plan, meet in a public place or online, and keep it going." },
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
            <Sparkles className="size-4" aria-hidden /> Not dating. Doing things together.
          </p>
          <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            Find your people. <em className="text-brand">Do more together.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Swipe to find people who share your interests, discover activities nearby or online, and turn a match into a plan. Run, study, train, explore: whatever it is, with someone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/onboarding" className="inline-flex h-13 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-brand-ink hover:brightness-110">
              Start swiping <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/app" className="inline-flex h-13 items-center rounded-full border border-line bg-surface px-6 font-semibold hover:bg-surface-2">
              Browse activities
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">Free to use. 18+. Safety and messaging are never behind a paywall.</p>
        </div>

        {/* Phone preview */}
        <div className="relative mx-auto w-full max-w-[340px]" aria-hidden>
          <div className="animate-breathe absolute -inset-6 -z-10 rounded-[48px] bg-brand-soft blur-2xl" />
          <div className="rounded-[40px] border border-line bg-surface p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between px-1">
              <Logo className="text-lg" />
              <span className="size-8 rounded-full bg-[#1F6F5C]" />
            </div>
            <div className="relative h-[380px]">
              <div className="absolute inset-x-3 top-3 h-full rounded-3xl border border-line bg-surface-2" />
              <div className="absolute inset-0 rotate-[-3deg] overflow-hidden rounded-3xl border border-line bg-surface shadow-xl">
                <div className="flex h-36 items-end gap-3 bg-move-soft p-4">
                  <span className="flex size-14 items-center justify-center rounded-full bg-[#F97366] text-xl font-bold text-white ring-2 ring-white">S</span>
                  <div>
                    <p className="font-display text-xl font-semibold">Sam, 29</p>
                    <p className="text-xs text-muted">Strijp, Eindhoven</p>
                  </div>
                  <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-xs font-bold text-brand">86% fit</span>
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Currently looking for</p>
                  <p className="rounded-2xl border border-accent bg-accent-soft px-3 py-2 text-sm font-semibold">🏃 Run 5 km on Saturday mornings</p>
                  <p className="rounded-2xl border border-line px-3 py-2 text-sm font-semibold">🍳 Swap healthy recipes</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold">Both into running</span>
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold">Free mornings too</span>
                  </div>
                </div>
                <span className="absolute left-4 top-4 -rotate-12 rounded-xl border-4 border-accent bg-white/80 px-2 text-lg font-black uppercase text-accent">Let&apos;s go</span>
              </div>
            </div>
            <div className="mt-6 flex justify-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-full border border-line bg-surface text-muted shadow"><X className="size-5" /></span>
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-white shadow"><Handshake className="size-5" /></span>
            </div>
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
              [Users, "18+ only, verified profiles, plus block and report on every person, chat and activity"],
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
        <h2 className="font-display text-4xl font-semibold tracking-tight">The swipe is how you meet. The activity is the point.</h2>
        <Link href="/onboarding" className="mt-8 inline-flex h-13 items-center gap-2 rounded-full bg-accent px-7 font-semibold text-white hover:brightness-105">
          Get started, it&apos;s free <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        <Logo className="text-base text-ink" /> · Find your people. Do more together.
      </footer>
    </div>
  );
}
