/** A ticked checklist (documents to enclose and the like), revealed in a stagger. */
export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="sp-check" data-stagger="40">
      {items.map((t) => (
        <li key={t} data-reveal="up">
          {t}
        </li>
      ))}
    </ul>
  );
}
