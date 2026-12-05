"use client";

import type { ReactNode, RefObject } from "react";
import type { WaitlistSource } from "@/lib/waitlist/schema";
import { useWaitlist } from "./waitlist-provider";

type Props = {
  source: WaitlistSource;
  children: ReactNode;
  className?: string;
  /** Runs before the dialog opens, e.g. to close the mobile menu. */
  onBeforeOpen?: () => void;
  /** Where focus goes when the dialog closes, if not this button (e.g. the menu toggle). */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

/** Every "Get the app" button: opens the early access dialog, tagged with where it was clicked. */
export function GetAppButton({ source, children, className = "btn btn-primary", onBeforeOpen, returnFocusRef }: Props) {
  const { open, preload } = useWaitlist();
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      data-cta={source}
      onPointerEnter={preload}
      onFocus={preload}
      onTouchStart={preload}
      onClick={(event) => {
        onBeforeOpen?.();
        open(source, returnFocusRef?.current ?? event.currentTarget);
      }}
    >
      {children}
    </button>
  );
}
