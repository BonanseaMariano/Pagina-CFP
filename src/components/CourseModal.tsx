import React, { useState, useEffect, useMemo } from 'react';
import { Course } from '../types';
import { CourseStatusBadge } from './CourseStatusBadge';
import { CfpLogo } from './CfpLogo';
import { CFP_FACADE_IMAGE } from '../data/cfpFacadeImage';
import { getCategoryIcon, getCategoryTheme } from '../utils/categoryIcons';
import { downloadCoursePdf, formatGenerationTimestamp } from '../utils/coursePrintHelper';
import { formatDateRangeAr } from '../utils/courseDates';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Clock,
  FolderCheck,
  BookOpen,
  MapPin,
  Share2,
  Printer,
  FileDown,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Building,
  FileText,
  Award,
  UserCheck,
  GraduationCap,
} from 'lucide-react';

interface CourseModalProps {
  course: Course | null;
  onClose: () => void;
  onOpenContact: () => void;
}

type ModalTabId = 'plan' | 'perfil' | 'requisitos' | 'documentacion' | 'horarios';

interface ModalTabDef {
  id: ModalTabId;
  label: string;
  icon: React.ElementType;
  headerIcon?: React.ElementType;
}

export const CourseModal: React.FC<CourseModalProps> = ({ course, onClose, onOpenContact }) => {
  const hasPlanEstudio = Boolean(
    course?.planEstudio && course.planEstudio.some((m) => m.nombre && m.nombre.trim().length > 0)
  );
  const hasPerfilEgreso = Boolean(course?.perfilEgreso && course.perfilEgreso.trim().length > 0);

  const visibleTabs = useMemo<ModalTabDef[]>(() => {
    const tabs: ModalTabDef[] = [];
    if (hasPlanEstudio) {
      tabs.push({ id: 'plan', label: 'Plan de Estudio', icon: BookOpen });
    }
    if (hasPerfilEgreso) {
      tabs.push({ id: 'perfil', label: 'Perfil de Egreso', icon: GraduationCap });
    }
    tabs.push(
      { id: 'requisitos', label: 'Requisitos', icon: CheckCircle2 },
      { id: 'documentacion', label: 'Documentación', icon: FolderCheck },
      { id: 'horarios', label: 'Días, Horarios y Sede', icon: Clock, headerIcon: Calendar }
    );
    return tabs;
  }, [hasPlanEstudio, hasPerfilEgreso]);

  const [activeTab, setActiveTab] = useState<ModalTabId>('requisitos');
  const [copied, setCopied] = useState(false);
  const [printNotice, setPrintNotice] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string>(() => formatGenerationTimestamp());

  // Touch swipe state for cycling between tabs
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const effectiveTab: ModalTabId = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : visibleTabs[0].id;

  const currentTabIndex = Math.max(0, visibleTabs.findIndex((t) => t.id === effectiveTab));
  const CurrentIcon = visibleTabs[currentTabIndex].icon;

  const handlePrevTab = () => {
    const prevIndex = (currentTabIndex - 1 + visibleTabs.length) % visibleTabs.length;
    setActiveTab(visibleTabs[prevIndex].id);
  };

  const handleNextTab = () => {
    const nextIndex = (currentTabIndex + 1) % visibleTabs.length;
    setActiveTab(visibleTabs[nextIndex].id);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || touchStartY === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // Trigger only if horizontal swipe exceeds 45px and is predominantly horizontal
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < 0) {
        handleNextTab();
      } else {
        handlePrevTab();
      }
    }
    setTouchStartX(null);
    setTouchStartY(null);
  };

  useEffect(() => {
    // Reset tab to the first available section when course changes
    if (course) {
      const firstHasPlan = Boolean(
        course.planEstudio && course.planEstudio.some((m) => m.nombre && m.nombre.trim().length > 0)
      );
      const firstHasPerfil = Boolean(course.perfilEgreso && course.perfilEgreso.trim().length > 0);
      setActiveTab(firstHasPlan ? 'plan' : firstHasPerfil ? 'perfil' : 'requisitos');
      setGeneratedAt(formatGenerationTimestamp());
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [course]);

  if (!course) return null;

  const certs =
    course.certificaciones && course.certificaciones.length > 0
      ? course.certificaciones
      : course.certificacion
      ? course.certificacion.split(/[;|•\n]/).map((s) => s.trim()).filter(Boolean)
      : [];

  const certificationsSection =
    certs.length > 0 ? (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex items-start gap-2.5 text-[#0F2D59] dark:text-[#F7F9FC]">
          <ShieldCheck className="h-4.5 w-4.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-heading text-sm sm:text-base font-bold">
              {certs.length > 1 ? 'Certificaciones Otorgadas al Finalizar' : 'Certificación Otorgada al Finalizar'}
            </h3>
            <p className="text-[11px] text-[#44474F] dark:text-slate-400 mt-0.5 leading-relaxed">
              Los títulos son emitidos por el Ministerio de Educación y avalados por el Instituto Nacional de Educación Técnica (INET) y el Consejo Federal de Educación.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          {certs.map((cert, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3.5 shadow-2xs"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E6F4F7] dark:bg-[#008CA8]/20 text-[#008CA8] dark:text-[#52CCE5]">
                <Award className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs sm:text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC] block">
                  {cert}
                </span>
                <span className="text-[11px] text-[#44474F] dark:text-slate-400 block mt-0.5">
                  Título oficial emitido por el Ministerio de Educación y avalado por el INET y el Consejo Federal de Educación.
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null;

  const buildCourseShareUrl = (): string => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('curso', course.id);
      if (url.hash === '#admin' || url.hash === '#gestion') {
        url.hash = '';
      }
      return url.toString();
    } catch {
      return `${window.location.origin}/?curso=${encodeURIComponent(course.id)}`;
    }
  };

  const copyShareUrlToClipboard = async (shareUrl: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShare = () => {
    const shareUrl = buildCourseShareUrl();
    if (navigator.share) {
      navigator
        .share({
          title: `${course.titulo} - CFP N° 651`,
          text: `Consultá el curso gratuito de ${course.titulo} en el CFP N° 651 Puerto Madryn.`,
          url: shareUrl,
        })
        .catch((err) => {
          // Si falla el diálogo nativo (no cancelación del usuario), copiar enlace como respaldo
          if (err?.name !== 'AbortError') {
            copyShareUrlToClipboard(shareUrl);
          }
        });
    } else {
      copyShareUrlToClipboard(shareUrl);
    }
  };

  const categoryTheme = getCategoryTheme(course.categoria);
  const isFinalizado = course.estado === 'Finalizado';
  const isOpenEnrollment = course.estado.toLowerCase().includes('abierta');
  const inscriptionPeriod = isFinalizado
    ? ''
    : formatDateRangeAr(course.inicioInscripcion, course.finInscripcion);
  const cursadaPeriod = isFinalizado
    ? ''
    : formatDateRangeAr(course.inicioCursada, course.finCursada);

  const handlePrint = () => {
    setPrintNotice(null);
    setGeneratedAt(formatGenerationTimestamp());

    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }

    let beforePrintFired = false;
    const onBeforePrint = () => {
      beforePrintFired = true;
    };
    const onAfterPrint = () => {
      document.body.style.overflow = 'hidden';
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };

    // Unlock scroll so browsers print all pages of the course sheet instead of clipping to 1 viewport
    document.body.style.overflow = 'visible';
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);

    try {
      window.print();
    } catch {
      // Fall through to sandbox fallback
    }

    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
      document.body.style.overflow = 'hidden';

      // If running inside a sandboxed preview iframe that silently blocks window.print(),
      // generate and download a real A4 PDF directly instead.
      if (!beforePrintFired && inIframe) {
        downloadCoursePdf(course, certs);
        setPrintNotice(
          'Esta vista previa embebida bloquea la ventana de impresión del navegador, por lo que se descargó directamente la ficha en PDF (en la web publicada abre la impresora del navegador).'
        );
        window.setTimeout(() => setPrintNotice(null), 6500);
      }
    }, 350);
  };

  const handleDownloadPdf = () => {
    setPrintNotice(null);
    downloadCoursePdf(course, certs);
  };

  const printableDocs =
    course.documentacion && course.documentacion.length > 0
      ? course.documentacion
      : [
          'Fotocopia de DNI (anverso y reverso)',
          'Certificado de escolaridad primaria o secundaria según corresponda',
          '1 Foto carnet 4x4 para legajo estudiantil',
        ];

  return (
    <>
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="print:hidden fixed inset-0 z-50 overflow-y-auto bg-[#00183b]/60 dark:bg-black/75 backdrop-blur-xs p-2.5 sm:p-4 md:p-6 lg:p-8 animate-in fade-in duration-200 flex justify-center items-start"
      >
        <div className="relative my-4 sm:my-6 w-full max-w-6xl rounded-2xl bg-white dark:bg-[#191C1E] shadow-2xl border border-[#E2E8F0] dark:border-[#2A3038] overflow-hidden">
          {/* Category Brand Gradient Bar */}
          <div className={`h-1.5 w-full bg-gradient-to-r ${categoryTheme.accentBarClass}`} />

          {/* Header with Badges and Close Button */}
          <div className="border-b border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Top Badges Row */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Category Badge */}
                <div className="inline-flex rounded-full bg-white dark:bg-[#191C1E] shadow-2xs">
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${categoryTheme.pillClass}`}
                  >
                    {getCategoryIcon(course.categoria, 'h-3.5 w-3.5 shrink-0')}
                    <span>{course.categoria}</span>
                  </div>
                </div>

                {/* Enrollment Status Badge */}
                <CourseStatusBadge
                  status={course.estado}
                  ciclo={course.ciclo}
                  variant="modal"
                />

                {/* Official Chubut Ministry Seal / Certificates Badges */}
                {certs.length > 0 ? (
                  certs.map((cert, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF0F7] dark:bg-[#22272D] px-3 py-1 text-xs font-semibold text-[#0F2D59] dark:text-[#E2E8F0] border border-[#CBD5E1]/60 dark:border-[#323A44] shadow-2xs max-w-full"
                      title={cert}
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                      <span className="truncate max-w-[260px] sm:max-w-none">{cert}</span>
                    </div>
                  ))
                ) : (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF0F7] dark:bg-[#22272D] px-3 py-1 text-xs font-semibold text-[#0F2D59] dark:text-[#E2E8F0]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                    <span>Título Oficial • Ministerio de Educación / INET / CFE</span>
                  </div>
                )}
              </div>

              {/* Action Buttons & Close */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleShare}
                  title="Compartir enlace del curso"
                  className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-[#242A30] hover:text-[#0F2D59] dark:hover:text-[#F7F9FC] transition-colors cursor-pointer"
                  aria-label="Compartir"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  title="Descargar ficha del curso en PDF"
                  className="inline-flex rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-[#242A30] hover:text-[#0F2D59] dark:hover:text-[#F7F9FC] transition-colors cursor-pointer"
                  aria-label="Descargar PDF"
                >
                  <FileDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  title="Imprimir ficha del curso"
                  className="inline-flex rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-[#242A30] hover:text-[#0F2D59] dark:hover:text-[#F7F9FC] transition-colors cursor-pointer"
                  aria-label="Imprimir ficha"
                >
                  <Printer className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-[#242A30] hover:text-[#C8232C] dark:hover:text-[#F87171] transition-colors ml-1 cursor-pointer"
                  aria-label="Cerrar modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {copied && (
              <div className="mt-2 text-right text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                ✓ ¡Enlace del curso copiado al portapapeles!
              </div>
            )}

            {printNotice && (
              <div className="mt-2 rounded-lg border border-[#008CA8]/30 dark:border-[#38C6E3]/35 bg-[#E6F4F7] dark:bg-[#008CA8]/15 px-3 py-2 text-xs font-medium text-[#0F2D59] dark:text-[#E2E8F0] animate-in fade-in">
                {printNotice}
              </div>
            )}

          {/* Course Main Title & Subtitle */}
          <div className="mt-3 sm:mt-4">
            <h1 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#0F2D59] dark:text-[#F7F9FC]">
              {course.titulo}
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#44474F] dark:text-slate-300">
              <span className={`font-bold ${categoryTheme.textClass}`}>{course.categoria}</span>{' '}
              <span className="text-[#747780] dark:text-slate-500">•</span> {course.gratuito}
            </p>
            {course.descripcion && (
              <p className="mt-2.5 text-xs sm:text-sm text-[#334155] dark:text-slate-300 leading-relaxed max-w-4xl">
                {course.descripcion}
              </p>
            )}
            {isOpenEnrollment && (
              <div className="mt-3 flex items-start sm:items-center gap-2.5 rounded-xl border border-[#C8232C]/35 dark:border-[#C8232C]/55 bg-[#FFF1F2] dark:bg-[#C8232C]/15 px-3.5 py-2.5 max-w-4xl">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#C8232C] text-white shadow-2xs mt-0.5 sm:mt-0">
                  <AlertCircle className="h-4 w-4" />
                </span>
                <p className="text-xs sm:text-sm leading-snug text-[#191C1E] dark:text-slate-200">
                  <strong className="font-heading font-extrabold text-[#C8232C] dark:text-[#FCA5A5]">
                    ¡Cupos Limitados!
                  </strong>{' '}
                  Las vacantes se asignan presencialmente por orden de llegada con la documentación completa. Acercate cuanto antes a concretar tu inscripción.
                </p>
              </div>
            )}
            {(inscriptionPeriod || cursadaPeriod) && (
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                {inscriptionPeriod && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#1F2429] px-2.5 py-1 text-xs text-[#0F2D59] dark:text-[#F7F9FC] shadow-2xs">
                    <Calendar className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                    <span className="font-semibold text-[#44474F] dark:text-slate-400">Inscripción:</span>
                    <span className="font-bold">{inscriptionPeriod}</span>
                  </div>
                )}
                {cursadaPeriod && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#1F2429] px-2.5 py-1 text-xs text-[#0F2D59] dark:text-[#F7F9FC] shadow-2xs">
                    <Clock className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                    <span className="font-semibold text-[#44474F] dark:text-slate-400">Cursada (estimativa):</span>
                    <span className="font-bold">{cursadaPeriod}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tabs Bar & Consultar Vacante */}
          <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-between gap-3 border-t border-[#E2E8F0] dark:border-[#2A3038] pt-3">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5">
              {visibleTabs.map((tab) => {
                const TabIcon = tab.headerIcon || tab.icon;
                const isActive = effectiveTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#0F2D59] text-white shadow-xs dark:ring-1 dark:ring-[#38C6E3]/35'
                        : 'text-[#44474F] dark:text-slate-300 hover:bg-white dark:hover:bg-[#242A30] hover:text-[#0F2D59] dark:hover:text-white'
                    }`}
                  >
                    <TabIcon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={onOpenContact}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8232C] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#A61A22] transition-colors active:scale-98 lg:ml-auto cursor-pointer"
            >
              <MapPin className="h-4 w-4" />
              <span>Consultar Vacante</span>
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
            {/* Dynamic Tab Content (Left column on desktop, order-2 on mobile) */}
            <div
              className="lg:col-span-7 flex flex-col gap-5 order-2 lg:order-1 touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {/* Active Tab Header with Navigation Arrows & Swipe Controls */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F8FAFC] dark:bg-[#14171A] p-3 sm:p-3.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handlePrevTab}
                    aria-label={`Ver anterior: ${visibleTabs[(currentTabIndex - 1 + visibleTabs.length) % visibleTabs.length].label}`}
                    title={`Anterior: ${visibleTabs[(currentTabIndex - 1 + visibleTabs.length) % visibleTabs.length].label}`}
                    className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#323A44] bg-white dark:bg-[#1F2429] text-[#0F2D59] dark:text-[#F7F9FC] hover:bg-[#008CA8] hover:text-white hover:border-[#008CA8] active:scale-95 transition-all shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <div className="flex flex-col items-center text-center min-w-0 px-2">
                    <div className="flex items-center justify-center gap-2 text-[#0F2D59] dark:text-[#F7F9FC]">
                      <CurrentIcon className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                      <h2 className="font-heading text-sm sm:text-base lg:text-lg font-bold truncate">
                        {visibleTabs[currentTabIndex].label}
                      </h2>
                    </div>

                    {/* Interactive dots for direct selection & swipe visual cues */}
                    <div className="flex items-center gap-2 mt-1.5">
                      {visibleTabs.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          aria-label={`Ir a ${tab.label}`}
                          className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                            effectiveTab === tab.id
                              ? 'w-6 bg-[#008CA8] dark:bg-[#38C6E3]'
                              : 'w-2 bg-[#CBD5E1] dark:bg-[#3A434E] hover:bg-slate-400 dark:hover:bg-slate-500'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 lg:hidden mt-1 font-medium">
                      Tocá las flechas o deslizá hacia los lados
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextTab}
                    aria-label={`Ver siguiente: ${visibleTabs[(currentTabIndex + 1) % visibleTabs.length].label}`}
                    title={`Siguiente: ${visibleTabs[(currentTabIndex + 1) % visibleTabs.length].label}`}
                    className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#323A44] bg-white dark:bg-[#1F2429] text-[#0F2D59] dark:text-[#F7F9FC] hover:bg-[#008CA8] hover:text-white hover:border-[#008CA8] active:scale-95 transition-all shadow-xs cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {effectiveTab === 'plan' && hasPlanEstudio && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  <div className="flex flex-col gap-3">
                    {course.planEstudio.map((mod) => (
                      <div
                        key={mod.numero}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3.5 sm:p-4 transition-all hover:border-[#008CA8]/50 dark:hover:border-[#38C6E3]/50"
                      >
                        <h4 className="font-heading text-sm sm:text-base font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                          {mod.nombre}
                        </h4>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {effectiveTab === 'perfil' && hasPerfilEgreso && course.perfilEgreso && (
                <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                  <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-4 sm:p-5 shadow-2xs space-y-3">
                    <div className="flex items-center gap-2.5 text-[#0F2D59] dark:text-[#F7F9FC]">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F7] dark:bg-[#008CA8]/20 text-[#008CA8] dark:text-[#52CCE5]">
                        <GraduationCap className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h3 className="font-heading text-sm sm:text-base font-bold">
                          Alcance y Capacidades del Egresado
                        </h3>
                        <p className="text-[11px] text-[#747780] dark:text-slate-400">
                          Competencias técnicas y laborales adquiridas al finalizar la formación
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-[#F1F5F9] dark:border-[#2A3038] pt-3 text-xs sm:text-sm text-[#334155] dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {course.perfilEgreso}
                    </div>
                  </div>
                </div>
              )}

              {effectiveTab === 'requisitos' && (
                <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                  {/* Banner de Edad de Ingreso */}
                  <div className="rounded-xl border border-[#CBD5E1] dark:border-[#2F3741] bg-[#F7F9FC] dark:bg-[#14171A] p-3.5 flex items-start gap-3">
                    <UserCheck className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-[#0F2D59] dark:text-[#F7F9FC] block">Condición de Edad para el Ingreso:</span>
                      <p className="text-xs text-[#44474F] dark:text-slate-300 mt-0.5">
                        El ingreso es para mayores de 18 años. Solo pueden ingresar menores de 18 que cumplan los 18 años durante la cursada; menores que no cumplan los 18 años durante la cursada no pueden ingresar.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {course.requisitos && course.requisitos.length > 0 ? (
                      course.requisitos.map((req, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3 shadow-2xs"
                        >
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F4F7] dark:bg-[#008CA8]/20 text-[#008CA8] dark:text-[#52CCE5]">
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-[#191C1E] dark:text-slate-200">{req}</span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#323A44] bg-[#F7F9FC] dark:bg-[#14171A] p-5 text-center text-[#44474F] dark:text-slate-400 text-xs sm:text-sm">
                        Sin requisitos correlativos técnicos previos indicados para este curso.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {effectiveTab === 'documentacion' && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  <div className="flex flex-col gap-2.5">
                    {course.documentacion && course.documentacion.length > 0 ? (
                      course.documentacion.map((doc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3 shadow-2xs"
                        >
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 dark:bg-[#0F2D59]/60 text-[#0F2D59] dark:text-[#93C5FD]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-[#191C1E] dark:text-slate-200">{doc}</span>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3 shadow-2xs">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 dark:bg-[#0F2D59]/60 text-[#0F2D59] dark:text-[#93C5FD]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-[#191C1E] dark:text-slate-200">Fotocopia de DNI (anverso y reverso)</span>
                        </div>
                        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3 shadow-2xs">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 dark:bg-[#0F2D59]/60 text-[#0F2D59] dark:text-[#93C5FD]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-[#191C1E] dark:text-slate-200">Certificado de escolaridad primaria o secundaria según corresponda</span>
                        </div>
                        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#1F2429] p-3 shadow-2xs">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 dark:bg-[#0F2D59]/60 text-[#0F2D59] dark:text-[#93C5FD]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-[#191C1E] dark:text-slate-200">1 Foto carnet 4x4 para legajo estudiantil</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg bg-amber-50 dark:bg-amber-950/45 border border-amber-200 dark:border-amber-700/50 p-4 text-xs sm:text-sm text-amber-900 dark:text-amber-100 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Aclaración Importante:</span> La entrega de la documentación debe realizarse de forma presencial en la sede de cursada para confirmar la vacante definitiva.
                    </div>
                  </div>
                </div>
              )}

              {effectiveTab === 'horarios' && (
                <div className="flex flex-col gap-5 animate-in fade-in duration-200">
                  <p className="text-xs sm:text-sm text-[#44474F] dark:text-slate-300">
                    Información de cursada presencial conforme al régimen académico del Ministerio
                    de Educación del Chubut.
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {inscriptionPeriod && (
                      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                        <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                          Período de Inscripción
                        </span>
                        <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                          {inscriptionPeriod}
                        </p>
                      </div>
                    )}

                    {cursadaPeriod && (
                      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                        <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                          Período de Cursada (Estimativo)
                        </span>
                        <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                          {cursadaPeriod}
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                      <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                        Días y Franja Horaria
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                        {course.horariosTurno}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                      <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                        Carga Horaria Total
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">{course.duracion}</p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                      <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                        Espacio Físico Asignado
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">{course.aula}</p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-4">
                      <span className="text-xs font-semibold text-[#008CA8] dark:text-[#38C6E3] uppercase tracking-wider">
                        Ubicación Institucional
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">{course.sede}</p>
                    </div>
                  </div>

                  {cursadaPeriod && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/45 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-100 flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Aclaración sobre fechas de cursada:</span> Las fechas de cursada son estimativas y pueden verse sujetas a cambios o reprogramaciones por factores como licencias u otras ausencias de clases que luego deban recuperarse.
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] p-4 bg-white dark:bg-[#1F2429] flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-heading text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                        ¿Cómo llegar a la Sede Central?
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Rosales 695, Puerto Madryn, Chubut</p>
                    </div>
                    <button
                      onClick={onOpenContact}
                      className="rounded-lg bg-[#0F2D59] dark:bg-[#008CA8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00183b] dark:hover:bg-[#00738A] transition-colors cursor-pointer shrink-0"
                    >
                      Ver en Mapa y Contacto
                    </button>
                  </div>
                </div>
              )}
              {/* Certificaciones al finalizar (visible en móvil debajo de las pestañas) */}
              {certificationsSection && <div className="lg:hidden">{certificationsSection}</div>}
            </div>

            {/* Right Column on Desktop: Photo & Workshop Representation + Certifications */}
            <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-6 space-y-4">
              <div className="group relative overflow-hidden rounded-xl bg-slate-900 shadow-sm border border-[#E2E8F0] dark:border-[#2A3038]">
                <img
                  src={course.fotoLaboratorio || CFP_FACADE_IMAGE}
                  alt={course.titulo}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== CFP_FACADE_IMAGE) {
                      target.src = CFP_FACADE_IMAGE;
                    }
                  }}
                  className="h-56 sm:h-72 lg:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-102"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                {/* Bottom Caption Pill */}
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#191C1E]/85 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white shadow-md border border-white/15">
                    <Building className="h-4 w-4 text-[#6ED4F2]" />
                    <span>{course.pieFoto}</span>
                  </div>
                </div>
              </div>

              {/* Certificaciones al finalizar (visible en escritorio debajo de la foto) */}
              {certificationsSection && <div className="hidden lg:block">{certificationsSection}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Vista Imprimible Oficial A4 (se muestra únicamente al imprimir) */}
      <article className="hidden print:block bg-white text-[#1E293B] space-y-4">
        <div className="overflow-hidden rounded-xl border border-[#CBD5E1]">
          <div className={`h-2 w-full bg-gradient-to-r ${categoryTheme.accentBarClass}`} />
          <div className="bg-[#F8FAFC] p-5 space-y-3">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-3">
                <CfpLogo size={48} />
                <div>
                  <p className="font-heading text-sm font-extrabold text-[#0F2D59]">
                    Centro de Formación Profesional Nº 651
                  </p>
                  <p className="text-xs text-[#44474F]">
                    Puerto Madryn, Chubut • Educación Pública y Gratuita
                  </p>
                </div>
              </div>
              <div className="text-right text-xs text-[#44474F]">
                <p className="font-bold text-[#0F2D59]">Ficha Informativa del Curso</p>
                <p>{course.ciclo}</p>
                <p className="text-[10px] text-[#64748B] mt-0.5">Emitido: {generatedAt}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${categoryTheme.pillClass}`}
              >
                {getCategoryIcon(course.categoria, 'h-3.5 w-3.5 shrink-0')}
                <span>{course.categoria}</span>
              </span>
              <CourseStatusBadge status={course.estado} variant="card" />
              <span className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-white px-3 py-0.5 text-xs font-semibold text-[#0F2D59]">
                {course.gratuito}
              </span>
            </div>

            <div>
              <h1 className="font-heading text-2xl font-extrabold text-[#0F2D59]">
                {course.titulo}
              </h1>
              {course.descripcion && (
                <p className="mt-1.5 text-xs text-[#334155] leading-relaxed">
                  {course.descripcion}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Datos de Cursada */}
        <div className="grid grid-cols-2 gap-3 print-avoid-break">
          {inscriptionPeriod && (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
                Período de Inscripción
              </span>
              <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">{inscriptionPeriod}</p>
            </div>
          )}
          {cursadaPeriod && (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
                Período de Cursada (Estimativo)
              </span>
              <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">{cursadaPeriod}</p>
            </div>
          )}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
              Días y Franja Horaria
            </span>
            <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">
              {course.horariosTurno} (Turno {course.turno})
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
              Duración
            </span>
            <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">{course.duracion}</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
              Espacio Físico Asignado
            </span>
            <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">{course.aula}</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#008CA8]">
              Sede
            </span>
            <p className="mt-0.5 text-xs font-bold text-[#0F2D59]">{course.sede}</p>
          </div>
        </div>

        {cursadaPeriod && (
          <p className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-[11px] italic text-[#44474F] print-avoid-break">
            <strong className="not-italic text-[#0F2D59]">Aclaración sobre fechas de cursada:</strong> Las fechas de cursada son estimativas y pueden verse sujetas a cambios o reprogramaciones por factores como licencias u otras ausencias de clases que luego deban recuperarse.
          </p>
        )}

        {/* Plan de Estudio (solo si existe) */}
        {hasPlanEstudio && (
          <section className="rounded-xl border border-[#E2E8F0] p-4 print-avoid-break">
            <h2 className="font-heading text-sm font-bold text-[#0F2D59] border-b border-[#F1F5F9] pb-1.5 mb-2.5">
              Plan de Estudio
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#1E293B]">
              {course.planEstudio.map((mod) => (
                <li key={mod.numero} className="font-medium">
                  {mod.nombre}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Perfil de Egreso (solo si existe) */}
        {hasPerfilEgreso && course.perfilEgreso && (
          <section className="rounded-xl border border-[#E2E8F0] p-4 print-avoid-break">
            <h2 className="font-heading text-sm font-bold text-[#0F2D59] border-b border-[#F1F5F9] pb-1.5 mb-2.5">
              Perfil de Egreso
            </h2>
            <p className="text-xs text-[#334155] leading-relaxed whitespace-pre-line">
              {course.perfilEgreso}
            </p>
          </section>
        )}

        {/* Requisitos */}
        <section className="rounded-xl border border-[#E2E8F0] p-4 print-avoid-break">
          <h2 className="font-heading text-sm font-bold text-[#0F2D59] border-b border-[#F1F5F9] pb-1.5 mb-2.5">
            Requisitos de Ingreso
          </h2>
          <p className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-[11px] text-[#334155] mb-2.5">
            <strong className="text-[#0F2D59]">Condición de edad:</strong> El ingreso es para mayores de 18 años. Solo pueden ingresar menores de 18 que cumplan los 18 años durante la cursada; menores que no cumplan los 18 años durante la cursada no pueden ingresar.
          </p>
          {course.requisitos && course.requisitos.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#1E293B]">
              {course.requisitos.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#44474F]">
              Sin requisitos correlativos técnicos previos indicados para este curso.
            </p>
          )}
        </section>

        {/* Documentación */}
        <section className="rounded-xl border border-[#E2E8F0] p-4 print-avoid-break">
          <h2 className="font-heading text-sm font-bold text-[#0F2D59] border-b border-[#F1F5F9] pb-1.5 mb-2.5">
            Documentación a Presentar en Sede
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-xs text-[#1E293B]">
            {printableDocs.map((doc, idx) => (
              <li key={idx}>{doc}</li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-[#44474F]">
            <strong>Aclaración importante:</strong> La entrega de la documentación debe realizarse de forma presencial en la sede de cursada para confirmar la vacante definitiva.
          </p>
        </section>

        {/* Certificaciones */}
        {certs.length > 0 && (
          <section className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 print-avoid-break">
            <h2 className="font-heading text-sm font-bold text-[#0F2D59] border-b border-[#E2E8F0] pb-1.5 mb-2.5">
              {certs.length > 1 ? 'Certificaciones Otorgadas al Finalizar' : 'Certificación Otorgada al Finalizar'}
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs font-bold text-[#0F2D59]">
              {certs.map((cert, idx) => (
                <li key={idx}>{cert}</li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-[#44474F]">
              Los títulos son emitidos por el Ministerio de Educación y avalados por el Instituto Nacional de Educación Técnica (INET) y el Consejo Federal de Educación.
            </p>
          </section>
        )}

        {/* Pie Institucional */}
        <footer className="border-t border-[#CBD5E1] pt-3 text-[11px] text-[#44474F] space-y-1.5 print-avoid-break">
          <div className="flex items-center justify-between gap-4">
            <div>
              <strong>Sede Central:</strong> Rosales 695 • <strong>Anexo B° Roca:</strong> Comodoro Martín Rivadavia 750
            </div>
            <div>
              <strong>Secretaría:</strong> Lun a Vie 08:30 a 20:45 hs • Tel: (0280) 445-0651 / 447-1234
            </div>
          </div>
          <p className="text-[10px] italic text-[#64748B]">
            Documento generado el {generatedAt}. Información sujeta a vigencia de la oferta formativa y disponibilidad de cupos.
          </p>
        </footer>
      </article>
    </>
  );
};
