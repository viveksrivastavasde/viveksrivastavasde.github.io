/**
 * Scroll reveal via CSS scroll-driven animations (see `.reveal` in globals.css).
 * No JavaScript, no hydration cost; browsers without support just show content.
 */
export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return <div className={`reveal ${className}`}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
}) {
  return (
    <Reveal className="mb-8 max-w-3xl sm:mb-10">
      <p className="eyebrow mb-4">
        <span aria-hidden="true" className="section-no text-ember" /> <span aria-hidden="true" className="mx-2 text-faint">/</span> {eyebrow}
      </p>
      <h2 className="wipe text-gradient text-3xl font-semibold tracking-[-0.03em] sm:text-[2.75rem] sm:leading-[1.08]">{title}</h2>
      {lede ? <p className="mt-4 text-base leading-relaxed text-muted">{lede}</p> : null}
    </Reveal>
  );
}
