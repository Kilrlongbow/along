"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Ban, Camera, Flag, Lock, MapPin, MessageCircle } from "lucide-react";
import { SAFETY_RULES } from "@/components/safety";
import { Card, PageHeader } from "@/components/ui";

const ICONS = [MapPin, Lock, Camera, MessageCircle, Ban];

export default function SafetyPage() {
  const router = useRouter();
  return (
    <div>
      <button onClick={() => router.back()} className="-ml-2 mb-1 rounded-full p-2 hover:bg-surface-2" aria-label="Back">
        <ArrowLeft className="size-5" />
      </button>
      <PageHeader title="Safety on Along" subtitle="Doing things together should feel good. Here's how we look after each other." />
      <ul className="space-y-3">
        {SAFETY_RULES.map((r, i) => {
          const Icon = ICONS[i] ?? Flag;
          return (
            <li key={r.title}>
              <Card className="flex gap-4 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Icon className="size-5" aria-hidden /></span>
                <div>
                  <p className="font-bold">{r.title}</p>
                  <p className="mt-1 text-sm text-muted">{r.body}</p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Card className="mt-6 bg-accent-soft p-4 text-sm">
        <p className="font-bold">In an emergency, call 112.</p>
        <p className="mt-1 text-muted">Along is not an emergency service. To report something after a meetup, use Report on the person&apos;s profile or the activity page.</p>
      </Card>
    </div>
  );
}
