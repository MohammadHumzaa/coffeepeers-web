import type { Metadata } from "next";
import Link from "next/link";
import { Arc } from "@/components/decor";
import { notFound } from "@/content/site";

export const metadata: Metadata = {
  title: notFound.title,
};

export default function NotFound() {
  return (
    <div className="container-page relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden py-20 text-center">
      <Arc className="mx-auto w-32" width={14} />
      <span aria-hidden className="mt-[-12px] flex gap-3">
        <span className="size-5 rounded-full bg-navy/20" />
        <span className="size-5 rounded-full bg-orange" />
      </span>
      <h1 className="mt-8 text-h2 font-bold">{notFound.title}</h1>
      <p className="mt-3 text-lead text-muted">{notFound.lead}</p>
      <Link href="/" className="btn btn-primary btn-lg mt-9">
        {notFound.cta}
      </Link>
    </div>
  );
}
