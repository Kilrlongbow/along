"use client";

import { CalendarPlus, ShieldCheck } from "lucide-react";
import { typeById } from "@/data/catalog";
import type { MatchConn, User } from "@/lib/types";
import { Avatar, Button, ButtonLink, CAT_STYLE, cn } from "../ui";

/** "You have a running match!" A match is the start of a plan, not just a notification. */
export function MatchScreen({ match, me, them, onClose }: { match: MatchConn; me: User; them: User; onClose: () => void }) {
  const t = typeById(match.typeId);
  const cat = CAT_STYLE[t.category];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={`New ${t.label} match`}>
      <button aria-label="Close" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="animate-pop relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[32px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-[32px]">
        <div className={cn("px-6 pb-6 pt-8 text-center", cat.bg)}>
          <div className="flex items-center justify-center">
            <Avatar user={me} size={72} ring />
            <span aria-hidden className="z-10 -mx-3 flex size-12 items-center justify-center rounded-full bg-surface text-2xl shadow-md">{t.emoji}</span>
            <Avatar user={them} size={72} ring />
          </div>
          <h2 className="mt-4 font-display text-[28px] font-semibold leading-tight">
            You have a {t.label.toLowerCase()} match!
          </h2>
          <p className="mt-1 text-[15px] text-muted">You and {them.name} both want to do this together.</p>
        </div>
        <div className="space-y-4 p-6">
          {match.reasons.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-1.5">
              {match.reasons.map((r) => <li key={r} className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold">{r}</li>)}
            </ul>
          )}
          <div className="rounded-2xl border border-line p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Suggested first activity</p>
            <p className="mt-1 font-semibold">{match.suggestedPlan}</p>
          </div>
          <p className="flex gap-2 text-sm text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            For a first meetup, pick a public place and tell a friend where you&apos;re going.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={onClose}>Keep swiping</Button>
            <ButtonLink href={`/app/messages/${match.id}?plan=1`} variant="accent" className="flex-1">
              <CalendarPlus className="size-4" aria-hidden /> Plan it
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
