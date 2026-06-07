interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  accent?: boolean;
}

export function Section({ title, description, children, accent = false }: SectionProps) {
  return (
    <section className="mb-10">
      <div className={`border-b pb-2 mb-5 ${accent ? "border-stone-800" : "border-stone-200"}`}>
        <h2 className={`text-xl font-bold tracking-tight ${accent ? "text-stone-900" : "text-stone-700"}`}>
          {title}
        </h2>
        {description && (
          <p className="text-sm text-stone-400 mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
