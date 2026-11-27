"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { UploadMode } from "@/lib/uploads";

/** The member logged in, as the header and footer need it (checked again on every page change), and where their files can go. */
export type SessionMember = { id: number; name: string; email: string; phone: string | null; craft: string | null };
type Session = { member: SessionMember | null; uploads: UploadMode; ready: boolean };

const Ctx = createContext<Session>({ member: null, uploads: null, ready: false });

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session>({ member: null, uploads: null, ready: false });

  useEffect(() => {
    let live = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ member: SessionMember | null; uploads: UploadMode }>)
      .then((j) => live && setSession({ member: j.member, uploads: j.uploads, ready: true }))
      .catch(() => live && setSession({ member: null, uploads: null, ready: true }));
    return () => {
      live = false;
    };
  }, [pathname]);

  return <Ctx.Provider value={session}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);
