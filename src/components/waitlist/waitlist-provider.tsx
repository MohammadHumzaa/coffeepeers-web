"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { WaitlistSource } from "@/lib/waitlist/schema";

const loadDialog = () => import("./waitlist-dialog");
// The dialog (Radix + zod) loads on first hover, focus or tap of a CTA, never up front.
const WaitlistDialog = dynamic(loadDialog, { ssr: false });

type WaitlistContextValue = {
  open: (source: WaitlistSource, trigger?: HTMLElement | null) => void;
  preload: () => void;
};

const WaitlistContext = createContext<WaitlistContextValue | null>(null);

export function useWaitlist() {
  const ctx = useContext(WaitlistContext);
  if (!ctx) throw new Error("useWaitlist must be used inside <WaitlistProvider>");
  return ctx;
}

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [source, setSource] = useState<WaitlistSource>("hero");
  const triggerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((nextSource: WaitlistSource, trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setSource(nextSource);
    setMounted(true);
    setOpen(true);
  }, []);

  const preload = useCallback(() => {
    void loadDialog();
  }, []);

  const value = useMemo(() => ({ open, preload }), [open, preload]);

  return (
    <WaitlistContext.Provider value={value}>
      {children}
      {mounted && (
        <WaitlistDialog
          open={isOpen}
          source={source}
          onOpenChange={setOpen}
          returnFocusTo={triggerRef}
        />
      )}
    </WaitlistContext.Provider>
  );
}
