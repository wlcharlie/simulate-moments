import { useState, useCallback } from 'react';
import type { GameState, GamePhase, PendingEvent } from '../types/game';
import type { EventChoice } from '../data/events';
import { getDayOfWeek } from '../data/days';
import { getLocationById } from '../data/locations';
import { recoverFatigue, getStatsFromFatigue } from '../utils/fatigue';
import { getAvailableSlots } from '../utils/slots';
import { MAIN_STORY_EVENTS, REPEATABLE_EVENTS, getEventById } from '../data/events';

const INITIAL_STATS = {
  ap: 6,
  mp: 100,
  fp: 0,
  money: 1000,
};

const createInitialState = (): GameState => ({
  phase: 'lobby',
  day: 1,
  dayOfWeek: getDayOfWeek(1),
  stats: { ...INITIAL_STATS },
  schedule: [],
  collectedCreatures: [],
  completedEvents: [],
  unlockedLocations: [],
  pendingEvents: [],
  currentEventId: undefined,
  hasWorkedToday: false,
});

export function useGameState() {
  const [state, setState] = useState<GameState>(createInitialState);

  // 檢查主線事件是否可觸發
  const canTriggerMainEvent = useCallback((eventId: string, gameState: GameState): boolean => {
    const event = MAIN_STORY_EVENTS.find(e => e.id === eventId);
    if (!event) return false;

    // 已完成過就不再觸發
    if (gameState.completedEvents.includes(eventId)) return false;

    // 檢查天數要求
    if (event.requiresDay && gameState.day < event.requiresDay) return false;

    // 檢查前置事件
    if (event.requiresPrevEvent && !gameState.completedEvents.includes(event.requiresPrevEvent)) {
      return false;
    }

    return true;
  }, []);

  // 檢查重複事件是否觸發（機率）
  const shouldTriggerRepeatableEvent = useCallback((eventId: string, gameState: GameState): boolean => {
    const event = REPEATABLE_EVENTS.find(e => e.id === eventId);
    if (!event) return false;

    // 檢查排除的日子
    if (event.excludeDays?.includes(gameState.dayOfWeek)) return false;

    // 機率判定
    const chance = event.repeatChance || 0.3;
    return Math.random() < chance;
  }, []);

  // 為行程生成事件
  const generateEventsForSchedule = useCallback((gameState: GameState): PendingEvent[] => {
    const events: PendingEvent[] = [];
    const triggeredLocations = new Set<string>();

    gameState.schedule.forEach(slot => {
      const locationId = slot.locationId;

      // 每個地點最多觸發一個事件
      if (triggeredLocations.has(locationId)) return;

      // 先檢查主線事件
      const mainEvent = MAIN_STORY_EVENTS.find(
        e => e.locationId === locationId && canTriggerMainEvent(e.id, gameState)
      );

      if (mainEvent) {
        events.push({ eventId: mainEvent.id, locationId });
        triggeredLocations.add(locationId);
        return;
      }

      // 再檢查重複事件
      const repeatableEvents = REPEATABLE_EVENTS.filter(e => e.locationId === locationId);
      for (const event of repeatableEvents) {
        if (shouldTriggerRepeatableEvent(event.id, gameState)) {
          events.push({ eventId: event.id, locationId });
          triggeredLocations.add(locationId);
          break;
        }
      }
    });

    return events;
  }, [canTriggerMainEvent, shouldTriggerRepeatableEvent]);

  const startCommute = useCallback((toWork: boolean) => {
    setState(prev => ({
      ...prev,
      phase: toWork ? 'commute-to-work' : 'commute-to-home',
      schedule: [],
    }));
  }, []);

  const addToSchedule = useCallback((locationId: string) => {
    const location = getLocationById(locationId);
    if (!location) return false;

    setState(prev => {
      const totalApUsed = prev.schedule.reduce((sum, slot) => {
        const loc = getLocationById(slot.locationId);
        return sum + (loc?.apCost || 0);
      }, 0);

      if (totalApUsed + location.apCost > prev.stats.ap) {
        return prev;
      }

      const totalSlotsUsed = prev.schedule.reduce((sum, slot) => {
        const loc = getLocationById(slot.locationId);
        return sum + (loc?.slotSpace || 1);
      }, 0);

      const availableSlots = getAvailableSlots(prev.day);
      if (totalSlotsUsed + location.slotSpace > availableSlots) {
        return prev;
      }

      return {
        ...prev,
        schedule: [...prev.schedule, { locationId, completed: false }],
      };
    });
    return true;
  }, []);

  const removeFromSchedule = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      schedule: prev.schedule.filter((_, i) => i !== index),
    }));
  }, []);

  const reorderSchedule = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const newSchedule = [...prev.schedule];
      const [removed] = newSchedule.splice(fromIndex, 1);
      newSchedule.splice(toIndex, 0, removed);
      return {
        ...prev,
        schedule: newSchedule,
      };
    });
  }, []);

  const confirmSchedule = useCallback(() => {
    setState(prev => {
      // 計算這次行程消耗的 AP 和增加的 FP
      let apUsed = 0;
      let fpIncrease = 0;
      prev.schedule.forEach(slot => {
        const loc = getLocationById(slot.locationId);
        if (loc) {
          apUsed += loc.apCost;
          fpIncrease += loc.fpPercent;
        }
      });

      // 生成事件
      const pendingEvents = generateEventsForSchedule(prev);

      // 計算累積的疲勞值（確保在 0-100 範圍內）
      const accumulatedFp = Math.max(0, Math.min(100, prev.stats.fp + fpIncrease));

      // 更新數值（負數 apCost 會恢復 AP，但不超過當天最大值）
      const MAX_AP = 6;
      const newStats = {
        ...prev.stats,
        ap: Math.max(0, Math.min(MAX_AP, prev.stats.ap - apUsed)),
        fp: accumulatedFp,
      };

      // 如果有事件，進入事件階段
      if (pendingEvents.length > 0) {
        return {
          ...prev,
          phase: 'event' as GamePhase,
          previousPhase: prev.phase,
          stats: newStats,
          schedule: prev.schedule.map(s => ({ ...s, completed: true })),
          pendingEvents,
          currentEventId: pendingEvents[0].eventId,
        };
      }

      // 沒有事件，直接完成行程
      const isGoingHome = prev.phase === 'commute-to-home';
      const newDay = isGoingHome ? prev.day + 1 : prev.day;
      const newPhase: GamePhase = prev.phase === 'commute-to-work' ? 'at-work' : 'lobby';

      let finalStats = newStats;
      if (isGoingHome) {
        const recoveredFp = recoverFatigue(accumulatedFp);
        const { ap, mp } = getStatsFromFatigue(recoveredFp);
        finalStats = {
          ap,
          mp,
          fp: recoveredFp,
          money: newStats.money + 500,
        };
      }

      return {
        ...prev,
        phase: newPhase,
        day: newDay,
        dayOfWeek: getDayOfWeek(newDay),
        stats: finalStats,
        schedule: prev.schedule.map(s => ({ ...s, completed: true })),
        pendingEvents: [],
        currentEventId: undefined,
        hasWorkedToday: isGoingHome ? false : prev.hasWorkedToday,
      };
    });
  }, [generateEventsForSchedule]);

  // 處理事件選擇
  const handleEventChoice = useCallback((choice: EventChoice) => {
    setState(prev => {
      // 套用選擇效果
      const effect = choice.effect || {};
      const MAX_AP = 6;
      const newStats = {
        ...prev.stats,
        ap: Math.max(0, Math.min(MAX_AP, prev.stats.ap + (effect.ap || 0))),
        mp: Math.max(0, Math.min(100, prev.stats.mp + (effect.mp || 0))),
        fp: Math.max(0, Math.min(100, prev.stats.fp + (effect.fp || 0))),
        money: prev.stats.money + (effect.money || 0),
      };

      // 處理地點解鎖
      let newUnlockedLocations = prev.unlockedLocations;
      if (effect.unlockLocation && !prev.unlockedLocations.includes(effect.unlockLocation)) {
        newUnlockedLocations = [...prev.unlockedLocations, effect.unlockLocation];
      }

      // 標記事件完成
      const completedEvents = prev.currentEventId
        ? [...prev.completedEvents, prev.currentEventId]
        : prev.completedEvents;

      // 移除已處理的事件
      const remainingEvents = prev.pendingEvents.slice(1);

      // 如果還有事件，繼續顯示下一個
      if (remainingEvents.length > 0) {
        return {
          ...prev,
          stats: newStats,
          completedEvents,
          unlockedLocations: newUnlockedLocations,
          pendingEvents: remainingEvents,
          currentEventId: remainingEvents[0].eventId,
        };
      }

      // 所有事件處理完畢，完成行程
      const isGoingHome = prev.previousPhase === 'commute-to-home';
      const newDay = isGoingHome ? prev.day + 1 : prev.day;
      const newPhase: GamePhase = prev.previousPhase === 'commute-to-work' ? 'at-work' : 'lobby';

      let finalStats = newStats;
      if (isGoingHome) {
        const recoveredFp = recoverFatigue(newStats.fp);
        const { ap, mp } = getStatsFromFatigue(recoveredFp);
        finalStats = {
          ap,
          mp: Math.max(0, Math.min(100, mp + (effect.mp || 0))),
          fp: recoveredFp,
          money: newStats.money + 500,
        };
      }

      return {
        ...prev,
        phase: newPhase,
        previousPhase: undefined,
        day: newDay,
        dayOfWeek: getDayOfWeek(newDay),
        stats: finalStats,
        completedEvents,
        unlockedLocations: newUnlockedLocations,
        pendingEvents: [],
        currentEventId: undefined,
        hasWorkedToday: isGoingHome ? false : prev.hasWorkedToday,
      };
    });
  }, []);

  const goToWork = useCallback(() => {
    startCommute(true);
  }, [startCommute]);

  const goHome = useCallback(() => {
    startCommute(false);
  }, [startCommute]);

  // 開始工作小遊戲
  const startWorking = useCallback(() => {
    setState(prev => ({
      ...prev,
      phase: 'working',
    }));
  }, []);

  // 完成工作
  const completeWork = useCallback((score: number, perfectBonus: boolean) => {
    setState(prev => {
      // 基礎薪資 + 表現獎勵
      const basePay = 500;
      const performanceBonus = Math.floor(score * 2); // score 0-100, bonus 0-200
      const perfectPay = perfectBonus ? 100 : 0;
      const totalPay = basePay + performanceBonus + perfectPay;

      // 工作會增加疲勞
      const workFatigue = 15;
      const newFp = Math.min(100, prev.stats.fp + workFatigue);

      // 完美完成會提升心情
      const moodBonus = perfectBonus ? 10 : 0;
      const newMp = Math.min(100, prev.stats.mp + moodBonus);

      return {
        ...prev,
        phase: 'at-work',
        hasWorkedToday: true,
        stats: {
          ...prev.stats,
          fp: newFp,
          mp: newMp,
          money: prev.stats.money + totalPay,
        },
      };
    });
  }, []);

  // 取得當前事件
  const currentEvent = state.currentEventId ? getEventById(state.currentEventId) : undefined;

  return {
    state,
    currentEvent,
    goToWork,
    goHome,
    startWorking,
    completeWork,
    addToSchedule,
    removeFromSchedule,
    reorderSchedule,
    confirmSchedule,
    handleEventChoice,
  };
}
