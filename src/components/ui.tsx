"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { CategoryId } from "@/lib/types";
import type { User } from "@/lib/types";
import { BadgeCheck } from "lucide-react";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-brand-ink hover:brightness-110",
  accent: "bg-accent text-white hover:brightness-105",
  secondary: "bg-surface text-ink border border-line hover:bg-surface-2",
  ghost: "text-ink hover:bg-surface-2",
  danger: "bg-surface text-danger border border-line hover:bg-surface-2",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none";
const sizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-6 text-base" };

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: keyof typeof sizes }) {
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: keyof typeof sizes }) {
  return <Link className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-3xl border border-line bg-surface", className)} {...props} />;
}

export function Chip({
  active,
  className,
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-95",
        active ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-ink hover:bg-surface-2",
        className,
      )}
      {...props}
    />
  );
}

export const CAT_STYLE: Record<CategoryId, { text: string; bg: string; solid: string }> = {
  move: { text: "text-move", bg: "bg-move-soft", solid: "bg-move" },
  focus: { text: "text-focus", bg: "bg-focus-soft", solid: "bg-focus" },
  life: { text: "text-life", bg: "bg-life-soft", solid: "bg-life" },
  explore: { text: "text-explore", bg: "bg-explore-soft", solid: "bg-explore" },
};

export function Avatar({ user, size = 36, ring }: { user: Pick<User, "name" | "avatarColor">; size?: number; ring?: boolean }) {
  return (
    <span
      title={user.name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold text-white",
        ring && "ring-2 ring-surface",
      )}
      style={{ width: size, height: size, background: user.avatarColor, fontSize: size * 0.4 }}
    >
      {user.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AvatarStack({ users, max = 4, size = 28 }: { users: User[]; max?: number; size?: number }) {
  const shown = users.slice(0, max);
  return (
    <span className="flex items-center">
      {shown.map((u, i) => (
        <span key={u.id} style={{ marginLeft: i ? -size * 0.3 : 0 }}>
          <Avatar user={u} size={size} ring />
        </span>
      ))}
      {users.length > max && (
        <span className="ml-1.5 text-xs font-semibold text-muted">+{users.length - max}</span>
      )}
    </span>
  );
}

export function Verified({ className }: { className?: string }) {
  return <BadgeCheck aria-label="Verified" className={cn("size-4 text-brand", className)} />;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-lg font-bold tracking-tight">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, back, right }: { title: ReactNode; subtitle?: ReactNode; back?: ReactNode; right?: ReactNode }) {
  return (
    <header className="mb-5 pt-2">
      {back}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: ReactNode; error?: string | null }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-sm text-danger">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-sm text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export const inputCls =
  // 16px text: anything smaller makes iOS zoom in when the field is focused.
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none";

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-surface-2 text-muted">{icon}</div>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}
