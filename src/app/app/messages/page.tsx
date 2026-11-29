"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { typeById } from "@/data/catalog";
import { Avatar, ButtonLink, Empty, PageHeader, cn } from "@/components/ui";
import { ME, lastMessage, unreadCount, visibleMatches } from "@/lib/repo";
import { useAlong } from "@/lib/store";

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  if (m < 60 * 24) return `${Math.round(m / 60)}h`;
  return `${Math.round(m / 1440)}d`;
}

export default function MessagesPage() {
  const state = useAlong();
  const threads = visibleMatches(state)
    .map((m) => ({ m, last: lastMessage(state, m.id) }))
    .sort((a, b) => (b.last?.at ?? b.m.createdAt).localeCompare(a.last?.at ?? a.m.createdAt));

  return (
    <div>
      <PageHeader title="Messages" subtitle="Plan things with your matches." />
      {threads.length === 0 ? (
        <Empty icon={<MessageCircle className="size-5" />} title="No conversations yet">
          Match with someone in Discover to start planning.
          <div className="mt-4"><ButtonLink href="/app" size="sm">Discover people</ButtonLink></div>
        </Empty>
      ) : (
        <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
          {threads.map(({ m, last }) => {
            const unread = unreadCount(state, m.id);
            const t = typeById(m.typeId);
            const preview = !last
              ? `New ${t.label.toLowerCase()} match · say hi`
              : last.kind === "invite"
                ? `${last.from === ME ? "You" : m.user.name} sent a plan`
                : `${last.from === ME ? "You: " : ""}${last.text}`;
            return (
              <li key={m.id}>
                <Link href={`/app/messages/${m.id}`} className="flex items-center gap-3 p-4">
                  <span className="relative">
                    <Avatar user={m.user} size={48} />
                    <span aria-hidden className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-surface text-sm shadow">{t.emoji}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline justify-between gap-2">
                      <span className="font-bold">{m.user.name}</span>
                      <span className="text-xs text-muted">{ago(last?.at ?? m.createdAt)}</span>
                    </p>
                    <p className={cn("truncate text-sm", unread || !last ? "font-semibold text-ink" : "text-muted")}>{preview}</p>
                  </div>
                  {unread > 0 && <span className="flex size-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{unread}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
