import {
  Bomb,
  Hammer,
  Hand,
  Lightbulb,
  PlusCircle,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { BoosterKey } from '../game/types';

export interface BonusMeta {
  key: BoosterKey;
  label: string;
  shortLabel: string;
  description: string;
  iconColor: string;
}

export const BONUS_ORDER: BoosterKey[] = [
  'hand',
  'bomb',
  'hammer',
  'prism',
  'extraMoves',
  'shuffle',
  'hint',
];

export const BONUS_META: Record<BoosterKey, BonusMeta> = {
  hand: {
    key: 'hand',
    label: 'Mãozinha',
    shortLabel: 'Mão',
    description: 'Troque duas peças vizinhas livremente, sem gastar jogada.',
    iconColor: 'text-[#6EE7B7]',
  },
  bomb: {
    key: 'bomb',
    label: 'Bomba',
    shortLabel: 'Bomba',
    description: 'Cai em um ponto aleatório e explode uma área 3×3.',
    iconColor: 'text-[#FB923C]',
  },
  hammer: {
    key: 'hammer',
    label: 'Martelo',
    shortLabel: 'Martelo',
    description: 'Quebra qualquer joia escolhida sem gastar jogada.',
    iconColor: 'text-[#FBBF24]',
  },
  prism: {
    key: 'prism',
    label: 'Raio Solar',
    shortLabel: 'Raio',
    description: 'Elimina todas as joias de uma mesma cor no tabuleiro.',
    iconColor: 'text-[#FDE047]',
  },
  extraMoves: {
    key: 'extraMoves',
    label: '+5 Jogadas',
    shortLabel: '+5 Jog.',
    description: 'Adiciona 5 jogadas extras na fase atual.',
    iconColor: 'text-[#A78BFA]',
  },
  shuffle: {
    key: 'shuffle',
    label: 'Embaralhar',
    shortLabel: 'Trocar',
    description: 'Reorganiza as joias comuns em novas combinações.',
    iconColor: 'text-[#7DD3FC]',
  },
  hint: {
    key: 'hint',
    label: 'Dica',
    shortLabel: 'Dica',
    description: 'Mostra a melhor jogada disponível no tabuleiro.',
    iconColor: 'text-[#F4D372]',
  },
};

export function BonusIcon({
  kind,
  className = 'h-4 w-4',
}: {
  kind: BoosterKey;
  className?: string;
}) {
  const color = BONUS_META[kind].iconColor;
  const cls = `${className} ${color}`;
  switch (kind) {
    case 'hand':
      return <Hand className={cls} />;
    case 'bomb':
      return <Bomb className={cls} />;
    case 'hammer':
      return <Hammer className={cls} />;
    case 'prism':
      return <Sparkles className={cls} />;
    case 'extraMoves':
      return <PlusCircle className={cls} />;
    case 'shuffle':
      return <Shuffle className={cls} />;
    case 'hint':
      return <Lightbulb className={cls} />;
  }
}
