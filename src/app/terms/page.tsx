import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { legal } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: legal.terms.title,
  description: legal.terms.lead,
});

export default function TermsPage() {
  const { terms } = legal;
  return (
    <LegalPage title={terms.title} lead={terms.lead} draft={terms.draft} meta={legal.updated} back={legal.back}>
      {terms.sections.map((s) => (
        <LegalSection key={s.heading} heading={s.heading} body={s.body} />
      ))}
    </LegalPage>
  );
}
