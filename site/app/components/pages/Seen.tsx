type SeenProps = Readonly<{
  title: string;
  rows: readonly string[];
  /** Seen for real: a tick; a dashed ring otherwise. */
  seen?: boolean;
}>;

/** A short list with its state: what was seen, or what was not yet. The title says it, the marks repeat it. */
export default function Seen({ title, rows, seen = false }: SeenProps) {
  return (
    <div>
      <h3 className="m-0 mb-3 text-body-lg font-bold text-fg">{title}</h3>
      <ul className="m-0 list-none divide-y divide-border-default border-t border-border-default p-0">
        {rows.map((row) => (
          <li key={row} className="flex gap-3 py-3.5 text-body-md text-fg">
            <svg viewBox="0 0 20 20" className={`mt-0.5 size-5 shrink-0 self-start ${seen ? "text-fg-success" : "text-fg-secondary"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
              {seen ? <path d="M4 10.5l4 4 8-9" /> : <circle cx="10" cy="10" r="6.5" strokeDasharray="2.6 2.6" />}
            </svg>
            <span className="min-w-0">{row}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
