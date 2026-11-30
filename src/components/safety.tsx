"use client";

import { useState } from "react";
import { Flag, ShieldCheck, X } from "lucide-react";
import { Button, cn } from "./ui";

export const SAFETY_RULES = [
  { title: "Meet in public places", body: "In-person activities only happen at public spots like parks, cafés, libraries and sports centres. Never at someone's home." },
  { title: "Your location stays approximate", body: "Others only see your city or neighbourhood. Along never shares your address or live location." },
  { title: "Camera is always optional", body: "Virtual sessions work with audio or just a shared timer. You decide what you share." },
  { title: "Tell someone where you're going", body: "For a first meetup, let a friend know where and when. Leave whenever you feel uncomfortable." },
  { title: "Keep it about the activity", body: "Along is for doing things together, not dating. Unwanted flirting or romantic pressure can be reported, and leads to removal." },
  { title: "Block and report anytime", body: "One tap hides someone from you completely. Reports are reviewed by people, not just bots." },
];

export function SafetyNotice({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex gap-3 rounded-2xl bg-brand-soft p-3.5 text-sm", className)}>
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
      <div>{children ?? "Meet in a public place. Your exact location is never shared."}</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="animate-pop relative max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
        <div aria-hidden className="mx-auto -mt-2 mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="-mr-2 rounded-full p-2.5 hover:bg-surface-2">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const REPORT_REASONS = ["Inappropriate behaviour", "Made me feel unsafe", "Spam or scam", "Fake profile", "Something else"];

/** Report + optional block, without browser dialogs. */
export function ReportSheet({
  open,
  onClose,
  targetName,
  onSubmit,
  canBlock,
}: {
  open: boolean;
  onClose: () => void;
  targetName: string;
  onSubmit: (reason: string, block: boolean) => void;
  canBlock: boolean;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [block, setBlock] = useState(true);
  const [done, setDone] = useState(false);

  function close() {
    setDone(false);
    onClose();
  }

  return (
    <Sheet open={open} onClose={close} title={done ? "Thanks for telling us" : `Report ${targetName}`}>
      {done ? (
        <div className="space-y-4">
          <p className="text-muted">
            We&apos;ve hidden this from you. Our team reviews every report.
            {block && canBlock && ` ${targetName} can no longer see or contact you.`}
          </p>
          <Button className="w-full" onClick={close}>Done</Button>
        </div>
      ) : (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="sr-only">Reason</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 py-3 has-[:checked]:border-brand">
                <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-[var(--brand)]" />
                {r}
              </label>
            ))}
          </fieldset>
          {canBlock && (
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} className="size-4 accent-[var(--brand)]" />
              Also block {targetName}
            </label>
          )}
          <Button
            variant="accent"
            className="w-full"
            onClick={() => {
              onSubmit(reason, block && canBlock);
              setDone(true);
            }}
          >
            <Flag className="size-4" aria-hidden /> Send report
          </Button>
        </div>
      )}
    </Sheet>
  );
}
