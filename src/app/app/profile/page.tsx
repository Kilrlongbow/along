"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, MapPin, RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { FORMATS, REASONS, TIME_SLOTS, typeById } from "@/data/catalog";
import { ThemeToggle } from "@/components/shell";
import { Sheet } from "@/components/safety";
import { Avatar, Button, Card, PageHeader, SectionTitle } from "@/components/ui";
import { meAsUser, userById } from "@/lib/repo";
import { useAlong } from "@/lib/store";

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
          <p className="text-xl font-bold">{me.name}</p>
          <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" aria-hidden />{profile.neighbourhood ? `${profile.neighbourhood}, ` : ""}{profile.city}</p>
          <p className="mt-1 text-xs font-medium text-muted">Not yet verified · <span className="text-brand">Verify with ID (coming soon)</span></p>
        </div>
      </Card>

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
