import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { legal } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/delete-account",
  title: legal.deleteAccount.title,
  description: legal.deleteAccount.lead,
});

export default function DeleteAccountPage() {
  const { deleteAccount } = legal;
  return (
    <LegalPage title={deleteAccount.title} lead={deleteAccount.lead} meta={deleteAccount.updated} back={legal.back}>
      {deleteAccount.sections.map((s) => (
        <LegalSection key={s.heading} heading={s.heading} body={s.body} />
      ))}
    </LegalPage>
  );
}
