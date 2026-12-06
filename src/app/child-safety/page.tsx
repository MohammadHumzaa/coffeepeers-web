import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { legal } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/child-safety",
  title: legal.childSafety.title,
  description: legal.childSafety.lead,
});

export default function ChildSafetyPage() {
  const { childSafety } = legal;
  return (
    <LegalPage title={childSafety.title} lead={childSafety.lead} meta={childSafety.updated} back={legal.back}>
      {childSafety.sections.map((s) => (
        <LegalSection key={s.heading} heading={s.heading} body={s.body} />
      ))}
    </LegalPage>
  );
}
