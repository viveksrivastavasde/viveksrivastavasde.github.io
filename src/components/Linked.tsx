const LINK = /(https?:\/\/[^\s)]*[^\s).,;:]|[\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

/** Plain text with its web and email addresses made clickable. */
export function Linked({ text }: { text: string }) {
  return text.split(LINK).map((part, i) =>
    // split() puts whatever the pattern captured at the odd positions.
    i % 2 ? (
      <a
        key={i}
        href={part.startsWith("http") ? part : `mailto:${part}`}
        target={part.startsWith("http") ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="break-words text-ember underline underline-offset-2 hover:text-fg"
      >
        {part.replace(/^https?:\/\/(www\.)?|\/$/g, "")}
      </a>
    ) : (
      part
    ),
  );
}
