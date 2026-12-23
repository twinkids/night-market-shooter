export type AppScreen = 'LOGIN' | 'LOBBY' | 'PLAYING' | 'RESULTS';

export type PrizeId = 'keychain' | 'doll' | 'bear';

export interface PrizeDefinition {
  id: PrizeId;
  name: string;
  minScore: number;
  image: string;
  description: string;
  accentClass: string;
}

export interface PlayerPrizes {
  keychain: number;
  doll: number;
  bear: number;
}

export interface PlayerProfile {
  nickname: string;
  highScore: number;
  bestAccuracy: number;
  gamesPlayed: number;
  prizes: PlayerPrizes;
  lastPlayedAt: string;
}

export interface StageConfig {
  stage: 1 | 2 | 3;
  title: string;
  subtitle: string;
  durationSec: number;
  maxAmmo: number;
  basePoints: number;
  penaltyPoints?: number;
}

export interface StageResult {
  stage: 1 | 2 | 3;
  scoreEarned: number;
  hits: number;
  shots: number;
  bossHits: number;
}

export interface GameSummary {
  totalScore: number;
  totalHits: number;
  totalShots: number;
  accuracy: number; // 0..100 integer
  maxStreak: number;
  stageResults: StageResult[];
  earnedPrize: PrizeDefinition | null;
  isNewRecord: boolean;
}

export const NIGHT_MARKET_BG = '/src/assets/images/night_market_bg_1798017082309.jpg';

export const PRIZES: PrizeDefinition[] = [
  {
    id: 'keychain',
    name: '珍奶鑰匙圈',
    minScore: 100,
    image: '/src/assets/images/prize_keychain_1798017082530.jpg',
    description: '超可愛珍珠奶茶吊飾',
    accentClass: 'text-[#b54708]',
  },
  {
    id: 'doll',
    name: '柴犬小娃娃',
    minScore: 250,
    image: '/src/assets/images/prize_small_doll_1798017081740.jpg',
    description: '戴紅領巾的軟綿柴柴',
    accentClass: 'text-[#c23121]',
  },
  {
    id: 'bear',
    name: '大熊娃娃',
    minScore: 450,
    image: '/src/assets/images/prize_big_bear_1798017081806.jpg',
    description: '拿星星燈籠的超大獎熊熊',
    accentClass: 'text-[#9a5f00]',
  },
];

export const STAGE_CONFIGS: StageConfig[] = [
  {
    stage: 1,
    title: '第 1 關：靜止罐子',
    subtitle: '瞄準木架上的汽水罐，每個 10 分',
    durationSec: 30,
    maxAmmo: 15,
    basePoints: 10,
  },
  {
    stage: 2,
    title: '第 2 關：滑動小鴨',
    subtitle: '打中左右移動的小鴨，每隻 20 分',
    durationSec: 30,
    maxAmmo: 15,
    basePoints: 20,
  },
  {
    stage: 3,
    title: '第 3 關：冒頭大挑戰',
    subtitle: '壞蛋 30 分，小心別打到老闆（扣 20 分）！',
    durationSec: 30,
    maxAmmo: 15,
    basePoints: 30,
    penaltyPoints: 20,
  },
];

export const COMBO_THRESHOLD = 3;

export function getPrizeForScore(score: number): PrizeDefinition | null {
  let awarded: PrizeDefinition | null = null;
  for (const prize of PRIZES) {
    if (score >= prize.minScore) {
      awarded = prize;
    }
  }
  return awarded;
}
