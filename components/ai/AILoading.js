export default function AILoading({ text = "Thinking…" }) {
  return (
    <div className="flex items-center gap-2 text-ink/60 text-sm">
      <span className="inline-block w-3.5 h-3.5 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      {text}
    </div>
  );
}
