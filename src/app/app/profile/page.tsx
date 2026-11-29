"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, MapPin, Plus, RotateCcw, ShieldCheck, SlidersHorizontal, Trash2 } from "lucide-react";
import { FORMATS, LEVELS, REASONS, TIME_SLOTS, typeById } from "@/data/catalog";
import { ThemeToggle } from "@/components/shell";
import { Sheet } from "@/components/safety";
import { Avatar, Button, Card, Chip, PageHeader, SectionTitle, cn, inputCls } from "@/components/ui";
import { meAsUser, userById } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { Format, Gender, GroupPref, Profile, TimeSlot } from "@/lib/types";

export default function ProfilePage() {
  const state = useAlong();
  const { profile, updateProfile, blockedIds, unblock, resetDemo } = state;
  const router = useRouter();
  const me = meAsUser(state);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div>
      <PageHeader title="Profile" />
      <Card className="flex items-center gap-4 p-4">
        <Avatar user={me} size={60} />
        <div>
          <p className="text-xl font-bold">{me.name}{profile.age ? `, ${profile.age}` : ""}</p>
          <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" aria-hidden />{profile.neighbourhood ? `${profile.neighbourhood}, ` : ""}{profile.city}</p>
          <p className="mt-1 text-xs font-medium text-muted">Not yet verified · <span className="text-brand">Verify with ID (coming soon)</span></p>
        </div>
      </Card>

      <section className="mt-6">
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">Short intro</span>
          <textarea
            className={cn(inputCls, "mt-1 min-h-20 resize-none")}
            maxLength={140}
            value={profile.bio}
            onChange={(e) => updateProfile({ bio: e.target.value })}
            placeholder="e.g. Getting back into running. Slow and steady, coffee after."
          />
        </label>
      </section>

      <LookingForEditor profile={profile} onChange={(lookingFor) => updateProfile({ lookingFor })} />

      <section className="mt-6 space-y-4">
        <Info label="Interests">{profile.interests.map((i) => `${typeById(i).emoji} ${typeById(i).label}`).join("  ·  ") || "None yet"}</Info>
        <Info label="Here for">{profile.reasons.map((r) => REASONS.find((x) => x.id === r)?.label).join(", ") || "None yet"}</Info>
        <Info label="Formats">{profile.formats.map((f) => FORMATS.find((x) => x.id === f)?.short).join(", ")}</Info>
        <Info label="Usually free">{profile.availability.map((a) => TIME_SLOTS.find((x) => x.id === a)?.label).join(", ")}</Info>
        <Link href="/onboarding" className="flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 font-semibold">
          <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" aria-hidden /> Edit interests & preferences</span>
          <ChevronRight className="size-4 text-muted" aria-hidden />
        </Link>
      </section>

      <section className="mt-8">
        <SectionTitle>How you like to meet</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {GROUP_PREFS.map((g) => (
            <Chip
              key={g.id}
              active={profile.groupPref.includes(g.id)}
              onClick={() => updateProfile({ groupPref: toggle(profile.groupPref, g.id) })}
            >
              {g.label}
            </Chip>
          ))}
        </div>
      </section>

      <section id="match-prefs" className="mt-8 scroll-mt-4">
        <SectionTitle>Match preferences</SectionTitle>
        <p className="-mt-1 mb-3 text-sm text-muted">Optional. By default you can match with everyone 18+.</p>
        <Card className="space-y-4 p-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Show me</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={!profile.matchPrefs.genders?.length} onClick={() => updateProfile({ matchPrefs: { ...profile.matchPrefs, genders: [] } })}>Everyone</Chip>
              {GENDERS.map((g) => (
                <Chip
                  key={g.id}
                  active={!!profile.matchPrefs.genders?.includes(g.id)}
                  onClick={() => updateProfile({ matchPrefs: { ...profile.matchPrefs, genders: toggle(profile.matchPrefs.genders ?? [], g.id) } })}
                >
                  {g.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <AgeInput label="Age from" value={profile.matchPrefs.ageMin} onChange={(ageMin) => updateProfile({ matchPrefs: { ...profile.matchPrefs, ageMin } })} />
            <AgeInput label="Age to" value={profile.matchPrefs.ageMax} onChange={(ageMax) => updateProfile({ matchPrefs: { ...profile.matchPrefs, ageMax } })} />
          </div>
          <label className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold">Only people in {profile.city}</span>
            <input
              type="checkbox"
              className="size-5 accent-[var(--brand)]"
              checked={!!profile.matchPrefs.sameCityOnly}
              onChange={(e) => updateProfile({ matchPrefs: { ...profile.matchPrefs, sameCityOnly: e.target.checked } })}
            />
          </label>
        </Card>
      </section>

      <section className="mt-8">
        <SectionTitle>Privacy & safety</SectionTitle>
        <Card className="divide-y divide-line">
          <label className="flex items-start justify-between gap-4 p-4">
            <span>
              <span className="block font-semibold">Show my neighbourhood</span>
              <span className="block text-sm text-muted">Others see only your city when this is off. Your address is never collected.</span>
            </span>
            <input type="checkbox" className="mt-1 size-5 accent-[var(--brand)]" checked={profile.shareApproxLocation} onChange={(e) => updateProfile({ shareApproxLocation: e.target.checked })} />
          </label>
          <Link href="/app/safety" className="flex items-center justify-between p-4 font-semibold">
            <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand" aria-hidden /> Safety guidelines</span>
            <ChevronRight className="size-4 text-muted" aria-hidden />
          </Link>
          <div className="p-4">
            <p className="font-semibold">Blocked people</p>
            {blockedIds.length === 0 ? (
              <p className="text-sm text-muted">You haven&apos;t blocked anyone.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {blockedIds.map((id) => {
                  const u = userById(state, id);
                  return (
                    <li key={id} className="flex items-center gap-3">
                      {u && <Avatar user={u} size={28} />}
                      <span className="flex-1 text-sm font-medium">{u?.name ?? "Unknown"}</span>
                      <Button size="sm" variant="secondary" onClick={() => unblock(id)}>Unblock</Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
      </section>

      <section className="mt-8">
        <SectionTitle>Appearance</SectionTitle>
        <ThemeToggle />
      </section>

      <section className="mt-8">
        <Button variant="secondary" className="w-full" onClick={() => setResetOpen(true)}>
          <RotateCcw className="size-4" aria-hidden /> Reset demo data
        </Button>
        <p className="mt-2 text-center text-xs text-muted">Prototype: all data is stored only in this browser.</p>
      </section>

      <Sheet open={resetOpen} onClose={() => setResetOpen(false)} title="Reset the demo?">
        <p className="text-muted">This clears your profile, sessions and check-ins and restores the sample data. You&apos;ll go through onboarding again.</p>
        <div className="mt-5 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button variant="accent" className="flex-1" onClick={() => { resetDemo(); router.push("/"); }}>Reset</Button>
        </div>
      </Sheet>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-[15px]">{children}</p>
    </div>
  );
}

const GENDERS: { id: Gender; label: string }[] = [
  { id: "woman", label: "Women" },
  { id: "man", label: "Men" },
  { id: "non-binary", label: "Non-binary people" },
];

const GROUP_PREFS: { id: GroupPref; label: string }[] = [
  { id: "one-to-one", label: "1-to-1 partners" },
  { id: "small-group", label: "Small groups (3–6)" },
  { id: "open", label: "Open community activities" },
];

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function AgeInput({ label, value, onChange }: { label: string; value?: number; onChange: (v?: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <input
        className={inputCls}
        inputMode="numeric"
        placeholder="Any"
        value={value ?? ""}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, "").slice(0, 3));
          onChange(n || undefined);
        }}
      />
    </label>
  );
}

/** "Currently looking for": the concrete things you want to do, shown first on your card. */
function LookingForEditor({ profile, onChange }: { profile: Profile; onChange: (l: Profile["lookingFor"]) => void }) {
  const [typeId, setTypeId] = useState(profile.interests[0] ?? "");
  const [text, setText] = useState("");
  const [format, setFormat] = useState<Format>(profile.formats[0] ?? "virtual");
  const [slot, setSlot] = useState<TimeSlot | "">(profile.availability[0] ?? "");
  const full = profile.lookingFor.length >= 3;

  return (
    <section className="mt-6">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">Currently looking for</p>
      <ul className="mt-2 space-y-2">
        {profile.lookingFor.map((l) => (
          <li key={l.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
            <span aria-hidden className="text-xl">{typeById(l.typeId).emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{l.text}</span>
              <span className="block text-xs text-muted">
                {LEVELS.find((x) => x.id === l.level)?.label} · {FORMATS.find((f) => f.id === l.format)?.short}{l.slot ? ` · ${l.slot}s` : ""}
              </span>
            </span>
            <button aria-label={`Remove ${l.text}`} onClick={() => onChange(profile.lookingFor.filter((x) => x.id !== l.id))} className="rounded-full p-1.5 text-muted hover:bg-surface-2 hover:text-danger">
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {!full && profile.interests.length > 0 && (
        <form
          className="mt-2 space-y-2 rounded-2xl border border-dashed border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim() || !typeId) return;
            onChange([
              ...profile.lookingFor,
              { id: `me-l${Date.now().toString(36)}`, typeId, text: text.trim(), level: profile.level, format, slot: slot || undefined },
            ]);
            setText("");
          }}
        >
          <input className={inputCls} value={text} onChange={(e) => setText(e.target.value)} maxLength={60} placeholder="e.g. Looking for a tennis partner" aria-label="What are you looking for?" />
          <div className="grid grid-cols-3 gap-2">
            <select className={cn(inputCls, "px-2 text-sm")} value={typeId} onChange={(e) => setTypeId(e.target.value)} aria-label="Activity">
              {profile.interests.map((i) => <option key={i} value={i}>{typeById(i).emoji} {typeById(i).label}</option>)}
            </select>
            <select className={cn(inputCls, "px-2 text-sm")} value={format} onChange={(e) => setFormat(e.target.value as Format)} aria-label="Format">
              {FORMATS.map((f) => <option key={f.id} value={f.id}>{f.short}</option>)}
            </select>
            <select className={cn(inputCls, "px-2 text-sm")} value={slot} onChange={(e) => setSlot(e.target.value as TimeSlot | "")} aria-label="When">
              <option value="">Any time</option>
              {TIME_SLOTS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <Button type="submit" size="sm" variant="secondary" disabled={!text.trim()}><Plus className="size-4" aria-hidden /> Add</Button>
        </form>
      )}
    </section>
  );
}
