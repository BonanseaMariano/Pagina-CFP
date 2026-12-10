import React from 'react';
import { Search } from 'lucide-react';
import { getCategoryIcon, getCategoryTheme } from '../utils/categoryIcons';

interface HeroBannerProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedTurno: string;
  onSelectTurno: (turno: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedTurno,
  onSelectTurno,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <section className="relative overflow-hidden border-b border-[#E2E8F0] dark:border-[#262C34] bg-gradient-to-b from-white via-[#F7F9FC] to-[#F4F6F9] dark:from-[#191C1E] dark:via-[#15181C] dark:to-[#111417] pt-8 pb-10 sm:pt-12 sm:pb-14 transition-colors duration-200">
      {/* Subtle patagonian nautical background accents */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-[#008CA8]/5 dark:bg-[#008CA8]/12 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-96 w-96 rounded-full bg-[#0F2D59]/5 dark:bg-[#0F2D59]/30 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Institutional Pill Badge */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-[#22272D] border border-slate-200 dark:border-[#323A44] px-3 py-1 text-xs font-semibold text-[#0F2D59] dark:text-[#E2E8F0]">
            <span className="h-2 w-2 rounded-full bg-[#008CA8] dark:bg-[#38C6E3]" />
            <span>Ciclo Lectivo {new Date().getFullYear()}</span>
          </div>
        </div>

        {/* Main Headline */}
        <div className="max-w-3xl">
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F2D59] dark:text-[#F7F9FC] leading-tight">
            Oferta Formativa <br />
            <span className="text-[#008CA8] dark:text-[#38C6E3]">Centro de Formación Profesional Nº 651</span>
          </h1>
          <p className="mt-3.5 text-base sm:text-lg text-[#44474F] dark:text-slate-300 leading-relaxed">
            Capacitate en oficios técnicos e industriales con salida laboral inmediata en Puerto Madryn.
            Adquirí herramientas prácticas y competencias profesionales para impulsar tu futuro en el mundo del trabajo.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#747780] dark:text-slate-400" />
            <input
              type="text"
              placeholder="Buscar curso, rubro o especialidad..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#191C1E] py-2.5 pl-10 pr-4 text-sm text-[#191C1E] dark:text-[#F7F9FC] shadow-2xs outline-none transition-all placeholder:text-[#747780] dark:placeholder:text-slate-500 focus:border-[#008CA8] dark:focus:border-[#38C6E3] focus:ring-2 focus:ring-[#008CA8]/20 dark:focus:ring-[#008CA8]/30"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>

          {/* Turno selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#44474F] dark:text-slate-400 whitespace-nowrap">
              Turno:
            </span>
            <div className="flex rounded-lg border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#191C1E] p-0.5 shadow-2xs">
              {['Todos', 'Mañana', 'Tarde', 'Vespertino'].map((t) => (
                <button
                  key={t}
                  onClick={() => onSelectTurno(t)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    selectedTurno === t
                      ? 'bg-[#0F2D59] text-white shadow-2xs dark:ring-1 dark:ring-[#38C6E3]/35'
                      : 'text-[#44474F] dark:text-slate-300 hover:bg-[#F2F4F7] dark:hover:bg-[#242A30]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[#44474F] dark:text-slate-400 mr-1">Áreas:</span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const isAll = cat === 'Todos';
            const theme = isAll ? null : getCategoryTheme(cat);
            const categoryIcon = !isAll
              ? getCategoryIcon(
                  cat,
                  `h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-white' : theme?.iconClass || ''}`
                )
              : null;

            const buttonColors = isAll
              ? isSelected
                ? 'bg-[#008CA8] text-white border-[#008CA8] shadow-xs'
                : 'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#CBD5E1] dark:border-[#323A44] hover:border-[#008CA8] dark:hover:border-[#38C6E3] hover:text-[#008CA8] dark:hover:text-[#38C6E3]'
              : isSelected
              ? theme!.filterActiveClass
              : theme!.filterIdleClass;

            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${buttonColors}`}
              >
                {categoryIcon}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
