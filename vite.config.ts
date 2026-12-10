import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv} from 'vite';

function readLocalEnvOverrides(): Record<string, string> {
  const localEnvPath = path.resolve(__dirname, '.env.local');
  if (!fs.existsSync(localEnvPath)) return {};
  const result: Record<string, string> = {};
  const lines = fs.readFileSync(localEnvPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key) result[key] = value;
  }
  return result;
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const localOverrides = readLocalEnvOverrides();
  const sheetUrl =
    localOverrides.VITE_GOOGLE_SHEET_URL ||
    env.VITE_GOOGLE_SHEET_URL ||
    process.env.VITE_GOOGLE_SHEET_URL ||
    '';
  const adminPassword =
    localOverrides.VITE_ADMIN_PASSWORD ||
    env.VITE_ADMIN_PASSWORD ||
    process.env.VITE_ADMIN_PASSWORD ||
    'admin';

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_GOOGLE_SHEET_URL': JSON.stringify(sheetUrl),
      'import.meta.env.VITE_ADMIN_PASSWORD': JSON.stringify(adminPassword),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
