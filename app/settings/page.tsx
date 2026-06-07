import { getCategories } from "@/lib/settingsDb";
import { SettingsForm } from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const categories = await getCategories();

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <a
              href="/"
              className="text-xs text-stone-400 hover:text-stone-700 transition-colors"
            >
              ← Tillbaka
            </a>
            <h1 className="text-xl font-bold text-stone-900 tracking-tight mt-1">
              Inställningar
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <SettingsForm initialCategories={categories} />
      </main>
    </div>
  );
}
