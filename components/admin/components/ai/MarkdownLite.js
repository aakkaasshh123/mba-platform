// Lightweight renderer for the '### heading' / '- bullet' style markdown
// the AI system prompts are instructed to produce. Deliberately not a
// full markdown parser — keeps the bundle small and output predictable.
//
// Models occasionally ignore instructions and produce HTML line breaks
// or markdown tables anyway, so this also defensively cleans those up
// rather than printing them literally.

function stripInline(s) {
  return s
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/<br\s*\/?>/gi, " ")
    .trim();
}

export default function MarkdownLite({ text }) {
  // Normalize literal HTML line breaks into real newlines first.
  const normalized = (text || "").replace(/<br\s*\/?>/gi, "\n");
  const lines = normalized.split("\n");

  return (
    <div className="text-[15px] leading-relaxed text-ink/90 space-y-1.5">
      {lines.map((line, i) => {
        const t = line.trim();
        if (!t) return <div key={i} className="h-2" />;

        // Markdown table row: "| a | b | c |" — render as a simple
        // labeled row instead of leaving raw pipes on screen. The
        // "|---|---|" separator row is skipped entirely.
        if (t.startsWith("|")) {
          const cells = t
            .split("|")
            .map((c) => c.trim())
            .filter((c) => c.length > 0);
          const isSeparatorRow = cells.every((c) => /^:?-+:?$/.test(c));
          if (isSeparatorRow) return null;
          return (
            <div
              key={i}
              className="grid gap-x-4 gap-y-0.5 py-1 border-b border-ink/5 text-sm"
              style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0,1fr))` }}
            >
              {cells.map((c, j) => (
                <span key={j} className={j === 0 ? "font-medium" : "text-ink/70"}>
                  {stripInline(c)}
                </span>
              ))}
            </div>
          );
        }

        if (t.startsWith("### "))
          return (
            <p key={i} className="font-display text-lg font-semibold text-maroon mt-4">
              {stripInline(t.slice(4))}
            </p>
          );
        if (t.startsWith("## "))
          return (
            <p key={i} className="font-display text-xl font-semibold mt-5">
              {stripInline(t.slice(3))}
            </p>
          );
        if (t.startsWith("- ") || t.startsWith("* "))
          return (
            <div key={i} className="flex gap-2 ml-1">
              <span className="text-gold-dark">–</span>
              <span>{stripInline(t.slice(2))}</span>
            </div>
          );
        if (/^\d+\.\s/.test(t))
          return (
            <div key={i} className="ml-1">
              {stripInline(t)}
            </div>
          );
        return <p key={i}>{stripInline(t)}</p>;
      })}
    </div>
  );
}
