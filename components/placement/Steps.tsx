type Step = { label: string; title: string; text: string };

/** A horizontal (stacked on phones) step timeline: a numbered dot, a small label, a title and the text. */
export function Steps({ steps }: { steps: Step[] }) {
  return (
    <ol className="pl-steps" data-stagger="100">
      {steps.map((s, i) => (
        <li key={s.title} data-reveal="up">
          <span className="pl-steps__dot">{i + 1}</span>
          <p className="ab-eyebrow">{s.label}</p>
          <h3 className="ab-card__title">{s.title}</h3>
          <p className="ab-card__text">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
