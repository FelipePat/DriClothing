type Section = { title: string; items: string[] };

export function InstitutionalPage({
  eyebrow,
  title,
  intro,
  sections,
  note
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
  note?: string;
}) {
  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">{eyebrow}</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">{title}</h1>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-concrete-700">{intro}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title} className="border border-concrete-200 bg-surface p-5">
            <h2 className="font-body text-base font-semibold uppercase tracking-[0.02em]">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-concrete-700">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 border border-warn-600/30 bg-[#FBF6EE] p-4 text-sm text-concrete-700">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-warn-600 mb-1">Conteúdo placeholder (a confirmar)</p>
        <p>
          {note ||
            "Este texto é provisório para o MVP e não substitui revisão jurídica. Antes da publicação, confirmar dados legais, prazos, canais oficiais e política definitiva com o responsável pela operação."}
        </p>
      </div>
    </div>
  );
}
