import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { legal } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: legal.privacy.title,
  description: legal.privacy.lead,
});

export default function PrivacyPage() {
  const { privacy } = legal;
  return (
    <LegalPage title={privacy.title} lead={privacy.lead} meta={legal.updated} back={legal.back}>
      {privacy.sections.map((s) => (
        <LegalSection key={s.heading} heading={s.heading} body={s.body} />
      ))}
    </LegalPage>
  );
}
