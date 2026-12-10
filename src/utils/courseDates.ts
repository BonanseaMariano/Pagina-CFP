import { CourseStatus } from '../types';

export interface NormalizedCourseDates {
  inicioInscripcion: string; // YYYY-MM-DD
  finInscripcion: string; // YYYY-MM-DD
  inicioCursada: string; // YYYY-MM-DD
  finCursada: string; // YYYY-MM-DD
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

function isValidYmd(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function toIsoYmd(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return toIsoYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/**
 * Parsea fechas de Google Sheets en formato argentino (DD/MM/AAAA, D/M/AAAA, DD-MM-AAAA)
 * o ISO (AAAA-MM-DD, AAAA/MM/DD) a una clave calendario YYYY-MM-DD sin desfase de zona horaria.
 */
export function parseCalendarDate(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const clean = raw.trim();
  if (!clean) return null;

  // Quitar componente horario si existiera (ej: "15/03/2026 00:00:00" o "2026-03-15T00:00:00Z")
  const datePart = clean.split(/[T\s]/)[0];

  // Formato ISO: YYYY-MM-DD o YYYY/MM/DD
  const isoMatch = datePart.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    return isValidYmd(year, month, day) ? toIsoYmd(year, month, day) : null;
  }

  // Formato latino/argentino por defecto: DD/MM/YYYY o DD-MM-YYYY (también tolera año de 2 dígitos)
  const dmyMatch = datePart.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    let year = Number(dmyMatch[3]);
    if (year < 100) {
      year += 2000;
    }

    // Por defecto asumimos DD/MM/AAAA (Argentina). Si el segundo valor es > 12 y el primero <= 12,
    // recuperamos automáticamente el formato MM/DD/AAAA de planillas configuradas en inglés.
    if (first <= 12 && second > 12) {
      return isValidYmd(year, first, second) ? toIsoYmd(year, first, second) : null;
    }

    return isValidYmd(year, second, first) ? toIsoYmd(year, second, first) : null;
  }

  return null;
}

/**
 * Devuelve la fecha actual (YYYY-MM-DD) en la zona horaria oficial de Argentina
 * para evitar cambios anticipados por diferencia UTC.
 */
export function getArgentinaTodayIso(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Buenos_Aires',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback a fecha local del navegador
  }

  return toIsoYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/**
 * Valida que las 4 fechas estén completas y sean válidas.
 * Si falta alguna fecha o es ilegible devuelve null (el curso queda oculto).
 * Si las 4 existen pero están invertidas o superpuestas, las corrige defensivamente
 * para garantizar: inicioInscripcion <= finInscripcion < inicioCursada <= finCursada.
 */
export function normalizeAndValidateCourseDates(
  rawInicioInsc: string | undefined,
  rawFinInsc: string | undefined,
  rawInicioCurs: string | undefined,
  rawFinCurs: string | undefined
): NormalizedCourseDates | null {
  let inicioInscripcion = parseCalendarDate(rawInicioInsc);
  let finInscripcion = parseCalendarDate(rawFinInsc);
  let inicioCursada = parseCalendarDate(rawInicioCurs);
  let finCursada = parseCalendarDate(rawFinCurs);

  if (!inicioInscripcion || !finInscripcion || !inicioCursada || !finCursada) {
    return null;
  }

  // 1. Asegurar inicio <= fin en inscripción
  if (inicioInscripcion > finInscripcion) {
    [inicioInscripcion, finInscripcion] = [finInscripcion, inicioInscripcion];
  }

  // 2. Asegurar inicio <= fin en cursada
  if (inicioCursada > finCursada) {
    [inicioCursada, finCursada] = [finCursada, inicioCursada];
  }

  // 3. Si el bloque de inscripción empezó igual o después del inicio de cursada, ordenar las 4 fechas
  if (inicioInscripcion >= inicioCursada) {
    const sorted = [inicioInscripcion, finInscripcion, inicioCursada, finCursada].sort();
    inicioInscripcion = sorted[0];
    finInscripcion = sorted[1];
    inicioCursada = sorted[2];
    finCursada = sorted[3];
  }

  // 4. Evitar que finInscripcion sobrepase o pise inicioCursada
  if (finInscripcion >= inicioCursada) {
    const dayBeforeCursada = addDaysIso(inicioCursada, -1);
    if (dayBeforeCursada >= inicioInscripcion) {
      finInscripcion = dayBeforeCursada;
    } else {
      finInscripcion = inicioInscripcion;
    }
  }

  return {
    inicioInscripcion,
    finInscripcion,
    inicioCursada,
    finCursada,
  };
}

/**
 * Calcula el estado automático del curso en base al día actual en Argentina.
 */
export function calculateCourseStatusFromDates(
  dates: NormalizedCourseDates,
  todayIso: string = getArgentinaTodayIso()
): CourseStatus {
  if (todayIso < dates.inicioInscripcion) {
    return 'Próximamente';
  }
  if (todayIso <= dates.finInscripcion) {
    return 'Inscripciones Abiertas';
  }
  if (todayIso < dates.inicioCursada) {
    return 'Inscripción Cerrada';
  }
  if (todayIso <= dates.finCursada) {
    return 'Cursando';
  }
  return 'Finalizado';
}

/**
 * Formatea una fecha ISO YYYY-MM-DD al formato argentino DD/MM/AAAA.
 */
export function formatDateAr(isoDate?: string): string {
  if (!isoDate) return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Formatea un período de fechas como "DD/MM/AAAA al DD/MM/AAAA" (o un solo día si coinciden).
 */
export function formatDateRangeAr(startIso?: string, endIso?: string): string {
  const start = formatDateAr(startIso);
  const end = formatDateAr(endIso);
  if (start && end) {
    return start === end ? start : `${start} al ${end}`;
  }
  return start || end || '';
}
