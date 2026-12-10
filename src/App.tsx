/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Course, NavigationTab } from './types';
import { DEFAULT_COURSES } from './data/defaultCourses';
import { sheetsService, slugifyText } from './services/sheetsService';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CourseCatalog } from './components/CourseCatalog';
import { CourseModal } from './components/CourseModal';
import { RequirementsView } from './components/RequirementsView';
import { FaqView } from './components/FaqView';
import { InstitutionalView } from './components/InstitutionalView';
import { ContactModal } from './components/ContactModal';
import { SheetConfigModal } from './components/SheetConfigModal';
import { Footer } from './components/Footer';
import { useTheme } from './hooks/useTheme';

const DEFAULT_DOCUMENT_TITLE = 'CFP Nº 651 - Centro de Formación Profesional | Puerto Madryn';

function getCourseParamFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const value = params.get('curso');
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

function setCourseParamInUrl(courseId: string | null, replace = false) {
  try {
    const url = new URL(window.location.href);
    if (courseId) {
      url.searchParams.set('curso', courseId);
    } else {
      url.searchParams.delete('curso');
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      if (replace) {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }
    }
  } catch {
    // ignore URL manipulation errors
  }
}

function findCourseBySlug(courses: Course[], rawSlug: string): Course | undefined {
  const exact = courses.find((c) => c.id === rawSlug);
  if (exact) return exact;
  const normalizedTarget = slugifyText(rawSlug);
  if (!normalizedTarget) return undefined;
  return courses.find((c) => slugifyText(c.id) === normalizedTarget || slugifyText(c.titulo) === normalizedTarget);
}

