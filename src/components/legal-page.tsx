import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/config/contact";

type Props = {
  title: string;
  lead: string;
  meta?: string;
  back: string;
  children: ReactNode;
};

/** Shared shell for /privacy and /terms. */
export function LegalPage({ title, lead, meta, back, children }: Props) {
  return (
    <div className="container-page max-w-3xl py-14 sm:py-20">
      <Link
        href="/"
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 font-semibold text-orange-ink hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {back}
      </Link>
      <h1 className="mt-6 text-h2 font-bold">{title}</h1>
      <p className="mt-3 text-lead text-muted">{lead}</p>
      {meta && <p className="mt-2 text-sm text-muted">{meta}</p>}
      <div className="mt-10 space-y-8">{children}</div>
    </div>
  );
}

/** Turns the contact address in a body into a mailto link. */
function withEmailLink(body: string): ReactNode {
  const [before, ...after] = body.split(CONTACT_EMAIL);
  if (after.length === 0) return body;
  return (
    <>
      {before}
      <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-orange-ink underline underline-offset-4">
        {CONTACT_EMAIL}
      </a>
      {after.join(CONTACT_EMAIL)}
    </>
  );
}

/** A section body is one paragraph or a list of paragraphs, each its own <p>. */
export function LegalSection({ heading, body }: { heading: string; body: string | readonly string[] }) {
  const paragraphs: readonly string[] = typeof body === "string" ? [body] : body;
  return (
    <section>
      <h2 className="text-h3 font-semibold">{heading}</h2>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="mt-2 text-muted">
          {withEmailLink(paragraph)}
        </p>
      ))}
    </section>
  );
}
