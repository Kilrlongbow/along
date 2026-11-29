"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Ban, Flag, Handshake, MapPin, MessageCircle, UserMinus, UserPlus } from "lucide-react";
import { FORMATS, LEVELS, REASONS, typeById } from "@/data/catalog";
import { ActivityCard } from "@/components/activity";
import { ReportSheet } from "@/components/safety";
import { Avatar, Button, ButtonLink, Empty, SectionTitle, Verified } from "@/components/ui";
import { compatibility } from "@/lib/matching";
import { meAsUser, visibleActivities } from "@/lib/repo";
import { MatchScreen } from "@/components/swipe/MatchSheet";
import type { MatchConn } from "@/lib/types";
import { useAlong } from "@/lib/store";

export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const state = useAlong();
  const { friendIds, toggleFriend, block, report, swipe, profile } = state;
  const [reportOpen, setReportOpen] = useState(false);
  const [newMatch, setNewMatch] = useState<MatchConn | null>(null);
  const u = state.users.find((x) => x.id === id);

  if (!u || (state.blockedIds.includes(u.id) && !reportOpen)) {
    return (
      <div className="pt-10">
        <Empty icon={<Ban className="size-5" />} title="This profile isn't available">
          <div className="mt-4"><ButtonLink href="/app/matches" variant="secondary" size="sm">Back to Matches</ButtonLink></div>
        </Empty>
      </div>
    );
  }

  const friend = friendIds.includes(u.id);
  const fit = compatibility(profile, u);
  const existing = state.matches.find((m) => m.userId === u.id);
  const liked = state.swipes.some((w) => w.targetType === "user" && w.targetId === u.id && w.dir === "right");
  const hosting = visibleActivities(state).filter((a) => a.hostId === u.id);

  return (
    <div>
      <button onClick={() => router.back()} className="-ml-2 mb-3 rounded-full p-2 hover:bg-surface-2" aria-label="Back">
        <ArrowLeft className="size-5" />
      </button>
      <div className="flex flex-col items-center text-center">
        <Avatar user={u} size={88} />
        <h1 className="mt-3 flex items-center gap-1.5 font-display text-3xl font-semibold">{u.name}, {u.age} {u.verified && <Verified className="size-5" />}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" aria-hidden />{u.neighbourhood ? `${u.neighbourhood}, ` : ""}{u.city} · approximate</p>
        <p className="mt-3 max-w-sm text-[15px]">{u.bio}</p>
        <p className="mt-2 text-sm text-muted">{fit.score}% fit · {u.sessionsCompleted} sessions together with others</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {existing ? (
            <ButtonLink href={`/app/messages/${existing.id}`} variant="accent"><MessageCircle className="size-4" aria-hidden /> Message</ButtonLink>
          ) : (
            <Button
              variant="accent"
              disabled={liked}
              onClick={() => { const m = swipe("user", u.id, "right"); if (m) setNewMatch(m); }}
            >
              <Handshake className="size-4" aria-hidden /> {liked ? "Request sent" : "Let's do something"}
            </Button>
          )}
          <Button variant="secondary" onClick={() => toggleFriend(u.id)}>
            {friend ? <><UserMinus className="size-4" aria-hidden /> Remove partner</> : <><UserPlus className="size-4" aria-hidden /> Add as partner</>}
          </Button>
        </div>
      </div>

      {u.lookingFor.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Currently looking for</h2>
          <ul className="space-y-2">
            {u.lookingFor.map((l) => (
              <li key={l.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
                <span aria-hidden className="text-xl">{typeById(l.typeId).emoji}</span>
                <span>
                  <span className="block font-semibold">{l.text}</span>
                  <span className="block text-xs text-muted">
                    {LEVELS.find((x) => x.id === l.level)?.label} · {FORMATS.find((f) => f.id === l.format)?.short}{l.slot ? ` · ${l.slot}s` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
        <Button variant="danger" size="sm" onClick={() => { block(u.id); router.push("/app/matches"); }}><Ban className="size-4" aria-hidden /> Block</Button>
      </div>

      {newMatch && <MatchScreen match={newMatch} me={meAsUser(state)} them={u} onClose={() => setNewMatch(null)} />}

      <ReportSheet
        open={reportOpen}
        onClose={() => {
          setReportOpen(false);
          if (useAlong.getState().blockedIds.includes(u.id)) router.push("/app/matches");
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