export default function App() {
  const [courses, setCourses] = useState<Course[]>(() => {
    const cached = sheetsService.getCachedCourses();
    return cached && cached.length > 0 ? cached : DEFAULT_COURSES;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    const cached = sheetsService.getCachedCourses();
    return !(cached && cached.length > 0) && DEFAULT_COURSES.length === 0;
  });

  const [hasCompletedInitialSync, setHasCompletedInitialSync] = useState<boolean>(false);
  const [skippedIncompleteDatesCount, setSkippedIncompleteDatesCount] = useState<number>(0);
  const [isSheetConfigOpen, setIsSheetConfigOpen] = useState<boolean>(false);

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [unavailableCourseNotice, setUnavailableCourseNotice] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<NavigationTab>('cursos');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedTurno, setSelectedTurno] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const { isDark, toggleTheme } = useTheme();

  const defaultTitleRef = useRef<string>(
    typeof document !== 'undefined' && document.title ? document.title : DEFAULT_DOCUMENT_TITLE
  );

  // Carga y sincronización con Google Sheets (silenciosa)
  const handleSyncData = useCallback(async (isInitial = false) => {
    if (isInitial && courses.length === 0) {
      setIsLoading(true);
    }
    try {
      const result = await sheetsService.fetchLiveCourses();
      setSkippedIncompleteDatesCount(result.skippedIncompleteDatesCount || 0);
      if (result.courses && result.courses.length > 0) {
        setCourses((prevCourses) => {
          // Solo actualizar el estado de React si los datos realmente cambiaron
          const prevStr = JSON.stringify(prevCourses);
          const nextStr = JSON.stringify(result.courses);
          if (prevStr !== nextStr) {
            return result.courses;
          }
          return prevCourses;
        });

        // Si hay un curso abierto en el modal, actualizar sus datos si hubo cambios
        setSelectedCourse((prev) => {
          if (!prev) return null;
          const fresh = result.courses.find((c) => c.id === prev.id || c.titulo === prev.titulo);
          return fresh || prev;
        });
      } else {
        setCourses([]);
      }
    } catch {
      // Fallo silencioso de conexión en background para no interrumpir al usuario
    } finally {
      setIsLoading(false);
      if (isInitial) {
        setHasCompletedInitialSync(true);
      }
    }
  }, [courses.length]);

  // Cargar datos al montar la página y verificar cambios de fondo cada 2 minutos
  useEffect(() => {
    handleSyncData(true);

    const interval = setInterval(() => {
      handleSyncData(false);
    }, 120000);

    return () => clearInterval(interval);
  }, [handleSyncData]);

  // Sincronizar el parámetro ?curso=... de la URL con el popup del curso
  const syncCourseFromUrl = useCallback(
    (courseList: Course[], isInitialSyncDone: boolean) => {
      const courseParam = getCourseParamFromUrl();
      if (!courseParam) {
        setSelectedCourse(null);
        return;
      }

      const matched = findCourseBySlug(courseList, courseParam);
      if (matched) {
        setSelectedCourse(matched);
        setUnavailableCourseNotice(false);
        setCurrentTab('cursos');
        if (matched.id !== courseParam) {
          setCourseParamInUrl(matched.id, true);
        }
      } else if (isInitialSyncDone) {
        setSelectedCourse(null);
        setUnavailableCourseNotice(true);
        setCurrentTab('cursos');
        setCourseParamInUrl(null, true);
      }
    },
    []
  );

  // Abrir curso automáticamente si llega con ?curso=... al cargar o actualizar datos
  useEffect(() => {
    if (getCourseParamFromUrl()) {
      syncCourseFromUrl(courses, hasCompletedInitialSync);
    }
  }, [courses, hasCompletedInitialSync, syncCourseFromUrl]);

  // Escuchar navegación Atrás / Adelante del navegador
  useEffect(() => {
    const handlePopState = () => {
      syncCourseFromUrl(courses, hasCompletedInitialSync);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [courses, hasCompletedInitialSync, syncCourseFromUrl]);

  // Actualizar el título de la pestaña del navegador según el curso abierto
  useEffect(() => {
    if (selectedCourse) {
      document.title = `${selectedCourse.titulo} | CFP Nº 651`;
    } else {
      document.title = defaultTitleRef.current;
    }
  }, [selectedCourse]);

  const handleOpenCourse = useCallback((course: Course) => {
    setSelectedCourse(course);
    setUnavailableCourseNotice(false);
    setCourseParamInUrl(course.id, false);
  }, []);

  const handleCloseCourse = useCallback(() => {
    setSelectedCourse(null);
    setCourseParamInUrl(null, false);
  }, []);

  // Detectar acceso al endpoint administrativo (/admin, /gestion, #admin, ?admin=true)
  useEffect(() => {
    const checkAdminRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();

      if (
        path.includes('/admin') ||
        path.includes('/gestion') ||
        hash === '#admin' ||
        hash === '#gestion' ||
        search.includes('admin=true') ||
        search.includes('gestion=true')
      ) {
        setIsSheetConfigOpen(true);
      }
    };

    checkAdminRoute();
    window.addEventListener('hashchange', checkAdminRoute);
    window.addEventListener('popstate', checkAdminRoute);

    return () => {
      window.removeEventListener('hashchange', checkAdminRoute);
      window.removeEventListener('popstate', checkAdminRoute);
    };
  }, []);

  const handleCloseAdmin = () => {
    setIsSheetConfigOpen(false);
    // Limpiar hash o query sin recargar la página si entró por ahí
    if (window.location.hash === '#admin' || window.location.hash === '#gestion') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } else if (window.location.pathname.includes('/admin') || window.location.pathname.includes('/gestion')) {
      window.history.replaceState(null, '', `/${window.location.search}`);
    }
  };

  // Extraer categorías dinámicamente de los cursos
  const categories = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.categoria))).filter(Boolean);
    return ['Todos', ...unique];
  }, [courses]);

  const handleClearFilters = () => {
    setSelectedCategory('Todos');
    setSelectedTurno('Todos');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#191C1E] dark:bg-[#111417] dark:text-[#F7F9FC] transition-colors duration-200 print:min-h-0 print:bg-white print:text-[#1E293B]">
      <div className={`min-h-screen flex flex-col ${selectedCourse ? 'print:hidden' : ''}`}>
        {/* Barra de navegación superior institucional */}
        <Header
          currentTab={currentTab}
          onSelectTab={(tab) => {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenContact={() => setIsContactOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (currentTab !== 'cursos') setCurrentTab('cursos');
          }}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        {/* Aviso si se accedió a un enlace de un curso que ya no está disponible */}
        {unavailableCourseNotice && (
          <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/60 px-4 py-3 animate-in fade-in duration-200">
            <div className="mx-auto flex max-w-7xl items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 text-amber-950 dark:text-amber-100">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                <p className="text-xs sm:text-sm font-medium leading-snug">
                  <span className="font-bold">Curso no disponible:</span> El curso al que intentaste acceder ya no se encuentra en la oferta vigente. Podés explorar todos los cursos activos a continuación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUnavailableCourseNotice(false)}
                className="rounded-lg p-1.5 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors shrink-0 cursor-pointer"
                aria-label="Cerrar aviso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Vistas Principales */}
        <main className="flex-1">
          {currentTab === 'cursos' && (
            <>
              <HeroBanner
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedTurno={selectedTurno}
                onSelectTurno={setSelectedTurno}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />

              <CourseCatalog
                courses={courses}
                onSelectCourse={handleOpenCourse}
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                selectedTurno={selectedTurno}
                onClearFilters={handleClearFilters}
                isLoading={isLoading}
                onGoToRequirements={() => {
                  setCurrentTab('requisitos');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}

          {currentTab === 'requisitos' && (
            <RequirementsView
              onOpenContact={() => setIsContactOpen(true)}
              onGoToCourses={() => setCurrentTab('cursos')}
            />
          )}

          {currentTab === 'faq' && <FaqView />}

          {currentTab === 'institucional' && (
            <InstitutionalView
              courses={courses}
              onSelectCategory={(category) => {
                setSelectedCategory(category);
                setSelectedTurno('Todos');
                setSearchQuery('');
                setCurrentTab('cursos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>

        {/* Pie de página */}
        <Footer
          onSelectTab={(tab) => {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenContact={() => setIsContactOpen(true)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />
      </div>

      {/* Modal de Detalle de Curso */}
      <CourseModal
        course={selectedCourse}
        onClose={handleCloseCourse}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* Modal de Contacto y Sede */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {/* Modal de Configuración / Estado de Google Sheets */}
      <SheetConfigModal
        isOpen={isSheetConfigOpen}
        onClose={handleCloseAdmin}
        onSync={handleSyncData}
        coursesCount={courses.length}
        skippedIncompleteDatesCount={skippedIncompleteDatesCount}
      />
    </div>
  );
}
