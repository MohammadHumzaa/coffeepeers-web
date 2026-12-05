"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogoTile, Wordmark } from "@/components/brand";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { footer, hero, nav } from "@/content/site";

/**
 * Full-height menu sheet for small screens, built on the native <dialog>:
 * showModal() makes the page behind inert and Escape closes it.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  /** Set when the menu closes to open the waitlist, which handles focus itself. */
  const handingOff = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Covers Escape and any other native close.
  const onClose = () => {
    setOpen(false);
    document.documentElement.style.overflow = "";
    if (!handingOff.current) toggleRef.current?.focus();
    handingOff.current = false;
  };

  // Close if the viewport grows past the breakpoint while open.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="grid size-11 place-items-center rounded-xl text-white hover:bg-white/10 lg:hidden"
        aria-label={nav.menuOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden className="size-6" />
      </button>

      <dialog
        ref={dialogRef}
        onClose={onClose}
        aria-label="Menu"
        className="mobile-menu on-dark fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-logo-navy p-0 text-white backdrop:bg-logo-navy/60"
      >
        <div className="flex h-full flex-col">
          <div className="container-page flex h-[var(--header-h)] shrink-0 items-center justify-between">
            <Link href="/" onClick={close} className="-ml-1 flex min-h-12 items-center gap-2.5 rounded-xl px-1">
              <LogoTile size={36} />
              <Wordmark className="text-[1.1875rem]" />
            </Link>
            <button
              type="button"
              className="grid size-12 place-items-center rounded-xl hover:bg-white/10"
              aria-label={nav.menuClose}
              onClick={close}
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>

          <nav aria-label="Mobile" className="container-page flex-1 overflow-y-auto pt-6">
            <ul className="space-y-1">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={`/${link.href}`}
                    onClick={close}
                    className="flex min-h-14 items-center rounded-xl text-[1.75rem] font-semibold tracking-tight text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-8 flex gap-6 border-t border-white/10 pt-6">
              {footer.legal.slice(0, 2).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={close} className="inline-flex min-h-12 items-center text-on-dark-muted hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="container-page shrink-0 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
            <GetAppButton
              source="menu"
              className="btn btn-primary btn-lg w-full"
              onBeforeOpen={() => {
                handingOff.current = true;
                close();
              }}
              returnFocusRef={toggleRef}
            >
              {nav.cta}
            </GetAppButton>
            <p className="mt-3 text-center text-sm text-on-dark-muted">{hero.availability}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
