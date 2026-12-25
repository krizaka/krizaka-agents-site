/** A list of whole sentences between hairlines.
    Gap 2 of Krizaka UI: `List` truncates its titles in a card, `DescriptionList` needs a term, `Facts` is a line of mono words. */
export default function Sentences({ rows, label }: Readonly<{ rows: readonly string[]; label: string }>) {
  return (
    <ul aria-label={label} className="m-0 list-none divide-y divide-border-default border-y border-border-default p-0">
      {rows.map((row) => (
        <li key={row} className="py-5 text-body-lg text-fg">
          <span className="block max-w-[58ch]">{row}</span>
        </li>
      ))}
    </ul>
  );
}
