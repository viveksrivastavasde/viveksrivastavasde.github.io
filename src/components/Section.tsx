export function Section({
  id,
  children,
  art,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  /** Decorative full-width artwork from SectionArt.tsx. */
  art?: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative isolate mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 ${className}`}>
      {art}
      {children}
    </section>
  );
}
