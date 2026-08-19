const TYPE_LABELS = {
  notes: "Notes",
  ppt: "PPT",
  pyq: "PYQ",
  case_study: "Case Study",
  assignment: "Assignment",
  video: "Video",
  template: "Template",
  cheat_sheet: "Cheat Sheet",
};

export default function ResourceCard({ resource }) {
  return (
    <div className="ledger-card p-5 flex flex-col gap-3 hover:-translate-y-0.5 hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[11px] px-2 py-1 bg-gold/15 text-gold-dark rounded-sm uppercase tracking-wide">
          {TYPE_LABELS[resource.material_type] ||
            resource.material_type.replace(/_/g, " ")}
        </span>
        {resource.file_size_kb ? (
          <span className="font-mono text-[11px] text-ink/40">
            {resource.file_size_kb > 1024
              ? `${(resource.file_size_kb / 1024).toFixed(1)} MB`
              : `${resource.file_size_kb} KB`}
          </span>
        ) : null}
      </div>

      <p className="font-display text-lg leading-snug">{resource.title}</p>

      <div className="flex items-center justify-between text-xs text-ink/50 mt-auto pt-2 border-t border-ink/10">
        <span>
          {resource.download_count || 0} download
          {resource.download_count === 1 ? "" : "s"}
        </span>
        <a
          href={resource.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-maroon font-semibold hover:underline"
        >
          Open →
        </a>
      </div>
    </div>
  );
}
