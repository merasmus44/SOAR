export function PageTitle({
  title,
  eyebrow = "Soar",
  description,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
}) {
  return (
    <section className="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-heading">{title}</h1>
      {description ? <p className="page-description">{description}</p> : null}
    </section>
  );
}
