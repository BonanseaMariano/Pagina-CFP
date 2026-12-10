import { Course } from '../types';
import { CFP_FACADE_IMAGE } from '../data/cfpFacadeImage';
import {
  calculateCourseStatusFromDates,
  getArgentinaTodayIso,
  normalizeAndValidateCourseDates,
} from '../utils/courseDates';

const STORAGE_KEY_CUSTOM_SHEET_URL = 'cfp651_custom_sheet_url';
const STORAGE_KEY_LAST_COURSES = 'cfp651_live_courses_v5';
const STORAGE_KEY_LAST_SYNC_TIME = 'cfp651_last_sync_time';

// Normaliza textos con tildes y caracteres especiales a un slug limpio para URL
export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function getShortSedeSlug(sede: string): string {
  const normalized = slugifyText(sede);
  if (!normalized) return '';
  if (normalized.includes('anexo') || normalized.includes('roca')) return 'anexo-roca';
  if (normalized.includes('central') || normalized.includes('rosales')) return 'sede-central';
  return normalized.split('-').slice(0, 3).join('-');
}

// Transforma URLs de Google Drive o imágenes compartidas a enlace directo embebible en <img>
export function formatImageUrl(url: string): string {
  if (!url || !url.trim()) {
    // Foto real de la fachada de Sede Central Rosales 695 / CFP 651
    return CFP_FACADE_IMAGE;
  }

  const clean = url.trim();

  // Enlaces de Google Drive tipo:
  // https://drive.google.com/file/d/1A2B3C4D.../view?usp=sharing
  // https://drive.google.com/open?id=1A2B3C4D...
  // https://drive.google.com/uc?id=1A2B3C4D...
  const driveFileMatch = clean.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1200`;
  }

  const driveIdParamMatch = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (clean.includes('drive.google.com') && driveIdParamMatch && driveIdParamMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveIdParamMatch[1]}&sz=w1200`;
  }

  // Si pegaron únicamente el ID alfanumérico de archivo de Drive
  if (/^[a-zA-Z0-9_-]{28,}$/.test(clean)) {
    return `https://drive.google.com/thumbnail?id=${clean}&sz=w1200`;
  }

  // Si es un enlace de Dropbox
  if (clean.includes('dropbox.com') && clean.includes('dl=0')) {
    return clean.replace('dl=0', 'raw=1');
  }

  return clean;
}

// Source configurada por variable de entorno (si existe)
export const DEFAULT_SHEET_SOURCE = (import.meta.env.VITE_GOOGLE_SHEET_URL || '').trim();

// Extract sheet ID or return usable CSV export URL
export function formatSheetCsvUrl(rawUrl: string): string {
  if (!rawUrl || !rawUrl.trim()) return '';

  const clean = rawUrl.trim();

  // If it's already a gviz CSV URL without explicit headers=1, enforce single header row
  if (clean.includes('/gviz/tq') && !clean.includes('headers=')) {
    return `${clean}${clean.includes('?') ? '&' : '?'}headers=1`;
  }

  // If it's already a direct CSV URL
  if (clean.includes('output=csv') || clean.endsWith('.csv')) {
    return clean;
  }

  // If it's a published Google Sheet (docs.google.com/spreadsheets/d/e/2PACX-.../pubhtml)
  if (clean.includes('/pubhtml')) {
    return clean.replace('/pubhtml', '/pub?output=csv');
  }

  // Standard Google Sheets edit URL: https://docs.google.com/spreadsheets/d/{ID}/edit...
  const match = clean.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    const sheetId = match[1];
    // Check if there's a gid (sheet tab)
    const gidMatch = clean.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&headers=1${gidParam}`;
  }

  // If user only pasted sheet ID (alphanumeric with - and _)
  if (/^[a-zA-Z0-9-_]{20,}$/.test(clean)) {
    return `https://docs.google.com/spreadsheets/d/${clean}/gviz/tq?tqx=out:csv&headers=1`;
  }

  return clean;
}

