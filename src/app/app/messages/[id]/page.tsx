"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Ban, CalendarPlus, Ellipsis, Flag, MessageCircle, Plus, Send, UserRound, UserX } from "lucide-react";
import { typeById } from "@/data/catalog";
import { ActivityCard } from "@/components/activity";
import { ReportSheet, SafetyNotice, Sheet } from "@/components/safety";
import { Avatar, Button, ButtonLink, Empty, cn, inputCls } from "@/components/ui";
import { ME, isJoined, messagesFor, nextOccurrence, visibleActivities, visibleMatches } from "@/lib/repo";
import { useAlong } from "@/lib/store";

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const state = useAlong();
  const { sendMessage, sendInvite, markRead, unmatch, block, report } = state;
  const [text, setText] = useState("");
  const [planOpen, setPlanOpen] = useState(params.get("plan") === "1");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const match = visibleMatches(state).find((m) => m.id === id);
  const messages = messagesFor(state, id);

  // Depend on the id, not the match object: visibleMatches builds new objects every render.
  const matchId = match?.id;
  useEffect(() => {
    if (matchId) markRead(matchId);
    endRef.current?.scrollIntoView({ block: "end" });
  }, [matchId, messages.length, markRead]);

  if (!match) {
    return (
      <div className="pt-10">
        <Empty icon={<MessageCircle className="size-5" />} title="This conversation isn't available">
          <div className="mt-4"><ButtonLink href="/app/messages" variant="secondary" size="sm">Back to Messages</ButtonLink></div>
        </Empty>
      </div>
    );
  }

  const u = match.user;
  const t = typeById(match.typeId);
  const mineCount = messages.filter((m) => m.from === ME).length;
  const starters = [
    `Hey ${u.name}! ${match.suggestedPlan.split(" · ")[0]} works for me. You?`,
    `Want to ${t.goalSuggestions[0].toLowerCase()} together?`,
    `What's your usual level for ${t.label.toLowerCase()}?`,
  ];
  // Plans to offer: activities of this type first, ones I'm in, soonest first.
  const now = new Date();
  const plans = visibleActivities(state)
    .filter((a) => a.format !== "async" && nextOccurrence(a, now) > now)
    .filter((a) => a.typeId === match.typeId || isJoined(a))
    .sort((a, b) => Number(b.typeId === match.typeId) - Number(a.typeId === match.typeId) || nextOccurrence(a, now).getTime() - nextOccurrence(b, now).getTime())
    .slice(0, 4);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim()) return;
    sendMessage(match!.id, text);
    setText("");
  }

  return (
    <div className="pb-20">
      <header className="sticky top-0 z-20 -mx-4 mb-3 flex items-center gap-2 border-b border-line bg-bg/95 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur">
        <button onClick={() => router.push("/app/messages")} className="rounded-full p-2.5 hover:bg-surface-2" aria-label="Back">
          <ArrowLeft className="size-5" />
        </button>
        <Link href={`/app/people/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar user={u} size={40} />
          <span className="min-w-0">
            <span className="block truncate font-bold">{u.name}</span>
            <span className="block truncate text-xs text-muted">{t.emoji} {t.label} match</span>
          </span>
        </Link>
        <button onClick={() => setPlanOpen(true)} aria-label="Plan an activity" className="rounded-full p-2.5 text-accent hover:bg-surface-2">
          <CalendarPlus className="size-5" />
        </button>
        <button onClick={() => setMenuOpen(true)} aria-label="More options" className="rounded-full p-2.5 hover:bg-surface-2">
          <Ellipsis className="size-5" />
        </button>
      </header>

      <SafetyNotice className="mb-4">
        First time meeting {u.name}? Pick a public place, tell a friend, and leave whenever you like. Keep it about the activity.
      </SafetyNotice>

      <div className="mb-4 rounded-2xl border border-line bg-surface p-3 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Suggested first activity</p>
        <p className="mt-0.5 font-semibold">{match.suggestedPlan}</p>
        <Button size="sm" variant="accent" className="mt-2" onClick={() => setPlanOpen(true)}>
          <CalendarPlus className="size-4" aria-hidden /> Send a plan
        </Button>
      </div>

      <ol className="space-y-2" aria-label={`Conversation with ${u.name}`}>
        {messages.map((m) => {
          const mine = m.from === ME;
          if (m.kind === "invite") {
            const a = state.activities.find((x) => x.id === m.activityId);
            if (!a) return null;
            return (
              <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className="w-[85%]">
                  <p className={cn("mb-1 text-xs font-semibold text-muted", mine && "text-right")}>
                    {mine ? "You sent a plan" : `${u.name} invited you`}
                  </p>
                  <ActivityCard activity={a} compact />
                </div>
              </li>
            );
          }
          return (
            <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <p className={cn("max-w-[80%] rounded-3xl px-4 py-2.5 text-[15px]", mine ? "rounded-br-lg bg-brand text-brand-ink" : "rounded-bl-lg bg-surface-2")}>
                {m.text}
              </p>
            </li>
          );
        })}
      </ol>
      <div ref={endRef} />

      {mineCount === 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Start with</p>
          <div className="flex flex-col items-start gap-2">
            {starters.map((s) => (
              <button key={s} onClick={() => sendMessage(match.id, s)} className="min-h-11 rounded-2xl border border-line bg-surface px-3.5 py-2 text-left text-sm hover:bg-surface-2 active:scale-[0.98]">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={submit} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-md gap-2">
          <label className="flex-1">
            <span className="sr-only">Message</span>
            <input className={cn(inputCls, "rounded-full py-2.5")} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message ${u.name}…`} enterKeyHint="send" autoComplete="off" />
          </label>
          <Button type="submit" aria-label="Send" disabled={!text.trim()} className="size-11 shrink-0 px-0"><Send className="size-4" /></Button>
        </div>
      </form>

      <Sheet open={planOpen} onClose={() => setPlanOpen(false)} title={`Plan something with ${u.name}`}>
        <div className="max-h-[55dvh] space-y-2 overflow-y-auto">
          {plans.map((a) => (
            <button
              key={a.id}
              onClick={() => { sendInvite(match.id, a.id); setPlanOpen(false); }}
              className="block w-full text-left"
            >
              <ActivityCard activity={a} compact link={false} />
            </button>
          ))}
          {plans.length === 0 && <p className="text-sm text-muted">No upcoming {t.label.toLowerCase()} activities yet. Create one for the two of you.</p>}
        </div>
        <ButtonLink href={`/app/create?type=${match.typeId}&invite=${match.id}`} variant="secondary" className="mt-4 w-full">
          <Plus className="size-4" aria-hidden /> Create a new {t.label.toLowerCase()} plan
        </ButtonLink>
      </Sheet>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={u.name}>
        <div className="grid gap-2">
          <ButtonLink href={`/app/people/${u.id}`} variant="secondary"><UserRound className="size-4" aria-hidden /> View profile</ButtonLink>
          <Button variant="secondary" onClick={() => { unmatch(match.id); router.push("/app/messages"); }}><UserX className="size-4" aria-hidden /> Unmatch</Button>
          <Button variant="danger" onClick={() => { setMenuOpen(false); setReportOpen(true); }}><Flag className="size-4" aria-hidden /> Report</Button>
          <Button variant="danger" onClick={() => { block(u.id); router.push("/app/messages"); }}><Ban className="size-4" aria-hidden /> Block</Button>
        </div>
      </Sheet>

      <ReportSheet
        open={reportOpen}
        onClose={() => {
          setReportOpen(false);
          if (useAlong.getState().blockedIds.includes(u.id)) router.push("/app/messages");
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
