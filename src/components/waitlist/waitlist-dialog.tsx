"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, CircleAlert, CircleCheck, LoaderCircle, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes, type RefObject } from "react";
import { LogoTile } from "@/components/brand";
import { waitlist as copy, waitlistLocations } from "@/content/site";
import { HONEYPOT_FIELD } from "@/lib/waitlist/honeypot";
import type { WaitlistResponse } from "@/lib/waitlist/handler";
import {
  CITY_MAX,
  type FieldErrors,
  type WaitlistFields,
  type WaitlistSource,
  toFieldErrors,
  waitlistFieldsSchema,
} from "@/lib/waitlist/schema";

type Props = {
  open: boolean;
  source: WaitlistSource;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLElement | null>;
};

type Status = "idle" | "submitting" | "success" | "error";

type FormValues = Required<WaitlistFields>;

const EMPTY: FormValues = { name: "", email: "", country: "", city: "" };

export default function WaitlistDialog({ open, source, onOpenChange, returnFocusTo }: Props) {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const ids = {
    name: useId(),
    email: useId(),
    country: useId(),
    city: useId(),
    cityList: useId(),
    nameErr: useId(),
    emailErr: useId(),
    countryErr: useId(),
    cityErr: useId(),
    desc: useId(),
  };
  const citySuggestions = waitlistLocations.find((l) => l.country === values.country)?.cities ?? [];

  // Start fresh each time the dialog reopens after a successful sign-up.
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open && status === "success") {
      setValues(EMPTY);
      setErrors({});
      setAttempted(false);
      setServerError(null);
      setStatus("idle");
    }
  }

  useEffect(() => {
    if (status === "success") closeRef.current?.focus();
    if (status === "error") retryRef.current?.focus();
  }, [status]);

  function validate(next: FormValues): FieldErrors {
    const result = waitlistFieldsSchema.safeParse(next);
    return result.success ? {} : toFieldErrors(result.error);
  }

  function update(field: keyof FormValues, value: string) {
    // A new country makes the old city meaningless, so it starts empty.
    const next = field === "country" ? { ...values, country: value, city: "" } : { ...values, [field]: value };
    setValues(next);
    if (attempted) setErrors(validate(next));
  }

  function focusFirstInvalid(found: FieldErrors) {
    if (found.name) nameRef.current?.focus();
    else if (found.email) emailRef.current?.focus();
    else if (found.country) countryRef.current?.focus();
    else if (found.city) cityRef.current?.focus();
  }

  async function send() {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus("submitting");
    setServerError(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          source,
          page: window.location.pathname,
          [HONEYPOT_FIELD]: honeypotRef.current?.value ?? "",
        }),
      });
      const data = (await res.json().catch(() => null)) as WaitlistResponse | null;
      if (res.ok && data?.ok) {
        setStatus("success");
      } else if (data && !data.ok && data.error === "validation" && data.fieldErrors) {
        setErrors(data.fieldErrors);
        setAttempted(true);
        setStatus("idle");
        focusFirstInvalid(data.fieldErrors);
      } else {
        setServerError(res.status === 429 ? copy.errors.rateLimited : copy.errors.generic);
        setStatus("error");
      }
    } catch {
      setServerError(copy.errors.network);
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    setAttempted(true);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      shakeForm(formRef.current);
      focusFirstInvalid(found);
      return;
    }
    void send();
  }

  const submitting = status === "submitting";
  const success = status === "success";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="waitlist-overlay fixed inset-0 z-50 bg-logo-navy/60 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={ids.desc}
          className="waitlist-content fixed inset-x-0 bottom-0 z-50 max-h-[calc(100dvh-16px)] overflow-y-auto overscroll-contain rounded-t-[28px] bg-surface px-5 pt-6 text-navy [@media(max-height:560px)]:pt-3 shadow-2xl outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(440px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[24px] sm:px-8 sm:pt-8"
          style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (success ? closeRef.current : nameRef.current)?.focus();
          }}
          onCloseAutoFocus={(event) => {
            const target = returnFocusTo.current;
            if (target && target.isConnected) {
              event.preventDefault();
              target.focus();
            }
          }}
        >
          <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-outline sm:hidden [@media(max-height:560px)]:mb-2" />
          <Dialog.Close
            className="absolute right-2 top-2 grid size-12 place-items-center rounded-full text-muted hover:bg-neutral-container hover:text-navy sm:right-3 sm:top-3"
            aria-label={copy.closeLabel}
          >
            <X aria-hidden className="size-5" />
          </Dialog.Close>

          {success ? (
            <div className="pb-2 pt-2 text-center" role="status">
              <div className="mx-auto grid size-16 place-items-center rounded-full bg-success-container text-success-ink">
                <CircleCheck aria-hidden className="size-8" />
              </div>
              <Dialog.Title className="mt-5 text-2xl font-bold tracking-tight">{copy.successTitle}</Dialog.Title>
              <Dialog.Description id={ids.desc} className="mt-2 text-muted">
                {copy.successLead}
              </Dialog.Description>
              <Dialog.Close ref={closeRef} className="btn btn-secondary mt-7 w-full">
                {copy.close}
              </Dialog.Close>
            </div>
          ) : (
            <>
              {/* Hidden when the screen is short (e.g. a phone with the keyboard open), so all four fields fit. */}
              <LogoTile size={56} className="mb-5 [@media(max-height:700px)]:hidden" />
              <Dialog.Title className="text-2xl font-bold tracking-tight sm:text-[1.75rem] [@media(max-height:560px)]:text-[1.375rem]">
                {copy.title}
              </Dialog.Title>
              {/* On very short screens (small phone + keyboard) the line stays for screen readers only. */}
              <Dialog.Description id={ids.desc} className="mt-1.5 text-muted [@media(max-height:560px)]:sr-only">
                {copy.lead}
              </Dialog.Description>

              <form
                ref={formRef}
                noValidate
                onSubmit={onSubmit}
                className="mt-5 space-y-3.5 [@media(max-height:700px)]:mt-4 [@media(max-height:700px)]:space-y-3 [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:space-y-2.5"
                aria-busy={submitting}
              >
                <Field
                  id={ids.name}
                  errorId={ids.nameErr}
                  label={copy.nameLabel}
                  error={errors.name}
                  inputRef={nameRef}
                  value={values.name}
                  onChange={(v) => update("name", v)}
                  inputProps={{
                    autoComplete: "name",
                    placeholder: copy.namePlaceholder,
                    maxLength: 80,
                    enterKeyHint: "next",
                  }}
                />
                <Field
                  id={ids.email}
                  errorId={ids.emailErr}
                  label={copy.emailLabel}
                  error={errors.email}
                  inputRef={emailRef}
                  value={values.email}
                  onChange={(v) => update("email", v)}
                  inputProps={{
                    type: "email",
                    inputMode: "email",
                    autoComplete: "email",
                    autoCapitalize: "off",
                    spellCheck: false,
                    placeholder: copy.emailPlaceholder,
                    maxLength: 254,
                    enterKeyHint: "next",
                  }}
                />

                {/* Country + City side by side from 390px, where "United Kingdom" still fits; stacked below that. */}
                <div className="grid gap-3 min-[390px]:grid-cols-2 [@media(max-height:560px)]:gap-2.5">
                  <div>
                    <label htmlFor={ids.country} className={labelClass}>
                      {copy.countryLabel}
                    </label>
                    <div className="relative">
                      <select
                        ref={countryRef}
                        id={ids.country}
                        value={values.country}
                        onChange={(e) => update("country", e.target.value)}
                        autoComplete="country-name"
                        aria-invalid={errors.country ? true : undefined}
                        aria-describedby={errors.country ? ids.countryErr : undefined}
                        className={`${inputClass(errors.country, "pl-3 pr-8")} appearance-none ${values.country ? "" : "text-muted"}`}
                      >
                        <option value="">{copy.countryPlaceholder}</option>
                        {waitlistLocations.map(({ country }) => (
                          <option key={country} value={country} className="text-navy">
                            {country}
                          </option>
                        ))}
                      </select>
                      <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    </div>
                    <FieldError id={ids.countryErr} error={errors.country} />
                  </div>
                  <div>
                    <label htmlFor={ids.city} className={labelClass}>
                      {copy.cityLabel}
                    </label>
                    <input
                      ref={cityRef}
                      id={ids.city}
                      value={values.city}
                      onChange={(e) => update("city", e.target.value)}
                      list={citySuggestions.length > 0 ? ids.cityList : undefined}
                      autoComplete="address-level2"
                      placeholder={copy.cityPlaceholder}
                      maxLength={CITY_MAX}
                      enterKeyHint="send"
                      aria-invalid={errors.city ? true : undefined}
                      aria-describedby={errors.city ? ids.cityErr : undefined}
                      className={inputClass(errors.city)}
                    />
                    {citySuggestions.length > 0 && (
                      <datalist id={ids.cityList}>
                        {citySuggestions.map((city) => (
                          <option key={city} value={city} />
                        ))}
                      </datalist>
                    )}
                    <FieldError id={ids.cityErr} error={errors.city} />
                  </div>
                </div>

                {/* Honeypot: hidden from people, keyboards and screen readers. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor={`${ids.name}-hp`}>{copy.honeypotLabel}</label>
                  <input
                    ref={honeypotRef}
                    id={`${ids.name}-hp`}
                    name={HONEYPOT_FIELD}
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    defaultValue=""
                  />
                </div>

                {status === "error" && serverError && (
                  <div role="alert" className="flex items-start gap-3 rounded-xl bg-error-container p-4 text-error-ink">
                    <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-[0.9375rem] font-medium">{serverError}</p>
                      <button
                        ref={retryRef}
                        type="button"
                        onClick={() => void send()}
                        className="-ml-2 mt-1 min-h-11 rounded-lg px-2 font-semibold underline underline-offset-4"
                      >
                        {copy.retry}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg relative w-full [@media(max-height:560px)]:min-h-12"
                  aria-disabled={submitting}
                  data-loading={submitting || undefined}
                >
                  <span className={submitting ? "invisible" : undefined}>{copy.submit}</span>
                  {submitting && (
                    <span className="absolute inset-0 grid place-items-center">
                      <LoaderCircle aria-hidden className="size-5 animate-spin" />
                      <span className="sr-only">{copy.submitting}</span>
                    </span>
                  )}
                </button>
              </form>

              <p className="mt-3.5 text-sm text-muted">
                {copy.privacyBefore}
                <a href="/privacy" className="font-semibold text-orange-ink underline underline-offset-4">
                  {copy.privacyLink}
                </a>
              </p>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The app's invalid-form shake: 360 ms, ±8 px. Skipped when motion is reduced. */
function shakeForm(el: HTMLElement | null) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [0, -8, 8, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 360, easing: "cubic-bezier(0.2, 0, 0, 1)" },
  );
}

type FieldProps = {
  id: string;
  errorId: string;
  label: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  inputProps: InputHTMLAttributes<HTMLInputElement>;
};

const labelClass = "mb-1.5 block text-[0.9375rem] font-semibold [@media(max-height:560px)]:mb-1";

/** Same look for every input and select: 48 high, 16px text (no zoom on iOS), navy focus, error border. */
function inputClass(error?: string, padding = "px-4") {
  return `block min-h-12 w-full rounded-xl border bg-surface ${padding} text-base [@media(max-height:560px)]:min-h-11 text-navy placeholder:text-muted focus:outline-none focus-visible:outline-none ${
    error
      ? "border-error shadow-[0_0_0_1px_var(--cp-error)]"
      : "border-outline-strong focus:border-navy focus:shadow-[0_0_0_1px_var(--cp-navy)]"
  }`;
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error-ink">
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      {error}
    </p>
  );
}

function Field({ id, errorId, label, error, value, onChange, inputRef, inputProps }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={inputClass(error)}
        {...inputProps}
      />
      <FieldError id={errorId} error={error} />
    </div>
  );
}