// Robust CSV parser handling quotes and commas
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"';
        i++; // skip next quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip \n
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((field) => field.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((field) => field.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export interface ParsedSheetResult {
  courses: Course[];
  skippedIncompleteDatesCount: number;
}

// Convert CSV rows into Course objects with date validation and automatic status calculation
export function convertRowsToCoursesWithStats(rows: string[][]): ParsedSheetResult {
  if (rows.length < 2) return { courses: [], skippedIncompleteDatesCount: 0 };

  const headers = rows[0].map((h) =>
    h
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_]/g, '')
      .trim()
  );

  const getCol = (row: string[], ...aliases: string[]): string => {
    for (const alias of aliases) {
      const idx = headers.indexOf(alias);
      if (idx !== -1 && row[idx] !== undefined) {
        return row[idx].trim();
      }
    }
    return '';
  };

  const todayIso = getArgentinaTodayIso();
  const courses: Course[] = [];
  let skippedIncompleteDatesCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const titulo = getCol(row, 'titulo', 'title', 'nombre', 'curso', 'nombrecurso');
    if (!titulo) continue; // Skip empty rows

    const rawInicioInsc = getCol(
      row,
      'inicio_inscripcion',
      'inicioinscripcion',
      'inicio_inscripciones',
      'inicioinscripciones',
      'fecha_inicio_inscripcion'
    );
    const rawFinInsc = getCol(
      row,
      'fin_inscripcion',
      'fininscripcion',
      'fin_inscripciones',
      'fininscripciones',
      'cierre_inscripcion',
      'fecha_fin_inscripcion'
    );
    const rawInicioCurs = getCol(
      row,
      'inicio_cursada',
      'iniciocursada',
      'inicio_curso',
      'fecha_inicio_cursada'
    );
    const rawFinCurs = getCol(
      row,
      'fin_cursada',
      'fincursada',
      'fin_curso',
      'cierre_cursada',
      'fecha_fin_cursada'
    );

    // Si falta alguna de las 4 fechas o su formato es inválido, ocultar el curso del catálogo público
    const normalizedDates = normalizeAndValidateCourseDates(
      rawInicioInsc,
      rawFinInsc,
      rawInicioCurs,
      rawFinCurs
    );
    if (!normalizedDates) {
      skippedIncompleteDatesCount++;
      continue;
    }

    const baseSlug = slugifyText(titulo) || `curso-${i}`;
    const estado = calculateCourseStatusFromDates(normalizedDates, todayIso);

    const rawTurno = getCol(row, 'turno', 'horario_turno').toLowerCase();
    let turno: Course['turno'] = 'Vespertino';
    if (rawTurno.includes('man') || rawTurno.includes('mñn') || rawTurno.includes('mañ')) {
      turno = 'Mañana';
    } else if (rawTurno.includes('tar')) {
      turno = 'Tarde';
    } else {
      turno = 'Vespertino';
    }

    const rawRequisitos = getCol(row, 'requisitos', 'requisitosingreso', 'requisito');
    const requisitos = rawRequisitos
      ? rawRequisitos.split(/[;|•\n]/).map((s) => s.trim()).filter(Boolean)
      : [
          'Mayor de 18 años (solo pueden ingresar menores de 18 que cumplan los 18 años durante la cursada)',
          'Estudios primarios o secundarios según la especialidad técnica',
        ];

    const rawDocumentacion = getCol(row, 'documentacion', 'documento', 'documentos', 'papeles');
    const documentacion = rawDocumentacion
      ? rawDocumentacion.split(/[;|•\n]/).map((s) => s.trim()).filter(Boolean)
      : [
          'Fotocopia de DNI (anverso y reverso)',
          'Certificado de escolaridad autenticado',
          '1 Foto carnet 4x4 para legajo estudiantil',
        ];

    const rawPlan = getCol(row, 'planestudio', 'plan_estudio', 'modulos', 'programa');
    const planEstudio = rawPlan
      ? rawPlan
          .split(/[;|•\n]/)
          .map((item) => item.trim())
          .filter(Boolean)
          .map((item, idx) => ({
            numero: idx + 1,
            nombre: item,
            descripcion: 'Contenidos teóricos y prácticas formativas en sede.',
            horas: 60,
          }))
      : [];

    const rawFoto =
      getCol(row, 'fotolaboratorio', 'foto_laboratorio', 'foto', 'imagen', 'img', 'foto_url', 'drive', 'drive_url');
    const foto = formatImageUrl(rawFoto);

    const rawCertificacion = getCol(
      row,
      'certificacion',
      'certificaciones',
      'certificado',
      'certificados',
      'titulo_otorgado',
      'titulootorgado',
      'titulo',
      'titulos',
      'titulacion'
    );
    const certificaciones = rawCertificacion
      ? rawCertificacion.split(/[;|•\n]/).map((s) => s.trim()).filter(Boolean)
      : [];
    const certificacion = certificaciones.length > 0 ? certificaciones.join(' • ') : undefined;

    const rawPerfilEgreso = getCol(row, 'perfilegreso', 'perfil_egreso', 'salidalaboral', 'perfil').trim();

    courses.push({
      id: baseSlug,
      titulo,
      categoria: getCol(row, 'categoria', 'rubro', 'sector') || 'Formación Profesional',
      gratuito: getCol(row, 'gratuito', 'arancel') || 'Gratuito y Público',
      estado,
      inicioInscripcion: normalizedDates.inicioInscripcion,
      finInscripcion: normalizedDates.finInscripcion,
      inicioCursada: normalizedDates.inicioCursada,
      finCursada: normalizedDates.finCursada,
      ciclo: getCol(row, 'ciclo', 'periodo', 'año') || `Ciclo ${new Date().getFullYear()}`,
      certificacion,
      certificaciones: certificaciones.length > 0 ? certificaciones : undefined,
      fotoLaboratorio: foto,
      pieFoto:
        getCol(row, 'piefoto', 'pie_foto', 'epigrafe', 'lugar') ||
        'Sede Central Rosales 695 • Talleres Formativos',
      descripcion:
        getCol(row, 'descripcion', 'detalle', 'resumen', 'perfilegreso', 'perfil_egreso', 'salidalaboral', 'perfil') ||
        'Formación orientada al desarrollo de capacidades técnicas y operativas para el desempeño laboral en la región.',
      perfilEgreso: rawPerfilEgreso || undefined,
      horariosTurno:
        getCol(row, 'horariosturno', 'horarios_turno', 'horario', 'dias_horarios') ||
        `Lunes a Jueves • Turno ${turno}. Rosales 695.`,
      turno,
      duracion: getCol(row, 'duracion', 'cargahoraria', 'horas') || 'Anual',
      sede: getCol(row, 'sede', 'direccion') || 'Sede Central Rosales 695, Puerto Madryn',
      aula: getCol(row, 'aula', 'espacio') || 'Aula Taller Central',
      requisitos,
      documentacion,
      planEstudio,
      destacado: getCol(row, 'destacado', 'prioridad').toLowerCase() === 'si' || i <= 3,
    });
  }

  // Asegurar IDs únicos cuando existen cursos con el mismo título (desempate por turno, sede o sufijo numérico)
  const baseCounts = new Map<string, number>();
  const baseTurnoCounts = new Map<string, number>();

  for (const course of courses) {
    baseCounts.set(course.id, (baseCounts.get(course.id) || 0) + 1);
    const turnoKey = `${course.id}__${slugifyText(course.turno)}`;
    baseTurnoCounts.set(turnoKey, (baseTurnoCounts.get(turnoKey) || 0) + 1);
  }

  const usedIds = new Set<string>();
  for (const course of courses) {
    const base = course.id;
    let candidate = base;

    if ((baseCounts.get(base) || 0) > 1) {
      const turnoSlug = slugifyText(course.turno);
      const turnoKey = `${base}__${turnoSlug}`;
      candidate = turnoSlug ? `${base}-${turnoSlug}` : base;

      if ((baseTurnoCounts.get(turnoKey) || 0) > 1) {
        const sedeSlug = getShortSedeSlug(course.sede);
        if (sedeSlug) {
          candidate = `${candidate}-${sedeSlug}`;
        }
      }
    }

    let finalId = candidate;
    let suffix = 2;
    while (usedIds.has(finalId)) {
      finalId = `${candidate}-${suffix}`;
      suffix++;
    }

    usedIds.add(finalId);
    course.id = finalId;
  }

  return { courses, skippedIncompleteDatesCount };
}

