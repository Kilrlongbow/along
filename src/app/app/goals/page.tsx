"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Target } from "lucide-react";
import { typeById, unitFor } from "@/data/catalog";
import { TypeIcon } from "@/components/activity";
import { Sheet } from "@/components/safety";
import { Avatar, Button, Card, Empty, PageHeader, SectionTitle, inputCls } from "@/components/ui";
import { ME, goalProgress, isJoined, myGoals, userById, visibleActivities } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { Activity } from "@/lib/types";

function timeAgo(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export default function GoalsPage() {
  const state = useAlong();
  const goals = myGoals(state);
  const discover = visibleActivities(state).filter((a) => a.format === "async" && !isJoined(a));
  const [logFor, setLogFor] = useState<Activity | null>(null);

  return (
    <div>
      <PageHeader title="Shared goals" subtitle="Same goal, your own schedule. Check in whenever you've done a bit." />

      {goals.length === 0 ? (
        <Empty icon={<Target className="size-5" />} title="No shared goals yet">Join one below, or create your own.</Empty>
      ) : (
        <div className="space-y-4">
          {goals.map((a) => <GoalCard key={a.id} a={a} onLog={() => setLogFor(a)} />)}
        </div>
      )}

      {discover.length > 0 && (
        <section className="mt-8">
          <SectionTitle>Challenges to join</SectionTitle>
          <div className="space-y-3">
            {discover.map((a) => (
              <Link key={a.id} href={`/app/activity/${a.id}`} className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-4">
                <TypeIcon typeId={a.typeId} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{a.title}</p>
                  <p className="text-sm text-muted">{a.participantIds.length} people · {a.target} {unitFor(a, a.target)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <LogSheet activity={logFor} onClose={() => setLogFor(null)} />
    </div>
  );
}

function GoalCard({ a, onLog }: { a: Activity; onLog: () => void }) {
  const state = useAlong();
  const { items, mine, byUser } = goalProgress(state, a.id);
  const target = a.target ?? 1;
  const pct = Math.min(100, (mine / target) * 100);
  const board = [...byUser.entries()].sort((x, y) => y[1] - x[1]).slice(0, 5);
  const groupDone = [...byUser.values()].filter((v) => v >= target).length;

  return (
    <Card className="p-4">
      <Link href={`/app/activity/${a.id}`} className="flex items-center gap-3">
        <TypeIcon typeId={a.typeId} size={40} />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-snug">{a.title}</p>
          <p className="text-xs text-muted">{a.participantIds.length} people · {groupDone} reached the goal</p>
        </div>
      </Link>

      <div className="mt-4 flex items-end justify-between">
        <p className="text-3xl font-bold tabular-nums">{mine}<span className="text-base font-medium text-muted"> / {target} {unitFor(a, target)}</span></p>
        <Button size="sm" onClick={onLog}><Plus className="size-4" aria-hidden /> Check in</Button>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={mine} aria-valuemin={0} aria-valuemax={target}>
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
      </div>
      {mine >= target && <p className="mt-2 text-sm font-semibold text-ok">Goal reached! 🎉</p>}

      <div className="mt-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Group</p>
        <ul className="space-y-2">
          {board.map(([uid, n]) => {
            const u = userById(state, uid);
            if (!u) return null;
            return (
              <li key={uid} className="flex items-center gap-2 text-sm">
                <Avatar user={u} size={24} />
                <span className="w-16 truncate font-medium">{uid === ME ? "You" : u.name}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (n / target) * 100)}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums text-muted">{n}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {items.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Latest check-ins</p>
          <ul className="space-y-1.5 text-sm">
            {[...items].sort((x, y) => +new Date(y.at) - +new Date(x.at)).slice(0, 3).map((c) => (
              <li key={c.id} className="text-muted">
                <span className="font-semibold text-ink">{c.userId === ME ? "You" : userById(state, c.userId)?.name}</span> +{c.amount} {unitFor(a, c.amount)}
                {c.note && <> · “{c.note}”</>} · {timeAgo(c.at)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function LogSheet({ activity, onClose }: { activity: Activity | null; onClose: () => void }) {
  const logCheckIn = useAlong((s) => s.logCheckIn);
  const [amount, setAmount] = useState(1);
  const [note, setNote] = useState("");
  if (!activity) return null;
  const t = typeById(activity.typeId);
  return (
    <Sheet open onClose={onClose} title={`Check in: ${t.label}`}>
      <div className="flex items-center justify-center gap-6 py-2">
        <button onClick={() => setAmount(Math.max(1, amount - 1))} className="flex size-12 items-center justify-center rounded-full border border-line" aria-label="Less"><Minus className="size-5" /></button>
        <span className="text-center"><span className="block text-4xl font-bold tabular-nums">{amount}</span><span className="text-sm text-muted">{unitFor(activity, amount)}</span></span>
        <button onClick={() => setAmount(amount + 1)} className="flex size-12 items-center justify-center rounded-full border border-line" aria-label="More"><Plus className="size-5" /></button>
      </div>
      <input className={`${inputCls} mt-4`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the group (optional)" />
      <Button className="mt-4 w-full" onClick={() => { logCheckIn(activity.id, amount, note.trim() || undefined); setAmount(1); setNote(""); onClose(); }}>
        Log {amount} {unitFor(activity, amount)}
      </Button>
    </Sheet>
  );
}
