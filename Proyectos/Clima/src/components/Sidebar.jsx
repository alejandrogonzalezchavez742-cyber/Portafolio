import { Clock3, Heart, MapPin, Trash2 } from "lucide-react";

function CityButton({ city, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(city)}
      className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-brand transition group-hover:bg-indigo-100">
        <MapPin aria-hidden="true" className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{city.name}</span>
        <span className="block truncate text-[11px] text-muted">{[city.admin1, city.country].filter(Boolean).join(", ")}</span>
      </span>
    </button>
  );
}

function EmptyState({ children }) {
  return <p className="px-3 py-3 text-xs leading-relaxed text-slate-400">{children}</p>;
}

export default function Sidebar({ favorites, history, onSelectCity, onClearHistory }) {
  return (
    <aside aria-label="Tus ubicaciones" className="grid content-start gap-5 lg:sticky lg:top-6">
      <section aria-labelledby="favorites-title" className="rounded-[24px] border border-slate-100 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between px-2">
          <h2 id="favorites-title" className="flex items-center gap-2 text-sm font-bold text-ink">
            <Heart aria-hidden="true" className="h-4 w-4 text-rose-400" />
            Favoritos
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-muted">{favorites.length}</span>
        </div>
        <div className="mt-3">
          {favorites.length ? favorites.map((city) => (
            <CityButton key={`${city.name}-${city.latitude}`} city={city} onSelect={onSelectCity} />
          )) : (
            <EmptyState>Guarda tus ciudades preferidas con el icono de corazón.</EmptyState>
          )}
        </div>
      </section>

      <section aria-labelledby="history-title" className="rounded-[24px] border border-slate-100 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between gap-2 px-2">
          <h2 id="history-title" className="flex items-center gap-2 text-sm font-bold text-ink">
            <Clock3 aria-hidden="true" className="h-4 w-4 text-slate-400" />
            Recientes
          </h2>
          {history.length > 0 && (
            <button type="button" onClick={onClearHistory} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
              <Trash2 aria-hidden="true" className="h-3 w-3" />
              Limpiar
            </button>
          )}
        </div>
        <div className="mt-3">
          {history.length ? history.map((city) => (
            <CityButton key={`${city.name}-${city.latitude}`} city={city} onSelect={onSelectCity} />
          )) : (
            <EmptyState>Aquí aparecerán las últimas ciudades que consultes.</EmptyState>
          )}
        </div>
      </section>
    </aside>
  );
}
