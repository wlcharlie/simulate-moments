import type { FatigueStage } from '../types/game';

// 疲勞階段定義
export const FATIGUE_STAGES: { name: FatigueStage; min: number; max: number; ap: number; mp: number }[] = [
  { name: '一般',     min: 0,  max: 10, ap: 6, mp: 100 },
  { name: '稍微忙碌', min: 11, max: 35, ap: 4, mp: 90 },
  { name: '感到吃力', min: 36, max: 65, ap: 4, mp: 70 },
  { name: '感到疲累', min: 66, max: 85, ap: 3, mp: 50 },
  { name: '過度疲勞', min: 86, max: 100, ap: 3, mp: 20 },
];

// 根據百分比取得疲勞階段
export function getFatigueStage(fp: number): typeof FATIGUE_STAGES[number] {
  const clampedFp = Math.max(0, Math.min(100, fp));
  return FATIGUE_STAGES.find(stage => clampedFp >= stage.min && clampedFp <= stage.max) || FATIGUE_STAGES[0];
}

// 根據百分比取得階段名稱
export function getFatigueStageName(fp: number): FatigueStage {
  return getFatigueStage(fp).name;
}

// 根據百分比取得階段索引 (0-4)
export function getFatigueStageIndex(fp: number): number {
  const stage = getFatigueStage(fp);
  return FATIGUE_STAGES.indexOf(stage);
}

// 睡覺恢復：降低兩個階段
export function recoverFatigue(fp: number): number {
  const currentIndex = getFatigueStageIndex(fp);

  // 降低兩個階段
  const targetIndex = Math.max(0, currentIndex - 2);
  const targetStage = FATIGUE_STAGES[targetIndex];

  // 恢復到目標階段的最低值
  return targetStage.min;
}

// 根據疲勞值取得隔天的 AP 和 MP
export function getStatsFromFatigue(fp: number): { ap: number; mp: number } {
  const stage = getFatigueStage(fp);
  return { ap: stage.ap, mp: stage.mp };
}
