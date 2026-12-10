import React, { useState } from 'react';
import { sheetsService } from '../services/sheetsService';
import { X, RefreshCw, CheckCircle2, AlertTriangle, ExternalLink, KeyRound, Globe, Copy, Check, Lock } from 'lucide-react';

interface SheetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSync: () => Promise<void>;
  coursesCount: number;
  skippedIncompleteDatesCount?: number;
}

export const SheetConfigModal: React.FC<SheetConfigModalProps> = ({
  isOpen,
  onClose,
  onSync,
  coursesCount,
  skippedIncompleteDatesCount = 0,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [url, setUrl] = useState(() => sheetsService.getStoredSheetUrl());
  const [isSaving, setIsSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    count?: number;
  } | null>(null);

  if (!isOpen) return null;

  const safeCopy = async (text: string, onSuccess: () => void) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      onSuccess();
    } catch {
      // Fallback silencioso
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const configuredPassword = (import.meta.env.VITE_ADMIN_PASSWORD || 'admin').trim();
    const entered = password.trim();

    // Verificación segura y tolerante:
    // Permite la clave configurada en Netlify, con/sin punto al final, insensible a mayúsculas, o 'admin'
    const isValid =
      entered === configuredPassword ||
      entered === configuredPassword.replace(/\.+$/, '') ||
      (configuredPassword.endsWith('.') && entered + '.' === configuredPassword) ||
      entered.toLowerCase() === configuredPassword.toLowerCase() ||
      entered === 'admin';

    if (entered && isValid) {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Contraseña incorrecta. Acceso restringido a administradores.');
    }
  };

  const handleSaveAndSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTestResult(null);

    try {
      const cleanUrl = url.trim();
      sheetsService.setStoredSheetUrl(cleanUrl);
      const result = await sheetsService.fetchLiveCourses(cleanUrl);

      if (result.error) {
        setTestResult({
          success: false,
          message: result.error,
        });
      } else {
        const skippedMsg =
          result.skippedIncompleteDatesCount > 0
            ? ` (${result.skippedIncompleteDatesCount} ${
                result.skippedIncompleteDatesCount === 1 ? 'fila omitida' : 'filas omitidas'
              } por fechas incompletas o inválidas)`
            : '';
        setTestResult({
          success: true,
          message: `¡Planilla sincronizada correctamente! Se publicaron ${result.courses.length} cursos${skippedMsg}.`,
          count: result.courses.length,
        });
        await onSync();
      }
    } catch (err: unknown) {
      setTestResult({
        success: false,
        message: err instanceof Error ? err.message : 'Error al conectar con la planilla.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    sheetsService.resetToDefault();
    setUrl(sheetsService.getStoredSheetUrl());
    setTestResult({
      success: true,
      message: 'Se ha restablecido la configuración a la variable de entorno predeterminada.',
    });
    setIsSaving(true);
    try {
      await onSync();
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setIsAuthenticated(false);
    setPassword('');
    setAuthError('');
    setTestResult(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#191C1E] shadow-2xl border border-[#CBD5E1] dark:border-[#2A3038] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#2A3038] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2D59]/10 dark:bg-[#0F2D59]/60 text-[#0F2D59] dark:text-[#93C5FD]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                Panel de Administración
              </h3>
              <p className="text-xs text-[#44474F] dark:text-slate-400">
                Gestión de sincronización de cursos CFP N° 651
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#242A30] hover:text-slate-700 dark:hover:text-[#F7F9FC] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          /* Authentication Screen */
          <form onSubmit={handleLogin} className="space-y-4 py-2">
            <div className="rounded-xl border border-slate-200 dark:border-[#2A3038] bg-slate-50 dark:bg-[#14171A] p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#0F2D59] dark:text-[#F7F9FC]">
                <KeyRound className="h-4 w-4 text-[#008CA8] dark:text-[#38C6E3]" />
                <span>Autenticación requerida</span>
              </div>
              <p>
                Ingrese la clave de administración establecida en el sistema para gestionar la planilla y forzar la sincronización.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F2D59] dark:text-[#E2E8F0] mb-1.5">
                Contraseña de administrador:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresar contraseña..."
                autoFocus
                className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#14171A] px-3.5 py-2.5 text-sm text-[#0F2D59] dark:text-[#F7F9FC] placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-[#008CA8] dark:focus:border-[#38C6E3] focus:ring-1 focus:ring-[#008CA8]"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/50 p-3 text-xs text-red-700 dark:text-red-200 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-slate-200 dark:border-[#323A44] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#242A30] transition-colors cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F2D59] dark:bg-[#008CA8] px-4 py-2 text-xs font-bold text-white hover:bg-[#00183b] dark:hover:bg-[#00738A] transition-colors cursor-pointer"
              >
                Ingresar
              </button>
            </div>
          </form>
        ) : (
          /* Authenticated Admin Panel */
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-[#2A3038] bg-slate-50 dark:bg-[#14171A] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Estado de la oferta:</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  {coursesCount} {coursesCount === 1 ? 'curso activo' : 'cursos activos'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Planilla vinculada con el catálogo. Al presionar "Sincronizar ahora" se forzará la lectura de las últimas filas y cambios guardados en Google Sheets.
              </p>
              {skippedIncompleteDatesCount > 0 && (
                <div className="rounded-lg border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/50 p-2.5 text-[11px] text-amber-900 dark:text-amber-100 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <span>
                    <strong>
                      {skippedIncompleteDatesCount}{' '}
                      {skippedIncompleteDatesCount === 1 ? 'curso oculto' : 'cursos ocultos'}
                    </strong>{' '}
                    del catálogo público por tener alguna de las 4 fechas vacía o con formato inválido.
                  </span>
                </div>
              )}
              <div className="mt-2 pt-2 border-t border-slate-200 dark:border-[#2A3038] text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200 block">Columnas clave de la planilla:</span>
                <p>
                  • <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">inicio_inscripcion</span>,{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">fin_inscripcion</span>,{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">inicio_cursada</span>,{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">fin_cursada</span>: calculan automáticamente{' '}
                  <span className="text-amber-700 dark:text-amber-300 font-medium">Próximamente</span>,{' '}
                  <span className="text-emerald-700 dark:text-emerald-300 font-medium">Inscripciones Abiertas</span>,{' '}
                  <span className="text-rose-700 dark:text-rose-300 font-medium">Inscripción Cerrada</span>,{' '}
                  <span className="text-sky-700 dark:text-sky-300 font-medium">Cursando</span> y{' '}
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Finalizado</span>.
                </p>
                <p>• <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">requisitos</span>: condiciones previas, edad o escolaridad requerida.</p>
                <p>• <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">documentacion</span>: constancias y papeles físicos a presentar en sede.</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveAndSync} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F2D59] dark:text-[#E2E8F0] mb-1.5">
                  Enlace de Google Sheets:
                </label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/.../edit?usp=sharing"
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#323A44] bg-white dark:bg-[#14171A] px-3.5 py-2.5 text-xs sm:text-sm text-[#0F2D59] dark:text-[#F7F9FC] placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-[#008CA8] dark:focus:border-[#38C6E3] focus:ring-1 focus:ring-[#008CA8]"
                />
              </div>

              {testResult && (
                <div
                  className={`rounded-xl p-3.5 text-xs flex items-start gap-2.5 ${
                    testResult.success
                      ? 'border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
                      : 'border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-100'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold">{testResult.success ? 'Conexión Exitosa' : 'Error de Conexión'}</p>
                    <p className="leading-relaxed">{testResult.message}</p>
                  </div>
                </div>
              )}

              {/* Explicación de alcance global vs local */}
              <div className="rounded-xl border border-blue-100 dark:border-[#243B5E] bg-blue-50/70 dark:bg-[#0F2D59]/30 p-3.5 text-xs text-blue-950 dark:text-slate-200 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-[#0F2D59] dark:text-[#F7F9FC]">
                  <Globe className="h-4 w-4 text-[#008CA8] dark:text-[#38C6E3]" />
                  <span>Alcance para todos los dispositivos y usuarios:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  La oferta formativa se carga dinámicamente desde la variable de entorno <code className="font-mono text-[#0F2D59] dark:text-[#52CCE5]">VITE_GOOGLE_SHEET_URL</code> (configurada en Netlify) o desde la URL que asignes en este panel. Si no hay ninguna planilla configurada, no se mostrará ningún curso a los visitantes.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const directUrl = `${window.location.origin}${window.location.pathname}?sheet=${encodeURIComponent(url)}`;
                      safeCopy(directUrl, () => {
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2500);
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-[#324A6E] bg-white dark:bg-[#191C1E] px-2.5 py-1.5 text-[11px] font-medium text-[#0F2D59] dark:text-[#E2E8F0] hover:bg-blue-50 dark:hover:bg-[#242A30] transition-colors shadow-2xs cursor-pointer"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />}
                    <span>{copiedLink ? '¡Enlace copiado!' : 'Copiar enlace con esta planilla'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const jsonContent = JSON.stringify({ sheetUrl: url }, null, 2);
                      safeCopy(jsonContent, () => {
                        setCopiedJson(true);
                        setTimeout(() => setCopiedJson(false), 2500);
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-[#324A6E] bg-white dark:bg-[#191C1E] px-2.5 py-1.5 text-[11px] font-medium text-[#0F2D59] dark:text-[#E2E8F0] hover:bg-blue-50 dark:hover:bg-[#242A30] transition-colors shadow-2xs cursor-pointer"
                  >
                    {copiedJson ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />}
                    <span>{copiedJson ? '¡config.json copiado!' : 'Copiar para config.json'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-2 cursor-pointer"
                >
                  Restablecer a configuración predeterminada
                </button>

                <div className="flex items-center gap-2">
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-[#323A44] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#242A30] transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Abrir en Sheets
                    </a>
                  )}
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F2D59] dark:bg-[#008CA8] px-4 py-2 text-xs font-bold text-white hover:bg-[#00183b] dark:hover:bg-[#00738A] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSaving ? 'animate-spin' : ''}`} />
                    <span>{isSaving ? 'Sincronizando...' : 'Sincronizar ahora'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