export function convertRowsToCourses(rows: string[][]): Course[] {
  return convertRowsToCoursesWithStats(rows).courses;
}

// Service to fetch and manage live courses
export const sheetsService = {
  getStoredSheetUrl(): string {
    try {
      if (typeof window !== 'undefined' && window.location) {
        const params = new URLSearchParams(window.location.search);
        const sheetParam = params.get('sheet') || params.get('spreadsheet');
        if (sheetParam && sheetParam.trim()) {
          return sheetParam.trim();
        }
      }
    } catch {
      // ignore
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOM_SHEET_URL);
      if (stored && stored.trim()) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    const envUrl = (import.meta.env.VITE_GOOGLE_SHEET_URL || '').trim();
    if (envUrl) {
      return envUrl;
    }
    return '';
  },

  setStoredSheetUrl(url: string) {
    if (url.trim()) {
      localStorage.setItem(STORAGE_KEY_CUSTOM_SHEET_URL, url.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_CUSTOM_SHEET_URL);
    }
  },

  resetToDefault() {
    localStorage.removeItem(STORAGE_KEY_CUSTOM_SHEET_URL);
    localStorage.removeItem(STORAGE_KEY_LAST_COURSES);
    localStorage.removeItem(STORAGE_KEY_LAST_SYNC_TIME);
  },

  getLastSyncTime(): string | null {
    return localStorage.getItem(STORAGE_KEY_LAST_SYNC_TIME);
  },

  getCachedCourses(): Course[] | null {
    // Si no hay ninguna planilla configurada (ni en env ni en localStorage), no mostrar caché
    if (!this.getStoredSheetUrl()) {
      return null;
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('cfp651_cached_courses');
        localStorage.removeItem('cfp651_live_courses_v3');
        localStorage.removeItem('cfp651_live_courses_v4');
        const cached = localStorage.getItem(STORAGE_KEY_LAST_COURSES);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const todayIso = getArgentinaTodayIso();
            const refreshed: Course[] = [];
            for (const item of parsed as Course[]) {
              const normalized = normalizeAndValidateCourseDates(
                item.inicioInscripcion,
                item.finInscripcion,
                item.inicioCursada,
                item.finCursada
              );
              if (!normalized) continue;
              refreshed.push({
                ...item,
                ...normalized,
                estado: calculateCourseStatusFromDates(normalized, todayIso),
              });
            }
            return refreshed.length > 0 ? refreshed : null;
          }
        }
      }
    } catch {
      // ignore JSON parse errors
    }
    return null;
  },

  async fetchLiveCourses(
    customUrl?: string
  ): Promise<{
    courses: Course[];
    error: string | null;
    isDefault: boolean;
    skippedIncompleteDatesCount: number;
  }> {
    let targetUrl = customUrl !== undefined ? customUrl : this.getStoredSheetUrl();

    // Si no se pasó una URL personalizada explícita ni hay override manual en localStorage,
    // intentar leer /config.json dinámico (si existiera configurado)
    if (!customUrl && typeof window !== 'undefined') {
      try {
        const hasLocalOverride = !!localStorage.getItem(STORAGE_KEY_CUSTOM_SHEET_URL);
        if (!hasLocalOverride) {
          const configRes = await fetch('/config.json?t=' + Date.now(), { cache: 'no-store' });
          if (configRes.ok) {
            const configData = await configRes.json();
            if (configData?.sheetUrl && typeof configData.sheetUrl === 'string' && configData.sheetUrl.trim()) {
              targetUrl = configData.sheetUrl.trim();
            }
          }
        }
      } catch {
        // Silencioso, continúa con targetUrl
      }
    }

    // Si no hay ninguna URL configurada en variables de entorno, config.json ni panel de administración:
    // Por defecto no se muestra ningún curso
    if (!targetUrl || !targetUrl.trim()) {
      return {
        courses: [],
        error: null,
        isDefault: true,
        skippedIncompleteDatesCount: 0,
      };
    }

    const csvUrl = formatSheetCsvUrl(targetUrl);

    try {
      // Fetch the CSV directly
      const response = await fetch(csvUrl, {
        headers: {
          Accept: 'text/csv, text/plain, */*',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al conectar con la hoja (Código HTTP ${response.status}). Asegúrate de que el documento esté compartido como "Cualquier persona con el enlace puede ver" o "Publicado en la web".`);
      }

      const csvText = await response.text();
      const rows = parseCSV(csvText);

      if (rows.length < 2) {
        throw new Error('La hoja de cálculo no contiene filas de datos válidas (solo encabezados o vacía).');
      }

      const { courses: parsedCourses, skippedIncompleteDatesCount } = convertRowsToCoursesWithStats(rows);

      if (parsedCourses.length === 0 && skippedIncompleteDatesCount === 0) {
        throw new Error('No se detectaron cursos válidos. Verifica que las columnas incluyan "titulo" o "curso".');
      }

      // Save to cache
      const now = new Date().toISOString();
      if (parsedCourses.length > 0) {
        localStorage.setItem(STORAGE_KEY_LAST_COURSES, JSON.stringify(parsedCourses));
      } else {
        localStorage.removeItem(STORAGE_KEY_LAST_COURSES);
      }
      localStorage.setItem(STORAGE_KEY_LAST_SYNC_TIME, now);

      return {
        courses: parsedCourses,
        error: null,
        isDefault: false,
        skippedIncompleteDatesCount,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido al sincronizar hoja de cálculo.';
      const fallback = this.getCachedCourses() || [];
      return {
        courses: fallback,
        error: message,
        isDefault: false,
        skippedIncompleteDatesCount: 0,
      };
    }
  },
};
