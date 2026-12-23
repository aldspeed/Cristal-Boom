import { CharacterId } from './types';

export type WorldBiomeId =
  | 'forest'
  | 'canyon'
  | 'lagoon'
  | 'citadel'
  | 'sakura'
  | 'snow'
  | 'autumn'
  | 'aurora';

export interface WorldConfig {
  id: WorldBiomeId;
  name: string;
  bgImage: string;
  bgFilter: string;
  fallbackGradient: string;
  roadSolid: string;
  roadGlow: string;
  badgeBg: string;
  defaultMascot: Exclude<CharacterId, 'auto'>;
}

const BASE_BIOMES: Record<
  WorldBiomeId,
  Omit<WorldConfig, 'name' | 'bgFilter'>
> = {
  forest: {
    id: 'forest',
    bgImage: '/src/assets/images/world_forest_playful_bg_1798039258970.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #56CCF2 0%, #86EFAC 45%, #4ADE80 100%)',
    roadSolid: '#FFFBEB',
    roadGlow: 'rgba(253, 224, 71, 0.72)',
    badgeBg: 'bg-[#14532D]/82',
    defaultMascot: 'raposa',
  },
  canyon: {
    id: 'canyon',
    bgImage: '/src/assets/images/world_canyon_playful_bg_1798039260563.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #38BDF8 0%, #FCD34D 52%, #FB923C 100%)',
    roadSolid: '#FFFBEB',
    roadGlow: 'rgba(254, 240, 138, 0.75)',
    badgeBg: 'bg-[#7C2D12]/82',
    defaultMascot: 'gecko',
  },
  lagoon: {
    id: 'lagoon',
    bgImage: '/src/assets/images/world_lagoon_bg_1798038311472.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #38BDF8 0%, #22D3EE 52%, #0284C7 100%)',
    roadSolid: '#F0F9FF',
    roadGlow: 'rgba(186, 230, 253, 0.78)',
    badgeBg: 'bg-[#0369A1]/82',
    defaultMascot: 'tartaruga',
  },
  citadel: {
    id: 'citadel',
    bgImage: '/src/assets/images/world_citadel_bg_1798038311994.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #93C5FD 0%, #C4B5FD 50%, #FDE68A 100%)',
    roadSolid: '#FFFBEB',
    roadGlow: 'rgba(245, 208, 254, 0.8)',
    badgeBg: 'bg-[#4C1D95]/82',
    defaultMascot: 'coruja',
  },
  sakura: {
    id: 'sakura',
    bgImage: '/src/assets/images/world_sakura_playful_bg_1798039259668.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #7DD3FC 0%, #FBCFE8 52%, #86EFAC 100%)',
    roadSolid: '#FFF1F2',
    roadGlow: 'rgba(251, 113, 133, 0.65)',
    badgeBg: 'bg-[#9D174D]/82',
    defaultMascot: 'coelho',
  },
  snow: {
    id: 'snow',
    bgImage: '/src/assets/images/world_snow_playful_bg_1798039261226.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #38BDF8 0%, #BAE6FD 52%, #E0F2FE 100%)',
    roadSolid: '#FFFBEB',
    roadGlow: 'rgba(125, 211, 252, 0.78)',
    badgeBg: 'bg-[#075985]/82',
    defaultMascot: 'pinguim',
  },
  autumn: {
    id: 'autumn',
    bgImage: '/src/assets/images/world_autumn_playful_bg_1798039262550.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #7DD3FC 0%, #FDE047 50%, #FB923C 100%)',
    roadSolid: '#FFFBEB',
    roadGlow: 'rgba(251, 191, 36, 0.72)',
    badgeBg: 'bg-[#9A3412]/82',
    defaultMascot: 'panda',
  },
  aurora: {
    id: 'aurora',
    bgImage: '/src/assets/images/world_aurora_playful_bg_1798039261077.jpg',
    fallbackGradient:
      'linear-gradient(180deg, #818CF8 0%, #67E8F9 52%, #F9A8D4 100%)',
    roadSolid: '#FEF9C3',
    roadGlow: 'rgba(94, 234, 212, 0.78)',
    badgeBg: 'bg-[#312E81]/82',
    defaultMascot: 'gato',
  },
};

const BIOME_CYCLE: WorldBiomeId[] = [
  'forest',
  'canyon',
  'lagoon',
  'sakura',
  'snow',
  'autumn',
  'citadel',
  'aurora',
];

/**
 * 50 unique handcrafted Portuguese world names — one for every 20-level stage
 * spanning levels 1 to 1000!
 */
export const WORLD_NAMES: string[] = [
  'Bosque das Esmeraldas',
  'Vale do Topázio',
  'Baía da Safira',
  'Jardim das Cerejeiras',
  'Cordilheira de Cristal',
  'Bosque de Outono',
  'Cidadela do Prisma',
  'Fiorde da Aurora',
  'Clareira do Musgo',
  'Cânion Dourado',
  'Atol das Pérolas',
  'Encosta de Pétalas',
  'Cume Nevado',
  'Trilha do Âmbar',
  'Santuário Celeste',
  'Vila do Norte',
  'Floresta Encantada',
  'Desfiladeiro Solar',
  'Recife Turquesa',
  'Alameda Rosa',
  'Glaciar do Vento',
  'Cabana das Folhas',
  'Ilhas Flutuantes',
  'Noite Boreal',
  'Riacho de Jade',
  'Oásis do Mirante',
  'Praia dos Corais',
  'Monte Sakura',
  'Passo Congelado',
  'Vale Dourado',
  'Observatório Real',
  'Costa das Estrelas',
  'Reserva Esmeralda',
  'Cascatas de Areia',
  'Laguna Azul',
  'Ponte das Flores',
  'Pico de Diamante',
  'Bosque do Poente',
  'Terraço das Nuvens',
  'Enseada Lunar',
  'Mata Luminosa',
  'Torre de Citrino',
  'Arquipélago Claro',
  'Templo da Flor',
  'Horizonte Branco',
  'Estrada de Outono',
  'Jardim Astral',
  'Caminho da Aurora',
  'Coração da Lapidação',
  'Coroa dos Mil Níveis',
];

export function getWorldForGroup(groupIndex: number): WorldConfig {
  const safeIdx = Math.max(0, groupIndex);
  const biomeId = BIOME_CYCLE[safeIdx % BIOME_CYCLE.length];
  const base = BASE_BIOMES[biomeId];
  const cycleNum = Math.floor(safeIdx / BIOME_CYCLE.length);

  // Subtle unique atmosphere shift on later cycles so every 20-level group feels fresh
  const hueShift = cycleNum === 0 ? 0 : ((cycleNum * 23 + safeIdx * 7) % 50) - 25;
  const saturate = cycleNum === 0 ? 1 : 0.96 + (cycleNum % 3) * 0.08;
  const brightness = cycleNum === 0 ? 1 : 0.96 + ((cycleNum + safeIdx) % 2) * 0.06;

  const bgFilter =
    cycleNum === 0
      ? 'none'
      : `hue-rotate(${hueShift}deg) saturate(${saturate.toFixed(2)}) brightness(${brightness.toFixed(2)})`;

  return {
    ...base,
    name: WORLD_NAMES[safeIdx] ?? `Mundo ${safeIdx + 1}`,
    bgFilter,
  };
}
