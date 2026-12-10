import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { Course } from '../types';
import { TRAINING_AREAS, TrainingArea } from '../data/trainingAreas';
import { getCategoryTheme } from '../utils/categoryIcons';

interface TrainingAreasLibraryProps {
  courses: Course[];
  onSelectCategory: (category: string) => void;
}

interface AreaMatchInfo {
  area: TrainingArea;
  activeCount: number;
  targetCategory: string | null;
  matchedCourseTitles: string[];
}

export const TrainingAreasLibrary: React.FC<TrainingAreasLibraryProps> = ({
  courses,
  onSelectCategory,
}) => {
  const areaMatches = useMemo<AreaMatchInfo[]>(() => {
    const byThemeId = new Map<
      string,
      { count: number; rawCategory: string; titles: string[] }
    >();

    courses.forEach((course) => {
      const theme = getCategoryTheme(course.categoria);
      if (!theme.isMatched) return;
      const existing = byThemeId.get(theme.id);
      if (existing) {
        existing.count += 1;
        existing.titles.push(course.titulo);
      } else {
        byThemeId.set(theme.id, {
          count: 1,
          rawCategory: course.categoria,
          titles: [course.titulo],
        });
      }
    });

    return TRAINING_AREAS.map((area) => {
      const found = byThemeId.get(area.id);
      return {
        area,
        activeCount: found?.count ?? 0,
        targetCategory: found?.rawCategory ?? null,
        matchedCourseTitles: found?.titles ?? [],
      };
    });
  }, [courses]);

  const activeAreasCount = useMemo(
    () => areaMatches.filter((m) => m.activeCount > 0).length,
    [areaMatches]
  );

  // Default to the first area with active courses (if any), otherwise area 01
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstActive = areaMatches.find((m) => m.activeCount > 0);
    return firstActive ? firstActive.area.id : TRAINING_AREAS[0].id;
  });

  const hasUserInteractedRef = useRef(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev' | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);

  const touchStartRef = useRef<{
    x: number;
    y: number;
    isHorizontal: boolean | null;
    lastDx: number;
  } | null>(null);

  useEffect(() => {
    if (hasUserInteractedRef.current) return;
    const firstActive = areaMatches.find((m) => m.activeCount > 0);
    if (firstActive) {
      setSelectedId(firstActive.area.id);
    }
  }, [areaMatches]);

  const selectedIndex = useMemo(() => {
    const idx = areaMatches.findIndex((m) => m.area.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [areaMatches, selectedId]);

  const current = areaMatches[selectedIndex];
  const currentTheme = getCategoryTheme(current.area.name);
  const CurrentIcon = currentTheme.icon;
  const currentHasCourses = current.activeCount > 0 && Boolean(current.targetCategory);
  const isCurrentImgFailed = Boolean(failedImages[current.area.id]);

  const handleSelectArea = (id: string) => {
    hasUserInteractedRef.current = true;
    const targetIdx = areaMatches.findIndex((m) => m.area.id === id);
    if (targetIdx !== -1 && targetIdx !== selectedIndex) {
      setSlideDirection(targetIdx > selectedIndex ? 'next' : 'prev');
    } else {
      setSlideDirection(null);
    }
    setSelectedId(id);
  };

  const handleStep = (delta: number) => {
    hasUserInteractedRef.current = true;
    setSlideDirection(delta > 0 ? 'next' : 'prev');
    const nextIdx = (selectedIndex + delta + areaMatches.length) % areaMatches.length;
    setSelectedId(areaMatches[nextIdx].area.id);
  };

  const handleTabClick = (info: AreaMatchInfo) => {
    handleSelectArea(info.area.id);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      isHorizontal: null,
      lastDx: 0,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const state = touchStartRef.current;
    if (!state || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.x;
    const dy = touch.clientY - state.y;

    if (state.isHorizontal === null) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      state.isHorizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
    }

    if (state.isHorizontal) {
      state.lastDx = dx;
      const clamped = Math.max(-56, Math.min(56, dx * 0.35));
      setDragOffsetX(clamped);
    }
  };

  const handleTouchEnd = () => {
    const state = touchStartRef.current;
    touchStartRef.current = null;

    if (state?.isHorizontal && Math.abs(state.lastDx) >= 42) {
      // Swiping left goes to next area; swiping right goes to previous area
      handleStep(state.lastDx < 0 ? 1 : -1);
    }
    setDragOffsetX(0);
  };

  const entranceAnimClass =
    slideDirection === 'next'
      ? 'animate-in fade-in slide-in-from-right-3 duration-200 motion-reduce:animate-none'
      : slideDirection === 'prev'
      ? 'animate-in fade-in slide-in-from-left-3 duration-200 motion-reduce:animate-none'
      : 'animate-in fade-in duration-200 motion-reduce:animate-none';

  return (
    <section aria-labelledby="training-areas-heading" className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#008CA8] dark:text-[#38C6E3]">
            Oferta Formativa Integral
          </span>
          <h2
            id="training-areas-heading"
            className="mt-1 font-heading text-xl sm:text-2xl font-bold text-[#0F2D59] dark:text-[#F7F9FC] text-balance"
          >
            Áreas y Especialidades del CFP Nº 651
          </h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#44474F] dark:text-slate-300">
            Seleccioná cualquiera de las 24 áreas ocupacionales desde las pestañas superiores para explorar su propuesta. Las especialidades con cursos vigentes incluyen acceso directo al catálogo filtrado.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#44474F] dark:text-slate-400 shrink-0 tabular-nums">
          <span className="font-semibold text-[#0F2D59] dark:text-[#F7F9FC]">24 áreas</span>
          <span aria-hidden="true">·</span>
          <span>
            {activeAreasCount > 0
              ? `${activeAreasCount} con cursos vigentes`
              : 'Catálogo en actualización'}
          </span>
        </div>
      </div>

      {/* Unified Tabbed Showcase Container */}
      <div className="rounded-2xl border border-[#CBD5E1] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] shadow-xs">
        {/* Top Icon Mini-Tabs Strip (overflow-visible so hover tooltips float cleanly above) */}
        <div
          role="tablist"
          aria-label="Áreas formativas del CFP 651"
          className="relative z-20 grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 lg:grid-cols-[repeat(24,minmax(0,1fr))] border-b border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171B] rounded-t-2xl p-1.5 gap-1"
        >
          {areaMatches.map((info, idx) => {
            const { area, activeCount, targetCategory } = info;
            const isSelected = area.id === current.area.id;
            const hasCourses = activeCount > 0 && Boolean(targetCategory);
            const theme = getCategoryTheme(area.name);
            const Icon = theme.icon;

            // Prevent tooltip from clipping at the left or right borders of the strip
            const tooltipPositionClass =
              idx <= 2
                ? 'left-0'
                : idx >= areaMatches.length - 3
                ? 'right-0'
                : 'left-1/2 -translate-x-1/2';

            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={
                  hasCourses
                    ? `${area.name} (${activeCount} ${activeCount === 1 ? 'curso disponible' : 'cursos disponibles'})`
                    : area.name
                }
                onClick={() => handleTabClick(info)}
                className={[
                  'group relative flex h-10 sm:h-11 w-full items-center justify-center rounded-lg border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CA8] dark:focus-visible:ring-[#38C6E3] cursor-pointer',
                  isSelected
                    ? 'bg-[#0F2D59] border-[#0F2D59] dark:bg-[#0F2D59] dark:border-[#38C6E3] text-white shadow-xs'
                    : 'bg-white/80 dark:bg-[#191C1E] border-transparent hover:border-[#CBD5E1] dark:hover:border-[#363E4A] hover:bg-white dark:hover:bg-[#22272F]',
                ].join(' ')}
              >
                {/* Category Icon */}
                <span
                  className={[
                    'transition-transform duration-150 group-hover:scale-110 motion-reduce:transform-none',
                    isSelected ? 'text-white' : theme.iconClass,
                  ].join(' ')}
                >
                  {Icon ? <Icon className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
                </span>

                {/* Subtle active course count badge in top-right corner when courses exist */}
                {hasCourses && (
                  <span
                    className={[
                      'pointer-events-none absolute top-0.5 right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded px-0.5 text-[9px] font-extrabold leading-none tabular-nums',
                      isSelected
                        ? 'bg-[#38C6E3] text-[#081322]'
                        : 'bg-[#008CA8] text-white',
                    ].join(' ')}
                  >
                    {activeCount}
                  </span>
                )}

                {/* Bottom active accent bar */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-1.5 bottom-0.5 h-0.5 rounded-full bg-gradient-to-r ${theme.accentBarClass}`}
                  />
                )}

                {/* Hover / Focus Tooltip showing Category Name */}
                <span
                  role="tooltip"
                  className={[
                    'pointer-events-none absolute bottom-full mb-2 z-30 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-semibold shadow-lg',
                    'bg-[#0F2D59] text-white dark:bg-[#0A1320] dark:text-[#F7F9FC] border border-white/15',
                    'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150 motion-reduce:transition-none',
                    tooltipPositionClass,
                  ].join(' ')}
                >
                  <span>{area.name}</span>
                  {hasCourses && (
                    <span className="ml-1.5 text-[#52CCE5] font-bold tabular-nums">
                      · {activeCount} {activeCount === 1 ? 'curso' : 'cursos'}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Brand Gradient Hairline */}
        <div
          className={`h-1 w-full bg-gradient-to-r ${currentTheme.accentBarClass} transition-all duration-200`}
        />

        {/* Wide Horizontal Preview Panel (swipe left/right on touch devices) */}
        <div
          role="tabpanel"
          aria-label={current.area.name}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-b-2xl touch-pan-y select-none md:select-auto"
        >
          {/* Featured Photograph Stage */}
          <div className="relative md:col-span-7 h-56 sm:h-68 md:h-80 w-full overflow-hidden bg-[#0B1626]">
            <div
              key={current.area.id}
              style={{
                transform: dragOffsetX ? `translateX(${dragOffsetX}px)` : undefined,
              }}
              className={`absolute inset-0 ${dragOffsetX ? '' : 'transition-transform duration-200'} ${entranceAnimClass}`}
            >
              {!isCurrentImgFailed ? (
                <img
                  src={current.area.image}
                  alt={current.area.name}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [current.area.id]: true }))
                  }
                  className="h-full w-full object-cover scale-[1.02] transition-transform duration-500 motion-reduce:scale-100 motion-reduce:transition-none"
                />
              ) : (
                <div
                  className={`h-full w-full bg-gradient-to-br ${currentTheme.accentBarClass} opacity-90`}
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Measured gradient scrim */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081322]/75 via-[#081322]/15 to-[#081322]/30"
              aria-hidden="true"
            />

            {/* Top bar inside photo: Area index + Prev/Next navigation */}
            <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white/95">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#081322]/75 border border-white/15 backdrop-blur-xs"
                  style={{ color: currentTheme.lightHex }}
                >
                  {CurrentIcon ? (
                    <CurrentIcon className="h-3.5 w-3.5" />
                  ) : (
                    <Layers className="h-3.5 w-3.5" />
                  )}
                </span>
                <span className="font-mono tracking-wider tabular-nums">
                  Área {current.area.number} / 24
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Área anterior"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081322]/70 text-white/90 border border-white/15 backdrop-blur-xs hover:bg-[#008CA8] hover:border-[#008CA8] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Área siguiente"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081322]/70 text-white/90 border border-white/15 backdrop-blur-xs hover:bg-[#008CA8] hover:border-[#008CA8] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Editorial Info Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-5 p-5 sm:p-6 md:p-7 bg-white dark:bg-[#191C1E]">
            <div
              key={`info-${current.area.id}`}
              style={{
                transform: dragOffsetX ? `translateX(${dragOffsetX * 0.6}px)` : undefined,
              }}
              className={`space-y-3 ${dragOffsetX ? '' : 'transition-transform duration-200'} ${entranceAnimClass}`}
            >
              <div className="flex items-center gap-2 text-xs text-[#747780] dark:text-slate-400">
                <span className={`font-bold ${currentTheme.textClass}`}>
                  Especialidad {current.area.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentHasCourses ? 'Con oferta vigente' : 'Formación CFP 651'}
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-extrabold leading-snug text-[#0F2D59] dark:text-[#F7F9FC] text-balance">
                {current.area.name}
              </h3>

              <p className="text-xs sm:text-sm leading-relaxed text-[#44474F] dark:text-slate-300">
                {current.area.description}
              </p>

              {/* Active courses list preview */}
              {currentHasCourses && current.matchedCourseTitles.length > 0 && (
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#2A3038]">
                  <p className="text-[11px] font-bold text-[#008CA8] dark:text-[#38C6E3] tabular-nums">
                    {current.activeCount}{' '}
                    {current.activeCount === 1
                      ? 'curso publicado en este ciclo'
                      : 'cursos publicados en este ciclo'}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#191C1E] dark:text-slate-200">
                    {current.matchedCourseTitles.slice(0, 2).map((title, idx) => (
                      <li key={idx} className="truncate font-medium">
                        · {title}
                      </li>
                    ))}
                    {current.matchedCourseTitles.length > 2 && (
                      <li className="text-[11px] text-[#747780] dark:text-slate-400">
                        y {current.matchedCourseTitles.length - 2} más en el catálogo
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Action: Only areas with available courses link to catalog */}
            <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#262C34] space-y-2.5">
              {currentHasCourses && current.targetCategory ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory(current.targetCategory!)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2D59] dark:bg-[#008CA8] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#008CA8] dark:hover:bg-[#00738B] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Ver cursos de esta área</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <p className="text-xs text-[#747780] dark:text-slate-400 leading-relaxed">
                  Sin cursos publicados en este momento. Consultá periódicamente la oferta o nuestras redes para próximas convocatorias.
                </p>
              )}

              <p className="text-center text-[11px] text-[#94A3B8] dark:text-slate-500 md:hidden">
                Deslizá hacia la izquierda o derecha para cambiar de área
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
