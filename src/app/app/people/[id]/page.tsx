"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Ban, Flag, MapPin, UserMinus, UserPlus } from "lucide-react";
import { FORMATS, REASONS, typeById } from "@/data/catalog";
import { ActivityCard } from "@/components/activity";
import { ReportSheet } from "@/components/safety";
import { Avatar, Button, ButtonLink, Empty, SectionTitle, Verified } from "@/components/ui";
import { visibleActivities } from "@/lib/repo";
import { useAlong } from "@/lib/store";

export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const state = useAlong();
  const { friendIds, toggleFriend, block, report } = state;
  const [reportOpen, setReportOpen] = useState(false);
  const u = state.users.find((x) => x.id === id);

  if (!u || (state.blockedIds.includes(u.id) && !reportOpen)) {
    return (
      <div className="pt-10">
        <Empty icon={<Ban className="size-5" />} title="This profile isn't available">
          <div className="mt-4"><ButtonLink href="/app/people" variant="secondary" size="sm">Back to People</ButtonLink></div>
        </Empty>
      </div>
    );
  }

  const friend = friendIds.includes(u.id);
  const hosting = visibleActivities(state).filter((a) => a.hostId === u.id);

  return (
    <div>
      <button onClick={() => router.back()} className="-ml-2 mb-3 rounded-full p-2 hover:bg-surface-2" aria-label="Back">
        <ArrowLeft className="size-5" />
      </button>
      <div className="flex flex-col items-center text-center">
        <Avatar user={u} size={88} />
        <h1 className="mt-3 flex items-center gap-1.5 font-display text-3xl font-semibold">{u.name} {u.verified && <Verified className="size-5" />}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" aria-hidden />{u.neighbourhood ? `${u.neighbourhood}, ` : ""}{u.city} · approximate</p>
        <p className="mt-3 max-w-sm text-[15px]">{u.bio}</p>
        <p className="mt-2 text-sm text-muted">{u.sessionsCompleted} sessions together with others</p>
        <Button className="mt-5" variant={friend ? "secondary" : "primary"} onClick={() => toggleFriend(u.id)}>
          {friend ? <><UserMinus className="size-4" aria-hidden /> Remove partner</> : <><UserPlus className="size-4" aria-hidden /> Add as partner</>}
        </Button>
      </div>

      <section className="mt-8 space-y-4">
        <div>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Likes doing</h2>
          <div className="flex flex-wrap gap-2">
            {u.interests.map((i) => <span key={i} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm">{typeById(i).emoji} {typeById(i).label}</span>)}
          </div>
        </div>
        <div>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Here for</h2>
          <div className="flex flex-wrap gap-2">
            {u.reasons.map((r) => <span key={r} className="rounded-full bg-brand-soft px-3 py-1.5 text-sm">{REASONS.find((x) => x.id === r)?.label}</span>)}
          </div>
        </div>
        <div>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Prefers</h2>
          <p className="text-sm">{u.formats.map((f) => FORMATS.find((x) => x.id === f)?.short).join(" · ")} · {u.availability.join(", ")}</p>
        </div>
      </section>

      {hosting.length > 0 && (
        <section className="mt-8">
          <SectionTitle>Hosting</SectionTitle>
          <div className="space-y-3">{hosting.map((a) => <ActivityCard key={a.id} activity={a} compact />)}</div>
        </section>
      )}

      <div className="mt-10 flex gap-2 border-t border-line pt-5">
        <Button variant="danger" size="sm" onClick={() => setReportOpen(true)}><Flag className="size-4" aria-hidden /> Report</Button>
        <Button variant="danger" size="sm" onClick={() => { block(u.id); router.push("/app/people"); }}><Ban className="size-4" aria-hidden /> Block</Button>
      </div>

      <ReportSheet
        open={reportOpen}
        onClose={() => {
          setReportOpen(false);
          if (useAlong.getState().blockedIds.includes(u.id)) router.push("/app/people");
        }}
        targetName={u.name}
        canBlock
        onSubmit={(reason, alsoBlock) => {
          report("user", u.id, reason);
          if (alsoBlock) block(u.id);
        }}
      />
    </div>
  );
}
