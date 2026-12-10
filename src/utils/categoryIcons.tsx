import React from 'react';
import {
  Car,
  Zap,
  Compass,
  PartyPopper,
  Leaf,
  Users,
  Utensils,
  Laptop,
  Scissors,
  HeartPulse,
  Wrench,
  Flame,
  Store,
  TreePine,
  Sparkles,
  Megaphone,
  Hammer,
  Fish,
  Sprout,
  TrafficCone,
  TrainFront,
  Snowflake,
  Dumbbell,
  Cog,
  LucideIcon,
} from 'lucide-react';

export interface CategoryTheme {
  id: string;
  isMatched: boolean;
  icon: LucideIcon | null;
  lightHex: string;
  darkHex: string;
  /** Pill con fondo degradado suave en Color Claro, borde en Color Claro y texto/ícono en Color Oscuro */
  pillClass: string;
  /** Barra superior con gradiente desde Color Oscuro hacia Color Claro */
  accentBarClass: string;
  /** Texto destacado en Color Oscuro */
  textClass: string;
  /** Color de ícono en filtros sin seleccionar */
  iconClass: string;
  /** Botón de filtro de área en estado inactivo */
  filterIdleClass: string;
  /** Botón de filtro de área en estado activo */
  filterActiveClass: string;
}

const DEFAULT_THEME: CategoryTheme = {
  id: 'default',
  isMatched: false,
  icon: null,
  lightHex: '#CBD5E1',
  darkHex: '#0F2D59',
  pillClass:
    'bg-[#F1F5F9] border-[#CBD5E1] text-[#0F2D59] dark:bg-[#22272D] dark:border-[#3A434E] dark:text-[#E2E8F0]',
  accentBarClass: 'from-[#0F2D59] to-[#008CA8]',
  textClass: 'text-[#008CA8] dark:text-[#52CCE5]',
  iconClass: 'text-[#0F2D59] dark:text-[#52CCE5]',
  filterIdleClass:
    'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#CBD5E1] dark:border-[#323A44] hover:border-[#008CA8] dark:hover:border-[#38C6E3] hover:text-[#008CA8] dark:hover:text-[#38C6E3]',
  filterActiveClass: 'bg-[#008CA8] text-white border-[#008CA8] shadow-xs',
};

interface CategoryRule {
  match: (normalized: string) => boolean;
  theme: CategoryTheme;
}

