import React from 'react';
import { Course } from '../types';
import { CourseStatusBadge } from './CourseStatusBadge';
import { CFP_FACADE_IMAGE } from '../data/cfpFacadeImage';
import { Clock, MapPin, Award, ChevronRight, AlertCircle } from 'lucide-react';
import { getCategoryIcon, getCategoryTheme } from '../utils/categoryIcons';

interface CourseCardProps {
  course: Course;
  onSelect: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onSelect }) => {
  const categoryTheme = getCategoryTheme(course.categoria);
  const categoryIcon = getCategoryIcon(course.categoria, 'h-3.5 w-3.5 shrink-0');
  const isOpenEnrollment = course.estado.toLowerCase().includes('abierta');

  const certs =
    course.certificaciones && course.certificaciones.length > 0
      ? course.certificaciones
      : course.certificacion
      ? course.certificacion.split(/[;|•\n]/).map((s) => s.trim()).filter(Boolean)
      : [];

  return (
    <div
      onClick={() => onSelect(course)}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#2A3038] bg-white dark:bg-[#191C1E] transition-all duration-200 hover:-translate-y-1 hover:border-[#008CA8] dark:hover:border-[#38C6E3] hover:shadow-lg dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] cursor-pointer"
    >
      {/* Category Brand Gradient Bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${categoryTheme.accentBarClass}`} />

      {/* Top Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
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
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

        {/* Category Pill Tag */}
        <div className="absolute top-3 left-3 z-10 max-w-[calc(100%-1.5rem)] xl:max-w-[calc(100%-11.5rem)]">
          <div className="inline-flex max-w-full rounded-full bg-white dark:bg-[#191C1E]/92 backdrop-blur-xs shadow-xs">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold max-w-full ${categoryTheme.pillClass}`}
            >
              {categoryIcon}
              <span className="truncate">{course.categoria}</span>
            </div>
          </div>
        </div>

        {/* Status Badge: Bottom-right on mobile/tablet/laptop, top-right on wide desktop (xl+) */}
        <div className="absolute bottom-3 right-3 z-10 xl:bottom-auto xl:top-3 xl:right-3">
          <CourseStatusBadge status={course.estado} variant="card" />
        </div>

        {/* Bottom image overlay with Shift / Turno */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center text-white text-xs font-medium">
          <span className="rounded-md bg-black/70 px-2 py-0.5 backdrop-blur-xs shadow-2xs">
            Turno {course.turno}
          </span>
        </div>
      </div>

      {/* Urgent Enrollment Callout (Only when Inscripciones Abiertas) */}
      {isOpenEnrollment && (
        <div className="flex items-center justify-between gap-2 bg-[#C8232C] px-4 py-1.5 text-white">
          <span className="inline-flex items-center gap-1.5 font-heading text-xs font-extrabold tracking-wide whitespace-nowrap">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>¡Cupos Limitados!</span>
          </span>
          <span className="text-[11px] font-medium text-white/90 truncate">
            Por orden de llegada
          </span>
        </div>
      )}

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span className={`font-bold truncate ${categoryTheme.textClass}`}>{course.categoria}</span>
          <span className="font-medium text-slate-400 dark:text-slate-500 shrink-0">{course.duracion}</span>
        </div>

        <h3 className="font-heading text-lg font-bold leading-snug text-[#0F2D59] dark:text-[#F7F9FC] group-hover:text-[#008CA8] dark:group-hover:text-[#38C6E3] transition-colors">
          {course.titulo}
        </h3>

        <p className="mt-2 text-xs text-[#44474F] dark:text-slate-300 line-clamp-2 leading-relaxed">
          {course.descripcion || course.perfilEgreso}
        </p>

        {/* Metadata Details */}
        <div className="mt-4 pt-4 border-t border-[#F1F5F9] dark:border-[#262C34] space-y-2 text-xs text-[#44474F] dark:text-slate-300">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
            <span className="truncate">{course.horariosTurno}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#C8232C] dark:text-[#F87171] shrink-0" />
            <span className="truncate">{course.aula} ({course.sede.split(',')[0]})</span>
          </div>
          {certs.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              {certs.map((cert, idx) => (
                <div key={idx} className="flex items-center gap-2 text-slate-700 dark:text-slate-300" title={cert}>
                  <Award className="h-3.5 w-3.5 text-[#008CA8] dark:text-[#38C6E3] shrink-0" />
                  <span className="truncate text-[11px] font-medium text-[#191C1E] dark:text-slate-200">{cert}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="border-t border-[#F1F5F9] dark:border-[#262C34] bg-[#F7F9FC] dark:bg-[#15181B] px-5 py-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#0F2D59] dark:text-[#E2E8F0]">
          Mas Información
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#242A30] text-[#0F2D59] dark:text-[#F7F9FC] shadow-2xs group-hover:bg-[#0F2D59] dark:group-hover:bg-[#008CA8] group-hover:text-white transition-colors">
          <ChevronRight className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
};
