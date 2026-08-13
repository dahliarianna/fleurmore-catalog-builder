function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Wraps every occurrence of `words` inside `text` in a soft bordeaux highlight. */
export function Highlight({ text, words }: { text: string; words?: string[] }) {
  const terms = (words ?? []).filter((w) => w.length > 0);
  if (terms.length === 0) return <>{text}</>;

  const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);

  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="bg-bordeaux/15 text-bordeaux rounded-[2px] px-0.5 py-0 [box-decoration-break:clone]"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
