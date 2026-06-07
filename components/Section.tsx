interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  accent?: boolean;
}

export function Section({ title, description, children, accent = false }: SectionProps) {
  return (
    <section className="mb-7 sm:mb-10">
      <div className={`border-b pb-1.5 mb-4 ${accent ? "border-stone-800" : "border-stone-200"}`}>
        <h2 className={`text-base sm:text-lg font-bold tracking-tight ${accent ? "text-stone-900" : "text-stone-700"}`}>
          {title}
        </h2>
        {description && (
          <p className="hidden sm:block text-xs text-stone-400 mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
