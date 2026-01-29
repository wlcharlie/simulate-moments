// 遊戲類型定義

export type DayOfWeek = '地日' | '水日' | '火日' | '風日' | '空日';

// 疲勞值階段名稱
export type FatigueStage = '一般' | '稍微忙碌' | '感到吃力' | '感到疲累' | '過度疲勞';

export interface PlayerStats {
  ap: number;   // 行動力 (根據疲勞階段: 6, 4, 4, 3, 3)
  mp: number;   // 心情 (根據疲勞階段: 100, 90, 70, 50, 20)
  fp: number;   // 疲勞值 0-100%
  money: number; // 金錢
}

export interface Location {
  id: string;
  name: string;
  emoji: string;
  slotSpace: number;   // 插槽空間
  apCost: number;      // 行動力消耗（負數表示恢復）
  fpPercent: number;   // 疲勞值增加 %
  description?: string;
  closedOn?: DayOfWeek[]; // 休息日
  locked?: boolean;       // 是否需要解鎖
  unlockEventId?: string; // 解鎖此地點的事件 ID
}

export type MissionType = '主線劇情' | '重複性事件' | '隨機事件';

export interface Mission {
  id: string;
  name: string;
  type: MissionType;
  locationId: string;
  description?: string;
}

export type GamePhase = 'lobby' | 'commute-to-work' | 'at-work' | 'working' | 'commute-to-home' | 'event';

export interface ScheduleSlot {
  locationId: string;
  completed: boolean;
  triggeredEventId?: string; // 在此地點觸發的事件
}

export interface PendingEvent {
  eventId: string;
  locationId: string;
}

export interface GameState {
  phase: GamePhase;
  previousPhase?: GamePhase; // 事件結束後要回到的階段
  day: number;
  dayOfWeek: DayOfWeek;
  stats: PlayerStats;
  schedule: ScheduleSlot[];
  collectedCreatures: string[]; // 收集的小日獸 ID
  completedEvents: string[];    // 已完成的事件 ID
  unlockedLocations: string[];  // 已解鎖的地點 ID
  pendingEvents: PendingEvent[]; // 待處理的事件隊列
  currentEventId?: string;      // 當前顯示的事件 ID
  hasWorkedToday: boolean;      // 今天是否已完成工作
}