const CATEGORY_RULES: CategoryRule[] = [
  // 1. Mecánica y electricidad del automotor
  {
    match: (c) => c.includes('automotor'),
    theme: {
      id: 'automotor',
      isMatched: true,
      icon: Car,
      lightHex: '#FDBA74',
      darkHex: '#C2410C',
      pillClass:
        'bg-gradient-to-r from-[#FDBA74]/20 to-[#FDBA74]/45 border-[#FDBA74] text-[#C2410C] dark:from-[#FDBA74]/15 dark:to-[#FDBA74]/25 dark:border-[#FDBA74]/50 dark:text-[#FDBA74]',
      accentBarClass: 'from-[#C2410C] to-[#FDBA74]',
      textClass: 'text-[#C2410C] dark:text-[#FDBA74]',
      iconClass: 'text-[#C2410C] dark:text-[#FDBA74]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FDBA74]/80 dark:border-[#FDBA74]/35 hover:bg-[#FDBA74]/20 dark:hover:bg-[#FDBA74]/15 hover:text-[#C2410C] dark:hover:text-[#FDBA74] hover:border-[#C2410C] dark:hover:border-[#FDBA74]',
      filterActiveClass: 'bg-[#C2410C] text-white border-[#FDBA74] ring-2 ring-[#FDBA74]/50 shadow-xs',
    },
  },
  // 2. Energía Eléctrica
  {
    match: (c) => c.includes('energia electrica') || c === 'electricidad',
    theme: {
      id: 'energia-electrica',
      isMatched: true,
      icon: Zap,
      lightHex: '#FDE047',
      darkHex: '#CA8A04',
      pillClass:
        'bg-gradient-to-r from-[#FDE047]/25 to-[#FDE047]/50 border-[#FDE047] text-[#CA8A04] dark:from-[#FDE047]/15 dark:to-[#FDE047]/25 dark:border-[#FDE047]/50 dark:text-[#FDE047]',
      accentBarClass: 'from-[#CA8A04] to-[#FDE047]',
      textClass: 'text-[#CA8A04] dark:text-[#FDE047]',
      iconClass: 'text-[#CA8A04] dark:text-[#FDE047]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FDE047] dark:border-[#FDE047]/35 hover:bg-[#FDE047]/25 dark:hover:bg-[#FDE047]/15 hover:text-[#CA8A04] dark:hover:text-[#FDE047] hover:border-[#CA8A04] dark:hover:border-[#FDE047]',
      filterActiveClass: 'bg-[#CA8A04] text-white border-[#FDE047] ring-2 ring-[#FDE047]/60 shadow-xs',
    },
  },
  // 3. Turismo y Hotelería
  {
    match: (c) => c.includes('turismo') || c.includes('hoteleria'),
    theme: {
      id: 'turismo',
      isMatched: true,
      icon: Compass,
      lightHex: '#7DD3FC',
      darkHex: '#0284C7',
      pillClass:
        'bg-gradient-to-r from-[#7DD3FC]/20 to-[#7DD3FC]/45 border-[#7DD3FC] text-[#0284C7] dark:from-[#7DD3FC]/15 dark:to-[#7DD3FC]/25 dark:border-[#7DD3FC]/50 dark:text-[#7DD3FC]',
      accentBarClass: 'from-[#0284C7] to-[#7DD3FC]',
      textClass: 'text-[#0284C7] dark:text-[#7DD3FC]',
      iconClass: 'text-[#0284C7] dark:text-[#7DD3FC]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#7DD3FC]/90 dark:border-[#7DD3FC]/35 hover:bg-[#7DD3FC]/20 dark:hover:bg-[#7DD3FC]/15 hover:text-[#0284C7] dark:hover:text-[#7DD3FC] hover:border-[#0284C7] dark:hover:border-[#7DD3FC]',
      filterActiveClass: 'bg-[#0284C7] text-white border-[#7DD3FC] ring-2 ring-[#7DD3FC]/50 shadow-xs',
    },
  },
  // 4. Eventos y servicios asociados
  {
    match: (c) => c.includes('eventos'),
    theme: {
      id: 'eventos',
      isMatched: true,
      icon: PartyPopper,
      lightHex: '#F472B6',
      darkHex: '#BE185D',
      pillClass:
        'bg-gradient-to-r from-[#F472B6]/15 to-[#F472B6]/35 border-[#F472B6] text-[#BE185D] dark:from-[#F472B6]/15 dark:to-[#F472B6]/25 dark:border-[#F472B6]/50 dark:text-[#F472B6]',
      accentBarClass: 'from-[#BE185D] to-[#F472B6]',
      textClass: 'text-[#BE185D] dark:text-[#F472B6]',
      iconClass: 'text-[#BE185D] dark:text-[#F472B6]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#F472B6]/80 dark:border-[#F472B6]/35 hover:bg-[#F472B6]/15 dark:hover:bg-[#F472B6]/15 hover:text-[#BE185D] dark:hover:text-[#F472B6] hover:border-[#BE185D] dark:hover:border-[#F472B6]',
      filterActiveClass: 'bg-[#BE185D] text-white border-[#F472B6] ring-2 ring-[#F472B6]/50 shadow-xs',
    },
  },
  // 5. SEGURIDAD Y MEDIO AMBIENTE
  {
    match: (c) => c.includes('medio ambiente') || c.includes('seguridad y medio'),
    theme: {
      id: 'seguridad-medio-ambiente',
      isMatched: true,
      icon: Leaf,
      lightHex: '#4ADE80',
      darkHex: '#15803D',
      pillClass:
        'bg-gradient-to-r from-[#4ADE80]/20 to-[#4ADE80]/40 border-[#4ADE80] text-[#15803D] dark:from-[#4ADE80]/15 dark:to-[#4ADE80]/25 dark:border-[#4ADE80]/50 dark:text-[#4ADE80]',
      accentBarClass: 'from-[#15803D] to-[#4ADE80]',
      textClass: 'text-[#15803D] dark:text-[#4ADE80]',
      iconClass: 'text-[#15803D] dark:text-[#4ADE80]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#4ADE80]/80 dark:border-[#4ADE80]/35 hover:bg-[#4ADE80]/20 dark:hover:bg-[#4ADE80]/15 hover:text-[#15803D] dark:hover:text-[#4ADE80] hover:border-[#15803D] dark:hover:border-[#4ADE80]',
      filterActiveClass: 'bg-[#15803D] text-white border-[#4ADE80] ring-2 ring-[#4ADE80]/50 shadow-xs',
    },
  },
  // 6. Recursos Humanos
  {
    match: (c) => c.includes('recursos humanos') || c.includes('rrhh') || c.includes('organizaciones'),
    theme: {
      id: 'organizaciones-rrhh',
      isMatched: true,
      icon: Users,
      lightHex: '#93C5FD',
      darkHex: '#1D4ED8',
      pillClass:
        'bg-gradient-to-r from-[#93C5FD]/20 to-[#93C5FD]/45 border-[#93C5FD] text-[#1D4ED8] dark:from-[#93C5FD]/15 dark:to-[#93C5FD]/25 dark:border-[#93C5FD]/50 dark:text-[#93C5FD]',
      accentBarClass: 'from-[#1D4ED8] to-[#93C5FD]',
      textClass: 'text-[#1D4ED8] dark:text-[#93C5FD]',
      iconClass: 'text-[#1D4ED8] dark:text-[#93C5FD]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#93C5FD]/90 dark:border-[#93C5FD]/35 hover:bg-[#93C5FD]/20 dark:hover:bg-[#93C5FD]/15 hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] hover:border-[#1D4ED8] dark:hover:border-[#93C5FD]',
      filterActiveClass: 'bg-[#1D4ED8] text-white border-[#93C5FD] ring-2 ring-[#93C5FD]/50 shadow-xs',
    },
  },
  // 7. Industria Alimentaria
  {
    match: (c) => c.includes('alimentaria') || c.includes('gastronomia'),
    theme: {
      id: 'gastronomia',
      isMatched: true,
      icon: Utensils,
      lightHex: '#FB923C',
      darkHex: '#B91C1C',
      pillClass:
        'bg-gradient-to-r from-[#FB923C]/20 to-[#FB923C]/40 border-[#FB923C] text-[#B91C1C] dark:from-[#FB923C]/15 dark:to-[#FB923C]/25 dark:border-[#FB923C]/50 dark:text-[#FB923C]',
      accentBarClass: 'from-[#B91C1C] to-[#FB923C]',
      textClass: 'text-[#B91C1C] dark:text-[#FB923C]',
      iconClass: 'text-[#B91C1C] dark:text-[#FB923C]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FB923C]/80 dark:border-[#FB923C]/35 hover:bg-[#FB923C]/20 dark:hover:bg-[#FB923C]/15 hover:text-[#B91C1C] dark:hover:text-[#FB923C] hover:border-[#B91C1C] dark:hover:border-[#FB923C]',
      filterActiveClass: 'bg-[#B91C1C] text-white border-[#FB923C] ring-2 ring-[#FB923C]/50 shadow-xs',
    },
  },
  // 8. Informática
  {
    match: (c) => c.includes('informatica'),
    theme: {
      id: 'informatica',
      isMatched: true,
      icon: Laptop,
      lightHex: '#008CA8',
      darkHex: '#0F2D59',
      pillClass:
        'bg-gradient-to-r from-[#008CA8]/15 to-[#008CA8]/30 border-[#008CA8] text-[#0F2D59] dark:from-[#008CA8]/20 dark:to-[#008CA8]/35 dark:border-[#38C6E3]/55 dark:text-[#52CCE5]',
      accentBarClass: 'from-[#0F2D59] to-[#008CA8]',
      textClass: 'text-[#0F2D59] dark:text-[#52CCE5]',
      iconClass: 'text-[#008CA8] dark:text-[#52CCE5]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#008CA8]/60 dark:border-[#008CA8]/45 hover:bg-[#008CA8]/15 dark:hover:bg-[#008CA8]/20 hover:text-[#0F2D59] dark:hover:text-[#52CCE5] hover:border-[#008CA8] dark:hover:border-[#38C6E3]',
      filterActiveClass: 'bg-[#0F2D59] text-white border-[#008CA8] ring-2 ring-[#008CA8]/40 shadow-xs',
    },
  },
  // 9. Industria de la Indumentaria
  {
    match: (c) => c.includes('indumentaria') || c.includes('textil'),
    theme: {
      id: 'industria-textil',
      isMatched: true,
      icon: Scissors,
      lightHex: '#F472B6',
      darkHex: '#A21CAF',
      pillClass:
        'bg-gradient-to-r from-[#F472B6]/15 to-[#F472B6]/35 border-[#F472B6] text-[#A21CAF] dark:from-[#F472B6]/15 dark:to-[#F472B6]/25 dark:border-[#F472B6]/50 dark:text-[#F472B6]',
      accentBarClass: 'from-[#A21CAF] to-[#F472B6]',
      textClass: 'text-[#A21CAF] dark:text-[#F472B6]',
      iconClass: 'text-[#A21CAF] dark:text-[#F472B6]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#F472B6]/80 dark:border-[#F472B6]/35 hover:bg-[#F472B6]/15 dark:hover:bg-[#F472B6]/15 hover:text-[#A21CAF] dark:hover:text-[#F472B6] hover:border-[#A21CAF] dark:hover:border-[#F472B6]',
      filterActiveClass: 'bg-[#A21CAF] text-white border-[#F472B6] ring-2 ring-[#F472B6]/50 shadow-xs',
    },
  },
  // 10. Salud
  {
    match: (c) => c.includes('salud'),
    theme: {
      id: 'salud',
      isMatched: true,
      icon: HeartPulse,
      lightHex: '#6EE7B7',
      darkHex: '#047857',
      pillClass:
        'bg-gradient-to-r from-[#6EE7B7]/25 to-[#6EE7B7]/50 border-[#6EE7B7] text-[#047857] dark:from-[#6EE7B7]/15 dark:to-[#6EE7B7]/25 dark:border-[#6EE7B7]/50 dark:text-[#6EE7B7]',
      accentBarClass: 'from-[#047857] to-[#6EE7B7]',
      textClass: 'text-[#047857] dark:text-[#6EE7B7]',
      iconClass: 'text-[#047857] dark:text-[#6EE7B7]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#6EE7B7] dark:border-[#6EE7B7]/35 hover:bg-[#6EE7B7]/25 dark:hover:bg-[#6EE7B7]/15 hover:text-[#047857] dark:hover:text-[#6EE7B7] hover:border-[#047857] dark:hover:border-[#6EE7B7]',
      filterActiveClass: 'bg-[#047857] text-white border-[#6EE7B7] ring-2 ring-[#6EE7B7]/50 shadow-xs',
    },
  },
  // 11. Construcciones Civiles
  {
    match: (c) => c.includes('construcciones civiles') || c.includes('construccion'),
    theme: {
      id: 'construcciones-civiles',
      isMatched: true,
      icon: Wrench,
      lightHex: '#D1D5DB',
      darkHex: '#374151',
      pillClass:
        'bg-gradient-to-r from-[#D1D5DB]/35 to-[#D1D5DB]/70 border-[#D1D5DB] text-[#374151] dark:from-[#D1D5DB]/15 dark:to-[#D1D5DB]/25 dark:border-[#D1D5DB]/40 dark:text-[#D1D5DB]',
      accentBarClass: 'from-[#374151] to-[#D1D5DB]',
      textClass: 'text-[#374151] dark:text-[#D1D5DB]',
      iconClass: 'text-[#374151] dark:text-[#D1D5DB]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#D1D5DB] dark:border-[#D1D5DB]/30 hover:bg-[#D1D5DB]/35 dark:hover:bg-[#D1D5DB]/15 hover:text-[#374151] dark:hover:text-[#F3F4F6] hover:border-[#374151] dark:hover:border-[#D1D5DB]',
      filterActiveClass: 'bg-[#374151] text-white border-[#D1D5DB] ring-2 ring-[#D1D5DB]/70 shadow-xs',
    },
  },
  // 12. Metalmecánica
  {
    match: (c) => c.includes('metalmecanica'),
    theme: {
      id: 'metalmecanica',
      isMatched: true,
      icon: Flame,
      lightHex: '#9CA3AF',
      darkHex: '#1F2937',
      pillClass:
        'bg-gradient-to-r from-[#9CA3AF]/20 to-[#9CA3AF]/45 border-[#9CA3AF] text-[#1F2937] dark:from-[#9CA3AF]/15 dark:to-[#9CA3AF]/25 dark:border-[#9CA3AF]/45 dark:text-[#D1D5DB]',
      accentBarClass: 'from-[#1F2937] to-[#9CA3AF]',
      textClass: 'text-[#1F2937] dark:text-[#CBD5E1]',
      iconClass: 'text-[#1F2937] dark:text-[#CBD5E1]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#9CA3AF] dark:border-[#9CA3AF]/35 hover:bg-[#9CA3AF]/20 dark:hover:bg-[#9CA3AF]/15 hover:text-[#1F2937] dark:hover:text-[#F3F4F6] hover:border-[#1F2937] dark:hover:border-[#D1D5DB]',
      filterActiveClass: 'bg-[#1F2937] text-white border-[#9CA3AF] ring-2 ring-[#9CA3AF]/60 shadow-xs',
    },
  },
  // 13. Servicios para la Industria y el Comercio
  {
    match: (c) => c.includes('comercio'),
    theme: {
      id: 'servicios-comercio',
      isMatched: true,
      icon: Store,
      lightHex: '#FACC15',
      darkHex: '#A16207',
      pillClass:
        'bg-gradient-to-r from-[#FACC15]/20 to-[#FACC15]/45 border-[#FACC15] text-[#A16207] dark:from-[#FACC15]/15 dark:to-[#FACC15]/25 dark:border-[#FACC15]/50 dark:text-[#FACC15]',
      accentBarClass: 'from-[#A16207] to-[#FACC15]',
      textClass: 'text-[#A16207] dark:text-[#FACC15]',
      iconClass: 'text-[#A16207] dark:text-[#FACC15]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FACC15]/90 dark:border-[#FACC15]/35 hover:bg-[#FACC15]/20 dark:hover:bg-[#FACC15]/15 hover:text-[#A16207] dark:hover:text-[#FACC15] hover:border-[#A16207] dark:hover:border-[#FACC15]',
      filterActiveClass: 'bg-[#A16207] text-white border-[#FACC15] ring-2 ring-[#FACC15]/55 shadow-xs',
    },
  },
  // 14. Industria de la Madera
  {
    match: (c) => c.includes('madera'),
    theme: {
      id: 'industria-madera',
      isMatched: true,
      icon: TreePine,
      lightHex: '#FDBA74',
      darkHex: '#78350F',
      pillClass:
        'bg-gradient-to-r from-[#FDBA74]/25 to-[#FDBA74]/55 border-[#FDBA74] text-[#78350F] dark:from-[#FDBA74]/15 dark:to-[#FDBA74]/25 dark:border-[#FDBA74]/50 dark:text-[#FDBA74]',
      accentBarClass: 'from-[#78350F] to-[#FDBA74]',
      textClass: 'text-[#78350F] dark:text-[#FDBA74]',
      iconClass: 'text-[#78350F] dark:text-[#FDBA74]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FDBA74]/90 dark:border-[#FDBA74]/35 hover:bg-[#FDBA74]/25 dark:hover:bg-[#FDBA74]/15 hover:text-[#78350F] dark:hover:text-[#FDBA74] hover:border-[#78350F] dark:hover:border-[#FDBA74]',
      filterActiveClass: 'bg-[#78350F] text-white border-[#FDBA74] ring-2 ring-[#FDBA74]/55 shadow-xs',
    },
  },
  // 15. Estética
  {
    match: (c) => c.includes('estetica'),
    theme: {
      id: 'estetica',
      isMatched: true,
      icon: Sparkles,
      lightHex: '#FBCFE8',
      darkHex: '#9D174D',
      pillClass:
        'bg-gradient-to-r from-[#FBCFE8]/45 to-[#FBCFE8]/85 border-[#FBCFE8] text-[#9D174D] dark:from-[#FBCFE8]/15 dark:to-[#FBCFE8]/25 dark:border-[#FBCFE8]/50 dark:text-[#FBCFE8]',
      accentBarClass: 'from-[#9D174D] to-[#FBCFE8]',
      textClass: 'text-[#9D174D] dark:text-[#FBCFE8]',
      iconClass: 'text-[#9D174D] dark:text-[#FBCFE8]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FBCFE8] dark:border-[#FBCFE8]/35 hover:bg-[#FBCFE8]/50 dark:hover:bg-[#FBCFE8]/15 hover:text-[#9D174D] dark:hover:text-[#FBCFE8] hover:border-[#9D174D] dark:hover:border-[#FBCFE8]',
      filterActiveClass: 'bg-[#9D174D] text-white border-[#FBCFE8] ring-2 ring-[#FBCFE8]/80 shadow-xs',
    },
  },
  // 16. Comunicación
  {
    match: (c) => c.includes('comunicacion'),
    theme: {
      id: 'comunicacion',
      isMatched: true,
      icon: Megaphone,
      lightHex: '#C084FC',
      darkHex: '#6B21A8',
      pillClass:
        'bg-gradient-to-r from-[#C084FC]/18 to-[#C084FC]/38 border-[#C084FC] text-[#6B21A8] dark:from-[#C084FC]/15 dark:to-[#C084FC]/25 dark:border-[#C084FC]/50 dark:text-[#C084FC]',
      accentBarClass: 'from-[#6B21A8] to-[#C084FC]',
      textClass: 'text-[#6B21A8] dark:text-[#C084FC]',
      iconClass: 'text-[#6B21A8] dark:text-[#C084FC]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#C084FC]/85 dark:border-[#C084FC]/35 hover:bg-[#C084FC]/20 dark:hover:bg-[#C084FC]/15 hover:text-[#6B21A8] dark:hover:text-[#C084FC] hover:border-[#6B21A8] dark:hover:border-[#C084FC]',
      filterActiveClass: 'bg-[#6B21A8] text-white border-[#C084FC] ring-2 ring-[#C084FC]/50 shadow-xs',
    },
  },
  // 17. Servicios Generales
  {
    match: (c) => c.includes('servicios generales'),
    theme: {
      id: 'servicios-generales',
      isMatched: true,
      icon: Hammer,
      lightHex: '#CBD5E1',
      darkHex: '#475569',
      pillClass:
        'bg-gradient-to-r from-[#CBD5E1]/30 to-[#CBD5E1]/65 border-[#CBD5E1] text-[#475569] dark:from-[#CBD5E1]/15 dark:to-[#CBD5E1]/25 dark:border-[#CBD5E1]/40 dark:text-[#CBD5E1]',
      accentBarClass: 'from-[#475569] to-[#CBD5E1]',
      textClass: 'text-[#475569] dark:text-[#CBD5E1]',
      iconClass: 'text-[#475569] dark:text-[#CBD5E1]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#CBD5E1] dark:border-[#CBD5E1]/30 hover:bg-[#CBD5E1]/35 dark:hover:bg-[#CBD5E1]/15 hover:text-[#475569] dark:hover:text-[#F1F5F9] hover:border-[#475569] dark:hover:border-[#CBD5E1]',
      filterActiveClass: 'bg-[#475569] text-white border-[#CBD5E1] ring-2 ring-[#CBD5E1]/75 shadow-xs',
    },
  },
  // 18. Actividad pesquera
  {
    match: (c) => c.includes('pesquera') || c.includes('pesca'),
    theme: {
      id: 'actividad-pesquera',
      isMatched: true,
      icon: Fish,
      lightHex: '#38BDF8',
      darkHex: '#0369A1',
      pillClass:
        'bg-gradient-to-r from-[#38BDF8]/18 to-[#38BDF8]/38 border-[#38BDF8] text-[#0369A1] dark:from-[#38BDF8]/15 dark:to-[#38BDF8]/25 dark:border-[#38BDF8]/50 dark:text-[#38BDF8]',
      accentBarClass: 'from-[#0369A1] to-[#38BDF8]',
      textClass: 'text-[#0369A1] dark:text-[#38BDF8]',
      iconClass: 'text-[#0369A1] dark:text-[#38BDF8]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#38BDF8]/80 dark:border-[#38BDF8]/35 hover:bg-[#38BDF8]/18 dark:hover:bg-[#38BDF8]/15 hover:text-[#0369A1] dark:hover:text-[#38BDF8] hover:border-[#0369A1] dark:hover:border-[#38BDF8]',
      filterActiveClass: 'bg-[#0369A1] text-white border-[#38BDF8] ring-2 ring-[#38BDF8]/50 shadow-xs',
    },
  },
  // 19. Producción Agropecuaria
  {
    match: (c) => c.includes('agropecuaria'),
    theme: {
      id: 'produccion-agropecuaria',
      isMatched: true,
      icon: Sprout,
      lightHex: '#A3E635',
      darkHex: '#4D7C0F',
      pillClass:
        'bg-gradient-to-r from-[#A3E635]/20 to-[#A3E635]/45 border-[#A3E635] text-[#4D7C0F] dark:from-[#A3E635]/15 dark:to-[#A3E635]/25 dark:border-[#A3E635]/50 dark:text-[#A3E635]',
      accentBarClass: 'from-[#4D7C0F] to-[#A3E635]',
      textClass: 'text-[#4D7C0F] dark:text-[#A3E635]',
      iconClass: 'text-[#4D7C0F] dark:text-[#A3E635]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#A3E635]/90 dark:border-[#A3E635]/35 hover:bg-[#A3E635]/20 dark:hover:bg-[#A3E635]/15 hover:text-[#4D7C0F] dark:hover:text-[#A3E635] hover:border-[#4D7C0F] dark:hover:border-[#A3E635]',
      filterActiveClass: 'bg-[#4D7C0F] text-white border-[#A3E635] ring-2 ring-[#A3E635]/55 shadow-xs',
    },
  },
  // 20. Actividad Vial
  {
    match: (c) => c.includes('vial'),
    theme: {
      id: 'actividad-vial',
      isMatched: true,
      icon: TrafficCone,
      lightHex: '#FBBF24',
      darkHex: '#B45309',
      pillClass:
        'bg-gradient-to-r from-[#FBBF24]/20 to-[#FBBF24]/45 border-[#FBBF24] text-[#B45309] dark:from-[#FBBF24]/15 dark:to-[#FBBF24]/25 dark:border-[#FBBF24]/50 dark:text-[#FBBF24]',
      accentBarClass: 'from-[#B45309] to-[#FBBF24]',
      textClass: 'text-[#B45309] dark:text-[#FBBF24]',
      iconClass: 'text-[#B45309] dark:text-[#FBBF24]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#FBBF24]/90 dark:border-[#FBBF24]/35 hover:bg-[#FBBF24]/20 dark:hover:bg-[#FBBF24]/15 hover:text-[#B45309] dark:hover:text-[#FBBF24] hover:border-[#B45309] dark:hover:border-[#FBBF24]',
      filterActiveClass: 'bg-[#B45309] text-white border-[#FBBF24] ring-2 ring-[#FBBF24]/55 shadow-xs',
    },
  },
  // 21. Mecánica Ferroviaria
  {
    match: (c) => c.includes('ferroviaria'),
    theme: {
      id: 'mecanica-ferroviaria',
      isMatched: true,
      icon: TrainFront,
      lightHex: '#A1A1AA',
      darkHex: '#27272A',
      pillClass:
        'bg-gradient-to-r from-[#A1A1AA]/20 to-[#A1A1AA]/45 border-[#A1A1AA] text-[#27272A] dark:from-[#A1A1AA]/15 dark:to-[#A1A1AA]/25 dark:border-[#A1A1AA]/45 dark:text-[#D4D4D8]',
      accentBarClass: 'from-[#27272A] to-[#A1A1AA]',
      textClass: 'text-[#27272A] dark:text-[#D4D4D8]',
      iconClass: 'text-[#27272A] dark:text-[#D4D4D8]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#A1A1AA] dark:border-[#A1A1AA]/35 hover:bg-[#A1A1AA]/20 dark:hover:bg-[#A1A1AA]/15 hover:text-[#27272A] dark:hover:text-[#F4F4F5] hover:border-[#27272A] dark:hover:border-[#D4D4D8]',
      filterActiveClass: 'bg-[#27272A] text-white border-[#A1A1AA] ring-2 ring-[#A1A1AA]/60 shadow-xs',
    },
  },
  // 22. Climatización
  {
    match: (c) => c.includes('climatizacion'),
    theme: {
      id: 'climatizacion',
      isMatched: true,
      icon: Snowflake,
      lightHex: '#A5F3FC',
      darkHex: '#155E75',
      pillClass:
        'bg-gradient-to-r from-[#A5F3FC]/35 to-[#A5F3FC]/70 border-[#A5F3FC] text-[#155E75] dark:from-[#A5F3FC]/15 dark:to-[#A5F3FC]/25 dark:border-[#A5F3FC]/50 dark:text-[#A5F3FC]',
      accentBarClass: 'from-[#155E75] to-[#A5F3FC]',
      textClass: 'text-[#155E75] dark:text-[#A5F3FC]',
      iconClass: 'text-[#155E75] dark:text-[#A5F3FC]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#A5F3FC] dark:border-[#A5F3FC]/35 hover:bg-[#A5F3FC]/35 dark:hover:bg-[#A5F3FC]/15 hover:text-[#155E75] dark:hover:text-[#A5F3FC] hover:border-[#155E75] dark:hover:border-[#A5F3FC]',
      filterActiveClass: 'bg-[#155E75] text-white border-[#A5F3FC] ring-2 ring-[#A5F3FC]/70 shadow-xs',
    },
  },
  // 23. Deportes y Recreación
  {
    match: (c) => c.includes('deportes') || c.includes('recreacion'),
    theme: {
      id: 'deportes-recreacion',
      isMatched: true,
      icon: Dumbbell,
      lightHex: '#F87171',
      darkHex: '#C8232C',
      pillClass:
        'bg-gradient-to-r from-[#F87171]/18 to-[#F87171]/35 border-[#F87171] text-[#C8232C] dark:from-[#F87171]/15 dark:to-[#F87171]/25 dark:border-[#F87171]/50 dark:text-[#F87171]',
      accentBarClass: 'from-[#C8232C] to-[#F87171]',
      textClass: 'text-[#C8232C] dark:text-[#F87171]',
      iconClass: 'text-[#C8232C] dark:text-[#F87171]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#F87171]/80 dark:border-[#F87171]/35 hover:bg-[#F87171]/18 dark:hover:bg-[#F87171]/15 hover:text-[#C8232C] dark:hover:text-[#F87171] hover:border-[#C8232C] dark:hover:border-[#F87171]',
      filterActiveClass: 'bg-[#C8232C] text-white border-[#F87171] ring-2 ring-[#F87171]/50 shadow-xs',
    },
  },
  // 24. Electromecánica
  {
    match: (c) => c.includes('electromecanica'),
    theme: {
      id: 'electromecanica',
      isMatched: true,
      icon: Cog,
      lightHex: '#38BDF8',
      darkHex: '#1E3A8A',
      pillClass:
        'bg-gradient-to-r from-[#38BDF8]/18 to-[#38BDF8]/38 border-[#38BDF8] text-[#1E3A8A] dark:from-[#38BDF8]/15 dark:to-[#38BDF8]/25 dark:border-[#38BDF8]/50 dark:text-[#38BDF8]',
      accentBarClass: 'from-[#1E3A8A] to-[#38BDF8]',
      textClass: 'text-[#1E3A8A] dark:text-[#38BDF8]',
      iconClass: 'text-[#1E3A8A] dark:text-[#38BDF8]',
      filterIdleClass:
        'bg-white dark:bg-[#191C1E] text-[#44474F] dark:text-slate-300 border-[#38BDF8]/80 dark:border-[#38BDF8]/35 hover:bg-[#38BDF8]/18 dark:hover:bg-[#38BDF8]/15 hover:text-[#1E3A8A] dark:hover:text-[#38BDF8] hover:border-[#1E3A8A] dark:hover:border-[#38BDF8]',
      filterActiveClass: 'bg-[#1E3A8A] text-white border-[#38BDF8] ring-2 ring-[#38BDF8]/50 shadow-xs',
    },
  },
];

const normalizeCategory = (category: string): string =>
  category
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/**
 * Devuelve la configuración visual completa (colores e ícono) para una categoría.
 * Si la categoría no está en las 24 definidas, devuelve el tema estándar sin ícono.
 */
export const getCategoryTheme = (category: string): CategoryTheme => {
  if (!category || !category.trim()) return DEFAULT_THEME;
  const normalized = normalizeCategory(category);
  const found = CATEGORY_RULES.find((rule) => rule.match(normalized));
  return found ? found.theme : DEFAULT_THEME;
};

export const getCategoryIconComponent = (category: string): LucideIcon | null => {
  return getCategoryTheme(category).icon;
};

export const getCategoryIcon = (category: string, className = 'h-3.5 w-3.5'): React.ReactNode => {
  const IconComponent = getCategoryIconComponent(category);
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
};
