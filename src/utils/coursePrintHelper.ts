import { jsPDF } from 'jspdf';
import { Course, CourseStatus } from '../types';
import { getCategoryTheme } from './categoryIcons';
import { formatDateRangeAr } from './courseDates';

type RGB = [number, number, number];

function getPdfStatusColors(status: CourseStatus | string): { bg: RGB; border: RGB; text: RGB } {
  const s = (status || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (s.includes('proxim')) {
    return { bg: [254, 243, 199], border: [252, 211, 77], text: [146, 64, 14] };
  }
  if (s.includes('cerrad')) {
    return { bg: [254, 226, 226], border: [252, 165, 165], text: [153, 27, 27] };
  }
  if (s.includes('cursan')) {
    return { bg: [224, 242, 254], border: [125, 211, 252], text: [3, 105, 161] };
  }
  if (s.includes('finaliz')) {
    return { bg: [241, 245, 249], border: [203, 213, 225], text: [51, 65, 85] };
  }
  return { bg: [222, 247, 236], border: [110, 231, 183], text: [3, 84, 63] };
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [15, 45, 89];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [
    Number.isNaN(r) ? 15 : r,
    Number.isNaN(g) ? 45 : g,
    Number.isNaN(b) ? 89 : b,
  ];
}

function blendWithWhite(rgb: RGB, alpha: number): RGB {
  return [
    Math.round(255 * (1 - alpha) + rgb[0] * alpha),
    Math.round(255 * (1 - alpha) + rgb[1] * alpha),
    Math.round(255 * (1 - alpha) + rgb[2] * alpha),
  ];
}

/**
 * Normalizes smart punctuation and special glyphs so standard PDF Helvetica
 * (Latin-1 / WinAnsiEncoding) renders Spanish text cleanly without garbled symbols.
 */
function sanitizePdfText(text: string): string {
  return (text || '')
    .replace(/[\u201C\u201D\u00AB\u00BB]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

export function formatGenerationTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${day}/${month}/${year} a las ${hours}:${minutes} hs`;
}

function drawCfpLogo(doc: jsPDF, cx: number, cy: number, radius: number) {
  // White fill
  doc.setFillColor(255, 255, 255);
  doc.circle(cx, cy, radius, 'F');

  // Outer graphite ring
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(radius * 0.11);
  doc.circle(cx, cy, radius * 0.94, 'S');

  // Inner crimson ring
  doc.setDrawColor(183, 19, 34);
  doc.setLineWidth(radius * 0.1);
  doc.circle(cx, cy, radius * 0.78, 'S');

  // Center text: CFP / 651
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(radius * 1.15);
  doc.text('CFP', cx, cy - radius * 0.08, { align: 'center' });
  doc.text('651', cx, cy + radius * 0.44, { align: 'center' });
}

export function downloadCoursePdf(course: Course, certs: string[]): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const footerReserve = 22;
  const generatedAt = formatGenerationTimestamp(new Date());

  const theme = getCategoryTheme(course.categoria);
  const darkRgb = hexToRgb(theme.darkHex);
  const lightRgb = hexToRgb(theme.lightHex);
  const softTintRgb = blendWithWhite(lightRgb, 0.25);
  const navyRgb: RGB = [15, 45, 89];
  const cyanRgb: RGB = [0, 140, 168];
  const slateTextRgb: RGB = [51, 65, 85];
  const mutedRgb: RGB = [100, 116, 139];
  const borderRgb: RGB = [203, 213, 225];
  const softBgRgb: RGB = [248, 250, 252];

  let y = margin;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - footerReserve) {
      doc.addPage();
      y = margin;
      // Subtle top continuation accent bar
      doc.setFillColor(...darkRgb);
      doc.rect(margin, y, contentWidth * 0.55, 1.4, 'F');
      doc.setFillColor(...lightRgb);
      doc.rect(margin + contentWidth * 0.55, y, contentWidth * 0.45, 1.4, 'F');
      y += 5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...mutedRgb);
      doc.text(
        sanitizePdfText(`CFP N° 651 Puerto Madryn - ${course.titulo}`),
        margin,
        y
      );
      y += 5;
    }
  };

  // --- TOP BRAND ACCENT BAR (two-tone category gradient approximation) ---
  const barSegments = 16;
  const segW = contentWidth / barSegments;
  for (let i = 0; i < barSegments; i++) {
    const t = i / (barSegments - 1);
    const r = Math.round(darkRgb[0] * (1 - t) + lightRgb[0] * t);
    const g = Math.round(darkRgb[1] * (1 - t) + lightRgb[1] * t);
    const b = Math.round(darkRgb[2] * (1 - t) + lightRgb[2] * t);
    doc.setFillColor(r, g, b);
    doc.rect(margin + i * segW, y, segW + 0.2, 2.2, 'F');
  }
  y += 2.2;

  // --- HEADER CARD ---
  const titleText = sanitizePdfText(course.titulo);
  const descText = sanitizePdfText(course.descripcion || '');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  const titleLines = doc.splitTextToSize(titleText, contentWidth - 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const descLines = descText ? doc.splitTextToSize(descText, contentWidth - 10) : [];

  const headerHeight =
    18 + // institutional row
    9 + // pills row
    titleLines.length * 6.2 +
    (descLines.length > 0 ? 2.5 + descLines.length * 4.3 : 0) +
    6;

  doc.setFillColor(...softBgRgb);
  doc.setDrawColor(...borderRgb);
  doc.setLineWidth(0.35);
  doc.rect(margin, y, contentWidth, headerHeight, 'FD');

  // Institutional brand row inside header
  drawCfpLogo(doc, margin + 9.5, y + 9, 6.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...navyRgb);
  doc.text('Centro de Formación Profesional N° 651', margin + 18, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mutedRgb);
  doc.text('Puerto Madryn, Provincia del Chubut - Educación Pública y Gratuita', margin + 18, y + 11.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...navyRgb);
  doc.text('Ficha Oficial del Curso', margin + contentWidth - 5, y + 6.2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...mutedRgb);
  doc.text(sanitizePdfText(course.ciclo), margin + contentWidth - 5, y + 10.2, { align: 'right' });
  doc.setFontSize(7.2);
  doc.text(sanitizePdfText(`Emitido: ${generatedAt}`), margin + contentWidth - 5, y + 14.0, {
    align: 'right',
  });

  // Divider line inside header
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.25);
  doc.line(margin + 5, y + 16.5, margin + contentWidth - 5, y + 16.5);

  // Badges row: Category + Status + Gratuito
  let pillX = margin + 5;
  const pillY = y + 19.5;
  const drawPill = (label: string, bg: RGB, border: RGB, text: RGB) => {
    const cleanLabel = sanitizePdfText(label);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    const w = doc.getTextWidth(cleanLabel) + 6;
    if (pillX + w > margin + contentWidth - 5) return;
    doc.setFillColor(...bg);
    doc.setDrawColor(...border);
    doc.setLineWidth(0.3);
    doc.roundedRect(pillX, pillY, w, 5.6, 2.8, 2.8, 'FD');
    doc.setTextColor(...text);
    doc.text(cleanLabel, pillX + 3, pillY + 3.8);
    pillX += w + 2.5;
  };

  const statusColors = getPdfStatusColors(course.estado);
  drawPill(course.categoria, softTintRgb, lightRgb, darkRgb);
  drawPill(course.estado, statusColors.bg, statusColors.border, statusColors.text);
  drawPill(course.gratuito, [255, 255, 255], borderRgb, slateTextRgb);

  // Course Title
  let innerY = pillY + 10.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(...navyRgb);
  doc.text(titleLines, margin + 5, innerY);
  innerY += titleLines.length * 6.2;

  // Course Description
  if (descLines.length > 0) {
    innerY += 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...slateTextRgb);
    doc.text(descLines, margin + 5, innerY);
  }

  y += headerHeight + 5;

  // --- SCHEDULE, DATES & LOCATION GRID (2 columns) ---
  const gridGap = 3.5;
  const boxW = (contentWidth - gridGap) / 2;

  const isFinalizado = course.estado === 'Finalizado';
  const inscriptionPeriod = isFinalizado
    ? ''
    : formatDateRangeAr(course.inicioInscripcion, course.finInscripcion);
  const cursadaPeriod = isFinalizado
    ? ''
    : formatDateRangeAr(course.inicioCursada, course.finCursada);

  const metaItems: Array<{ label: string; value: string }> = [];
  if (inscriptionPeriod) {
    metaItems.push({
      label: 'PERÍODO DE INSCRIPCIÓN',
      value: sanitizePdfText(inscriptionPeriod),
    });
  }
  if (cursadaPeriod) {
    metaItems.push({
      label: 'PERÍODO DE CURSADA (ESTIMATIVO)',
      value: sanitizePdfText(cursadaPeriod),
    });
  }
  metaItems.push(
    {
      label: 'DÍAS Y FRANJA HORARIA',
      value: sanitizePdfText(`${course.horariosTurno} (Turno ${course.turno})`),
    },
    {
      label: 'DURACIÓN',
      value: sanitizePdfText(course.duracion),
    },
    {
      label: 'ESPACIO FÍSICO ASIGNADO',
      value: sanitizePdfText(course.aula),
    },
    {
      label: 'SEDE',
      value: sanitizePdfText(course.sede),
    }
  );

  for (let i = 0; i < metaItems.length; i += 2) {
    const leftItem = metaItems[i];
    const rightItem = metaItems[i + 1];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const leftLines = doc.splitTextToSize(leftItem.value, boxW - 7);
    const rightLines = rightItem ? doc.splitTextToSize(rightItem.value, boxW - 7) : [];
    const rowH = Math.max(leftLines.length, rightLines.length || 1) * 4.2 + 9.5;

    ensureSpace(rowH + 3);

    const rowPair = rightItem ? [leftItem, rightItem] : [leftItem];
    rowPair.forEach((item, colIdx) => {
      const x = margin + colIdx * (boxW + gridGap);
      const lines = colIdx === 0 ? leftLines : rightLines;

      doc.setFillColor(...softBgRgb);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, boxW, rowH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(...cyanRgb);
      doc.text(item.label, x + 3.5, y + 4.8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...navyRgb);
      doc.text(lines, x + 3.5, y + 9.5);
    });

    y += rowH + 3;
  }

  if (cursadaPeriod) {
    const cursadaNote = sanitizePdfText(
      'Aclaración sobre fechas de cursada: Las fechas de cursada son estimativas y pueden verse sujetas a cambios o reprogramaciones por factores como licencias u otras ausencias de clases que luego deban recuperarse.'
    );
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    const noteLines = doc.splitTextToSize(cursadaNote, contentWidth - 4);
    const noteH = noteLines.length * 3.8 + 2;
    ensureSpace(noteH + 2);
    doc.setTextColor(...mutedRgb);
    doc.text(noteLines, margin + 2, y + 1.5);
    y += noteH + 2;
  }

  y += 2;

  // Helper to render a titled section with bullet list or paragraphs
  const drawSectionHeader = (title: string) => {
    ensureSpace(16);
    doc.setFillColor(...navyRgb);
    doc.rect(margin, y, 1.5, 5.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...navyRgb);
    doc.text(sanitizePdfText(title), margin + 4, y + 4);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
    y += 10;
  };

  const drawBulletItems = (items: string[], bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...(bold ? navyRgb : slateTextRgb));

    for (const rawItem of items) {
      const clean = sanitizePdfText(rawItem);
      if (!clean) continue;
      const lines = doc.splitTextToSize(clean, contentWidth - 8);
      const blockH = lines.length * 4.3 + 1.8;
      ensureSpace(blockH);

      doc.setFillColor(...cyanRgb);
      doc.circle(margin + 3.2, y - 1.1, 0.85, 'F');
      doc.text(lines, margin + 6.5, y);
      y += blockH;
    }
    y += 2.5;
  };

  // --- PLAN DE ESTUDIO (only if populated) ---
  const validModules = (course.planEstudio || [])
    .map((m) => m.nombre?.trim())
    .filter((n): n is string => Boolean(n));

  if (validModules.length > 0) {
    drawSectionHeader('Plan de Estudio');
    drawBulletItems(validModules);
  }

  // --- PERFIL DE EGRESO (only if populated) ---
  if (course.perfilEgreso && course.perfilEgreso.trim()) {
    drawSectionHeader('Perfil de Egreso');
    const paragraphs = course.perfilEgreso
      .split(/\r?\n/)
      .map((p) => sanitizePdfText(p.trim()))
      .filter(Boolean);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...slateTextRgb);

    for (const para of paragraphs) {
      const lines = doc.splitTextToSize(para, contentWidth - 2);
      for (const line of lines) {
        ensureSpace(4.5);
        doc.text(line, margin + 1, y);
        y += 4.3;
      }
      y += 2;
    }
    y += 2;
  }

  // --- REQUISITOS DE INGRESO ---
  drawSectionHeader('Requisitos de Ingreso');

  // Age policy callout box
  const ageText = sanitizePdfText(
    'Condición de edad: El ingreso es para mayores de 18 años. Solo pueden ingresar menores de 18 que cumplan los 18 años durante la cursada; menores que no cumplan los 18 años durante la cursada no pueden ingresar.'
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const ageLines = doc.splitTextToSize(ageText, contentWidth - 8);
  const ageBoxH = ageLines.length * 4 + 5;
  ensureSpace(ageBoxH + 4);
  doc.setFillColor(...softBgRgb);
  doc.setDrawColor(...borderRgb);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y - 2.5, contentWidth, ageBoxH, 2, 2, 'FD');
  doc.setTextColor(...navyRgb);
  doc.text(ageLines, margin + 4, y + 1.5);
  y += ageBoxH + 2.5;

  if (course.requisitos && course.requisitos.length > 0) {
    drawBulletItems(course.requisitos);
  } else {
    ensureSpace(6);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...mutedRgb);
    doc.text('Sin requisitos correlativos técnicos previos indicados para este curso.', margin + 2, y);
    y += 7;
  }

  // --- DOCUMENTACIÓN ---
  drawSectionHeader('Documentación a Presentar en Sede');
  const docs =
    course.documentacion && course.documentacion.length > 0
      ? course.documentacion
      : [
          'Fotocopia de DNI (anverso y reverso)',
          'Certificado de escolaridad primaria o secundaria según corresponda',
          '1 Foto carnet 4x4 para legajo estudiantil',
        ];
  drawBulletItems(docs);

  const docNote = sanitizePdfText(
    'Aclaración importante: La entrega de la documentación debe realizarse de forma presencial en la sede de cursada para confirmar la vacante definitiva.'
  );
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.3);
  const docNoteLines = doc.splitTextToSize(docNote, contentWidth - 4);
  ensureSpace(docNoteLines.length * 4 + 4);
  doc.setTextColor(...mutedRgb);
  doc.text(docNoteLines, margin + 2, y);
  y += docNoteLines.length * 4 + 4;

  // --- CERTIFICACIONES ---
  if (certs.length > 0) {
    drawSectionHeader(
      certs.length > 1
        ? 'Certificaciones Otorgadas al Finalizar'
        : 'Certificación Otorgada al Finalizar'
    );
    drawBulletItems(certs, true);

    const certEndorsement = sanitizePdfText(
      'Los títulos son emitidos por el Ministerio de Educación y avalados por el Instituto Nacional de Educación Técnica (INET) y el Consejo Federal de Educación.'
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const certLines = doc.splitTextToSize(certEndorsement, contentWidth - 4);
    ensureSpace(certLines.length * 4 + 4);
    doc.setTextColor(...mutedRgb);
    doc.text(certLines, margin + 2, y);
    y += certLines.length * 4 + 4;
  }

  // --- INSTITUTIONAL FOOTER ON EVERY PAGE ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageHeight - 15;
    doc.setDrawColor(...borderRgb);
    doc.setLineWidth(0.25);
    doc.line(margin, footerY - 3, margin + contentWidth, footerY - 3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...mutedRgb);
    doc.text(
      'Sede Central: Rosales 695 | Anexo B° Roca: Comodoro Martín Rivadavia 750 - Puerto Madryn, Chubut',
      margin,
      footerY
    );
    doc.text(
      'Secretaría Académica: Lunes a Viernes 08:30 a 20:45 hs | Tel: (0280) 445-0651 / 447-1234',
      margin,
      footerY + 3.6
    );
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.1);
    doc.text(
      sanitizePdfText(
        `Documento generado el ${generatedAt}. Información sujeta a vigencia de la oferta formativa y disponibilidad de cupos.`
      ),
      margin,
      footerY + 7.2
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(`Página ${p} de ${totalPages}`, margin + contentWidth, footerY + 2, {
      align: 'right',
    });
  }

  const safeName = course.titulo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  doc.save(`ficha-${safeName || 'curso'}-cfp651.pdf`);
}
