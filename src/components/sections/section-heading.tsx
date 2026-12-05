type Props = {
  id?: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
  className?: string;
};

/** h2 + one short line, used by every section. */
export function SectionHeading({ id, title, lead, align = "left", className = "" }: Props) {
  const centered = align === "center";
  return (
    <div className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-xl"} ${className}`} data-reveal>
      <span
        aria-hidden
        className={`mb-5 flex gap-1.5 ${centered ? "justify-center" : ""}`}
      >
        <span className="size-2.5 rounded-full bg-navy/25" />
        <span className="size-2.5 rounded-full bg-orange" />
      </span>
      <h2 id={id} className="text-h2 font-bold text-navy">
        {title}
      </h2>
      {lead && <p className="mt-4 text-lead text-muted">{lead}</p>}
    </div>
  );
}
