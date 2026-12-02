import { useEffect, useRef, useState } from "react";
import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import { searchCities } from "../features/weather/weatherAPI.js";

function locationDetail(city) {
  return [city.admin1, city.country].filter(Boolean).join(", ");
}

export default function SearchBar({ onSelectCity }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchRef = useRef(null);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true);
      setError("");
      try {
        const cities = await searchCities(normalizedQuery, controller.signal);
        setSuggestions(cities);
        setIsOpen(true);
        setActiveIndex(-1);
      } catch (searchError) {
        if (searchError.name !== "AbortError") {
          setSuggestions([]);
          setError("No se pudieron cargar las sugerencias. Revisa tu conexión.");
          setIsOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!searchRef.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  function chooseCity(city) {
    onSelectCity(city);
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
    setError("");
    searchRef.current?.querySelector("input")?.blur();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % suggestions.length);
    }
    if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    }
    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      chooseCity(suggestions[activeIndex]);
    }
  }

  return (
    <div ref={searchRef} className="relative z-30 w-full max-w-xl">
      <label className="sr-only" htmlFor="city-search">Buscar ciudad</label>
      <div className={`flex h-12 items-center gap-3 rounded-2xl border bg-white px-4 transition ${isOpen ? "border-brand/40 shadow-lg shadow-brand/10" : "border-slate-200 shadow-sm"}`}>
        {isLoading ? (
          <LoaderCircle aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin text-brand" />
        ) : (
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-400" />
        )}
        <input
          id="city-search"
          type="text"
          inputMode="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen && suggestions.length > 0}
          aria-controls="city-suggestions"
          aria-activedescendant={activeIndex >= 0 ? `city-option-${activeIndex}` : undefined}
          autoComplete="off"
          placeholder="Busca una ciudad..."
          value={query}
          onFocus={() => {
            if (suggestions.length || error) setIsOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setSuggestions([]);
            setError("");
            setActiveIndex(-1);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setIsOpen(false);
            }}
            className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && (suggestions.length > 0 || error || (query.trim().length >= 2 && !isLoading)) && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-card">
          {error ? (
            <p role="status" className="px-3 py-4 text-sm text-rose-600">{error}</p>
          ) : suggestions.length > 0 ? (
            <ul id="city-suggestions" role="listbox" aria-label="Ciudades sugeridas">
              {suggestions.map((city, index) => (
                <li key={`${city.id}-${city.latitude}`} role="presentation">
                  <button
                    id={`city-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseCity(city)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${activeIndex === index ? "bg-indigo-50" : "hover:bg-slate-50"}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                      <MapPin aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{city.name}</span>
                      <span className="block truncate text-xs text-muted">{locationDetail(city)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-4 text-sm text-muted">No encontramos ciudades con ese nombre.</p>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {isLoading ? "Buscando ciudades" : `${suggestions.length} sugerencias encontradas`}
      </p>
    </div>
  );
}
