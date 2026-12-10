import React from 'react';
import { CheckCircle2, UserCheck, ShieldCheck } from 'lucide-react';

interface RequirementsViewProps {
  onOpenContact: () => void;
  onGoToCourses: () => void;
}

export const RequirementsView: React.FC<RequirementsViewProps> = ({ onOpenContact, onGoToCourses }) => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="border-b border-[#E2E8F0] dark:border-[#2A3038] pb-6">
        <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0F2D59] dark:text-[#F7F9FC]">
          Requisitos de Ingreso y Matriculación
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#44474F] dark:text-slate-300 max-w-3xl">
          El Centro de Formación Profesional N° 651 es una institución pública y gratuita. Toda
          postulación requiere la entrega presencial de la documentación en la Sede
          Central para la validación de vacante.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#EBF0F7] dark:bg-[#191C1E] px-3.5 py-2 text-xs font-semibold text-[#0F2D59] dark:text-[#E2E8F0] border border-[#CBD5E1]/70 dark:border-[#2E3640]">
          <ShieldCheck className="h-4 w-4 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
          <span>
            Los títulos son emitidos por el Ministerio de Educación y avalados por el Instituto Nacional de Educación Técnica (INET) y el Consejo Federal de Educación.
          </span>
        </div>
      </div>

      {/* 3 Steps Process */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] p-6 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2D59] text-white font-heading font-bold text-lg mb-4 dark:ring-1 dark:ring-white/15">
            1
          </div>
          <h3 className="font-heading text-lg font-bold text-[#0F2D59] dark:text-[#F7F9FC]">Elegir el Curso</h3>
          <p className="mt-2 text-xs sm:text-sm text-[#44474F] dark:text-slate-300 leading-relaxed">
            Revisá la oferta formativa disponible, horarios de cursada y requerimientos específicos de
            cada curso.
          </p>
          <button
            onClick={onGoToCourses}
            className="mt-4 text-xs font-bold text-[#008CA8] dark:text-[#38C6E3] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Ver catálogo de cursos →
          </button>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] p-6 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008CA8] text-white font-heading font-bold text-lg mb-4">
            2
          </div>
          <h3 className="font-heading text-lg font-bold text-[#0F2D59] dark:text-[#F7F9FC]">Reunir Documentación</h3>
          <p className="mt-2 text-xs sm:text-sm text-[#44474F] dark:text-slate-300 leading-relaxed">
            Prepará fotocopia de DNI, certificado de estudios previos, 1 foto carnet 4x4 y el resto de documentacion solicitada por el curso de tu interes.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] p-6 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8232C] text-white font-heading font-bold text-lg mb-4">
            3
          </div>
          <h3 className="font-heading text-lg font-bold text-[#0F2D59] dark:text-[#F7F9FC]">Presentación en Sede</h3>
          <p className="mt-2 text-xs sm:text-sm text-[#44474F] dark:text-slate-300 leading-relaxed">
            Acercate a Secretaría Académica en Rosales 695 en las fechas y horarios de atención
            establecidos donde podras informarte más sobre el curso y presentar la documentación para tu inscripción.
          </p>
        </div>
      </div>

      {/* Requisitos Generales de Ingreso */}
      <div className="rounded-2xl border border-[#CBD5E1] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] p-6 sm:p-7 shadow-2xs">
        <div>
          <div className="flex items-center gap-3 text-[#0F2D59] dark:text-[#F7F9FC] mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4F7] dark:bg-[#008CA8]/20 text-[#008CA8] dark:text-[#52CCE5]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#008CA8] dark:text-[#38C6E3]">
                Cursada
              </span>
              <h2 className="font-heading text-lg sm:text-xl font-bold">
                Requisitos Generales
              </h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#44474F] dark:text-slate-300 leading-relaxed mb-4">
            Condiciones académicas y de edad necesarias para completar los cursos:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-3.5">
              <CheckCircle2 className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading text-xs sm:text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                  Edad: Mayores de 18 Años
                </h4>
                <p className="text-xs text-[#44474F] dark:text-slate-300 mt-0.5">
                  El ingreso es para mayores de 18 años. Solo pueden ingresar menores de 18 que cumplan los 18 años durante la cursada; menores que no cumplan los 18 años durante la cursada no pueden ingresar.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-3.5">
              <CheckCircle2 className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading text-xs sm:text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                  Nivel Educativo Previo
                </h4>
                <p className="text-xs text-[#44474F] dark:text-slate-300 mt-0.5">
                  Estudios primarios o secundarios completos segun el cursos; y módulo correlativo aprobado para especialidades técnicas avanzadas si aplica*.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-3.5">
              <CheckCircle2 className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading text-xs sm:text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                  Compromiso de Asistencia y Prácticas
                </h4>
                <p className="text-xs text-[#44474F] dark:text-slate-300 mt-0.5">
                  Cumplimiento del 85% de asistencia presencial a los talleres y cumplimiento del reglamento académico.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#14171A] p-3.5">
              <CheckCircle2 className="h-5 w-5 text-[#008CA8] dark:text-[#38C6E3] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading text-xs sm:text-sm font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                  Acreditación y Títulos Oficiales
                </h4>
                <p className="text-xs text-[#44474F] dark:text-slate-300 mt-0.5">
                  Aprobación de instancias evaluativas y prácticas (mínimo 7). Los títulos son emitidos por el Ministerio de Educación y avalados por el Instituto Nacional de Educación Técnica (INET) y el Consejo Federal de Educación.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#2A3038] text-xs text-slate-500 dark:text-slate-400">
          * Cada curso o especialidad en el catálogo detalla si exige algún requisito técnico correlativo previo.
        </div>
      </div>

      {/* Venue and Office Hours Card */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2A3038] bg-[#F7F9FC] dark:bg-[#191C1E] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-heading text-lg font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
            ¿Tenés dudas?
          </h3>
          <p className="text-xs sm:text-sm text-[#44474F] dark:text-slate-300 mt-1">
            Secretaría Académica atiende en Sede Central Rosales 695, Puerto Madryn.
          </p>
        </div>
        <button
          onClick={onOpenContact}
          className="shrink-0 rounded-xl bg-[#0F2D59] dark:bg-[#008CA8] px-6 py-3 text-sm font-bold text-white hover:bg-[#00183b] dark:hover:bg-[#00738A] transition-colors shadow-xs cursor-pointer"
        >
          Ver Horarios y Mapa de Sede
        </button>
      </div>
    </div>
  );
};
