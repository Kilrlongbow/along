"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** People moved: matches and partners live in Matches, groups in Activities. */
export default function PeopleRedirect() {
  const router = useRouter();
  useEffect(() => router.replace("/app/matches"), [router]);
  return null;
}
