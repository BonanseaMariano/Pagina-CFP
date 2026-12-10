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
  pillClass: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#0F2D59]',
  accentBarClass: 'from-[#0F2D59] to-[#008CA8]',
  textClass: 'text-[#008CA8]',
  iconClass: 'text-[#0F2D59]',
  filterIdleClass: 'bg-white text-[#44474F] border-[#CBD5E1] hover:border-[#008CA8] hover:text-[#008CA8]',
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
      pillClass: 'bg-gradient-to-r from-[#FDBA74]/20 to-[#FDBA74]/45 border-[#FDBA74] text-[#C2410C]',
      accentBarClass: 'from-[#C2410C] to-[#FDBA74]',
      textClass: 'text-[#C2410C]',
      iconClass: 'text-[#C2410C]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FDBA74]/80 hover:bg-[#FDBA74]/20 hover:text-[#C2410C] hover:border-[#C2410C]',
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
      pillClass: 'bg-gradient-to-r from-[#FDE047]/25 to-[#FDE047]/50 border-[#FDE047] text-[#CA8A04]',
      accentBarClass: 'from-[#CA8A04] to-[#FDE047]',
      textClass: 'text-[#CA8A04]',
      iconClass: 'text-[#CA8A04]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FDE047] hover:bg-[#FDE047]/25 hover:text-[#CA8A04] hover:border-[#CA8A04]',
      filterActiveClass: 'bg-[#CA8A04] text-white border-[#FDE047] ring-2 ring-[#FDE047]/60 shadow-xs',
    },
  },
  // 3. Turismo
  {
    match: (c) => c.includes('turismo'),
    theme: {
      id: 'turismo',
      isMatched: true,
      icon: Compass,
      lightHex: '#7DD3FC',
      darkHex: '#0284C7',
      pillClass: 'bg-gradient-to-r from-[#7DD3FC]/20 to-[#7DD3FC]/45 border-[#7DD3FC] text-[#0284C7]',
      accentBarClass: 'from-[#0284C7] to-[#7DD3FC]',
      textClass: 'text-[#0284C7]',
      iconClass: 'text-[#0284C7]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#7DD3FC]/90 hover:bg-[#7DD3FC]/20 hover:text-[#0284C7] hover:border-[#0284C7]',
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
      pillClass: 'bg-gradient-to-r from-[#F472B6]/15 to-[#F472B6]/35 border-[#F472B6] text-[#BE185D]',
      accentBarClass: 'from-[#BE185D] to-[#F472B6]',
      textClass: 'text-[#BE185D]',
      iconClass: 'text-[#BE185D]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#F472B6]/80 hover:bg-[#F472B6]/15 hover:text-[#BE185D] hover:border-[#BE185D]',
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
      pillClass: 'bg-gradient-to-r from-[#4ADE80]/20 to-[#4ADE80]/40 border-[#4ADE80] text-[#15803D]',
      accentBarClass: 'from-[#15803D] to-[#4ADE80]',
      textClass: 'text-[#15803D]',
      iconClass: 'text-[#15803D]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#4ADE80]/80 hover:bg-[#4ADE80]/20 hover:text-[#15803D] hover:border-[#15803D]',
      filterActiveClass: 'bg-[#15803D] text-white border-[#4ADE80] ring-2 ring-[#4ADE80]/50 shadow-xs',
    },
  },
  // 6. Organizaciones y RRHH
  {
    match: (c) => c.includes('organizaciones') || c.includes('rrhh') || c.includes('recursos humanos'),
    theme: {
      id: 'organizaciones-rrhh',
      isMatched: true,
      icon: Users,
      lightHex: '#93C5FD',
      darkHex: '#1D4ED8',
      pillClass: 'bg-gradient-to-r from-[#93C5FD]/20 to-[#93C5FD]/45 border-[#93C5FD] text-[#1D4ED8]',
      accentBarClass: 'from-[#1D4ED8] to-[#93C5FD]',
      textClass: 'text-[#1D4ED8]',
      iconClass: 'text-[#1D4ED8]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#93C5FD]/90 hover:bg-[#93C5FD]/20 hover:text-[#1D4ED8] hover:border-[#1D4ED8]',
      filterActiveClass: 'bg-[#1D4ED8] text-white border-[#93C5FD] ring-2 ring-[#93C5FD]/50 shadow-xs',
    },
  },
  // 7. Gastronomía
  {
    match: (c) => c.includes('gastronomia'),
    theme: {
      id: 'gastronomia',
      isMatched: true,
      icon: Utensils,
      lightHex: '#FB923C',
      darkHex: '#B91C1C',
      pillClass: 'bg-gradient-to-r from-[#FB923C]/20 to-[#FB923C]/40 border-[#FB923C] text-[#B91C1C]',
      accentBarClass: 'from-[#B91C1C] to-[#FB923C]',
      textClass: 'text-[#B91C1C]',
      iconClass: 'text-[#B91C1C]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FB923C]/80 hover:bg-[#FB923C]/20 hover:text-[#B91C1C] hover:border-[#B91C1C]',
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
      pillClass: 'bg-gradient-to-r from-[#008CA8]/15 to-[#008CA8]/30 border-[#008CA8] text-[#0F2D59]',
      accentBarClass: 'from-[#0F2D59] to-[#008CA8]',
      textClass: 'text-[#0F2D59]',
      iconClass: 'text-[#008CA8]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#008CA8]/60 hover:bg-[#008CA8]/15 hover:text-[#0F2D59] hover:border-[#008CA8]',
      filterActiveClass: 'bg-[#0F2D59] text-white border-[#008CA8] ring-2 ring-[#008CA8]/40 shadow-xs',
    },
  },
  // 9. Industria textil
  {
    match: (c) => c.includes('textil'),
    theme: {
      id: 'industria-textil',
      isMatched: true,
      icon: Scissors,
      lightHex: '#F472B6',
      darkHex: '#A21CAF',
      pillClass: 'bg-gradient-to-r from-[#F472B6]/15 to-[#F472B6]/35 border-[#F472B6] text-[#A21CAF]',
      accentBarClass: 'from-[#A21CAF] to-[#F472B6]',
      textClass: 'text-[#A21CAF]',
      iconClass: 'text-[#A21CAF]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#F472B6]/80 hover:bg-[#F472B6]/15 hover:text-[#A21CAF] hover:border-[#A21CAF]',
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
      pillClass: 'bg-gradient-to-r from-[#6EE7B7]/25 to-[#6EE7B7]/50 border-[#6EE7B7] text-[#047857]',
      accentBarClass: 'from-[#047857] to-[#6EE7B7]',
      textClass: 'text-[#047857]',
      iconClass: 'text-[#047857]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#6EE7B7] hover:bg-[#6EE7B7]/25 hover:text-[#047857] hover:border-[#047857]',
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
      pillClass: 'bg-gradient-to-r from-[#D1D5DB]/35 to-[#D1D5DB]/70 border-[#D1D5DB] text-[#374151]',
      accentBarClass: 'from-[#374151] to-[#D1D5DB]',
      textClass: 'text-[#374151]',
      iconClass: 'text-[#374151]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#D1D5DB] hover:bg-[#D1D5DB]/35 hover:text-[#374151] hover:border-[#374151]',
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
      pillClass: 'bg-gradient-to-r from-[#9CA3AF]/20 to-[#9CA3AF]/45 border-[#9CA3AF] text-[#1F2937]',
      accentBarClass: 'from-[#1F2937] to-[#9CA3AF]',
      textClass: 'text-[#1F2937]',
      iconClass: 'text-[#1F2937]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#9CA3AF] hover:bg-[#9CA3AF]/20 hover:text-[#1F2937] hover:border-[#1F2937]',
      filterActiveClass: 'bg-[#1F2937] text-white border-[#9CA3AF] ring-2 ring-[#9CA3AF]/60 shadow-xs',
    },
  },
  // 13. Servicios para el Comercio
  {
    match: (c) => c.includes('comercio'),
    theme: {
      id: 'servicios-comercio',
      isMatched: true,
      icon: Store,
      lightHex: '#FACC15',
      darkHex: '#A16207',
      pillClass: 'bg-gradient-to-r from-[#FACC15]/20 to-[#FACC15]/45 border-[#FACC15] text-[#A16207]',
      accentBarClass: 'from-[#A16207] to-[#FACC15]',
      textClass: 'text-[#A16207]',
      iconClass: 'text-[#A16207]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FACC15]/90 hover:bg-[#FACC15]/20 hover:text-[#A16207] hover:border-[#A16207]',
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
      pillClass: 'bg-gradient-to-r from-[#FDBA74]/25 to-[#FDBA74]/55 border-[#FDBA74] text-[#78350F]',
      accentBarClass: 'from-[#78350F] to-[#FDBA74]',
      textClass: 'text-[#78350F]',
      iconClass: 'text-[#78350F]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FDBA74]/90 hover:bg-[#FDBA74]/25 hover:text-[#78350F] hover:border-[#78350F]',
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
      pillClass: 'bg-gradient-to-r from-[#FBCFE8]/45 to-[#FBCFE8]/85 border-[#FBCFE8] text-[#9D174D]',
      accentBarClass: 'from-[#9D174D] to-[#FBCFE8]',
      textClass: 'text-[#9D174D]',
      iconClass: 'text-[#9D174D]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FBCFE8] hover:bg-[#FBCFE8]/50 hover:text-[#9D174D] hover:border-[#9D174D]',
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
      pillClass: 'bg-gradient-to-r from-[#C084FC]/18 to-[#C084FC]/38 border-[#C084FC] text-[#6B21A8]',
      accentBarClass: 'from-[#6B21A8] to-[#C084FC]',
      textClass: 'text-[#6B21A8]',
      iconClass: 'text-[#6B21A8]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#C084FC]/85 hover:bg-[#C084FC]/20 hover:text-[#6B21A8] hover:border-[#6B21A8]',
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
      pillClass: 'bg-gradient-to-r from-[#CBD5E1]/30 to-[#CBD5E1]/65 border-[#CBD5E1] text-[#475569]',
      accentBarClass: 'from-[#475569] to-[#CBD5E1]',
      textClass: 'text-[#475569]',
      iconClass: 'text-[#475569]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#CBD5E1] hover:bg-[#CBD5E1]/35 hover:text-[#475569] hover:border-[#475569]',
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
      pillClass: 'bg-gradient-to-r from-[#38BDF8]/18 to-[#38BDF8]/38 border-[#38BDF8] text-[#0369A1]',
      accentBarClass: 'from-[#0369A1] to-[#38BDF8]',
      textClass: 'text-[#0369A1]',
      iconClass: 'text-[#0369A1]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#38BDF8]/80 hover:bg-[#38BDF8]/18 hover:text-[#0369A1] hover:border-[#0369A1]',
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
      pillClass: 'bg-gradient-to-r from-[#A3E635]/20 to-[#A3E635]/45 border-[#A3E635] text-[#4D7C0F]',
      accentBarClass: 'from-[#4D7C0F] to-[#A3E635]',
      textClass: 'text-[#4D7C0F]',
      iconClass: 'text-[#4D7C0F]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#A3E635]/90 hover:bg-[#A3E635]/20 hover:text-[#4D7C0F] hover:border-[#4D7C0F]',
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
      pillClass: 'bg-gradient-to-r from-[#FBBF24]/20 to-[#FBBF24]/45 border-[#FBBF24] text-[#B45309]',
      accentBarClass: 'from-[#B45309] to-[#FBBF24]',
      textClass: 'text-[#B45309]',
      iconClass: 'text-[#B45309]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#FBBF24]/90 hover:bg-[#FBBF24]/20 hover:text-[#B45309] hover:border-[#B45309]',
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
      pillClass: 'bg-gradient-to-r from-[#A1A1AA]/20 to-[#A1A1AA]/45 border-[#A1A1AA] text-[#27272A]',
      accentBarClass: 'from-[#27272A] to-[#A1A1AA]',
      textClass: 'text-[#27272A]',
      iconClass: 'text-[#27272A]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#A1A1AA] hover:bg-[#A1A1AA]/20 hover:text-[#27272A] hover:border-[#27272A]',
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
      pillClass: 'bg-gradient-to-r from-[#A5F3FC]/35 to-[#A5F3FC]/70 border-[#A5F3FC] text-[#155E75]',
      accentBarClass: 'from-[#155E75] to-[#A5F3FC]',
      textClass: 'text-[#155E75]',
      iconClass: 'text-[#155E75]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#A5F3FC] hover:bg-[#A5F3FC]/35 hover:text-[#155E75] hover:border-[#155E75]',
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
      pillClass: 'bg-gradient-to-r from-[#F87171]/18 to-[#F87171]/35 border-[#F87171] text-[#C8232C]',
      accentBarClass: 'from-[#C8232C] to-[#F87171]',
      textClass: 'text-[#C8232C]',
      iconClass: 'text-[#C8232C]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#F87171]/80 hover:bg-[#F87171]/18 hover:text-[#C8232C] hover:border-[#C8232C]',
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
      pillClass: 'bg-gradient-to-r from-[#38BDF8]/18 to-[#38BDF8]/38 border-[#38BDF8] text-[#1E3A8A]',
      accentBarClass: 'from-[#1E3A8A] to-[#38BDF8]',
      textClass: 'text-[#1E3A8A]',
      iconClass: 'text-[#1E3A8A]',
      filterIdleClass: 'bg-white text-[#44474F] border-[#38BDF8]/80 hover:bg-[#38BDF8]/18 hover:text-[#1E3A8A] hover:border-[#1E3A8A]',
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
