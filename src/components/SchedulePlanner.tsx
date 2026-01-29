import { useState } from 'react';
import { css } from '../../styled-system/css';
import { grid } from '../../styled-system/patterns';
import type { GameState } from '../types/game';
import { LOCATIONS, getLocationById } from '../data/locations';
import { StatsBar } from './StatsBar';
import { getAvailableSlots } from '../utils/slots';
import { getMainStoryForLocation } from '../data/events';

interface SchedulePlannerProps {
  state: GameState;
  onAddLocation: (locationId: string) => void;
  onRemoveLocation: (index: number) => void;
  onReorderSchedule: (fromIndex: number, toIndex: number) => void;
  onConfirm: () => void;
}

const containerStyle = css({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  padding: '20px',
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  color: 'white',
});

const headerStyle = css({
  textAlign: 'center',
  marginBottom: '24px',
});

const titleStyle = css({
  fontSize: '24px',
  fontWeight: 'bold',
  marginBottom: '8px',
});

const subtitleStyle = css({
  fontSize: '14px',
  opacity: 0.7,
});

const sectionStyle = css({
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderRadius: '16px',
  padding: '20px',
  marginBottom: '20px',
});

const sectionTitleStyle = css({
  fontSize: '16px',
  fontWeight: 'bold',
  marginBottom: '16px',
});

const locationCardStyle = css({
  padding: '14px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  cursor: 'grab',
  transition: 'all 0.2s ease',
  border: '2px solid transparent',
  textAlign: 'center',
  position: 'relative',
  _hover: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(233, 69, 96, 0.5)',
  },
});

const locationCardWithStoryStyle = css({
  border: '2px solid rgba(233, 69, 96, 0.5)',
  boxShadow: '0 0 12px rgba(233, 69, 96, 0.3)',
});

const locationCardDisabledStyle = css({
  padding: '14px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  opacity: 0.5,
  cursor: 'not-allowed',
  textAlign: 'center',
  position: 'relative',
});

const locationCardLockedStyle = css({
  padding: '14px',
  borderRadius: '12px',
  backgroundColor: 'rgba(100, 100, 100, 0.2)',
  opacity: 0.6,
  cursor: 'not-allowed',
  textAlign: 'center',
  position: 'relative',
  border: '2px dashed rgba(255, 255, 255, 0.2)',
});

const storyBadgeStyle = css({
  position: 'absolute',
  top: '-8px',
  right: '-8px',
  backgroundColor: '#e94560',
  color: 'white',
  fontSize: '10px',
  padding: '3px 8px',
  borderRadius: '10px',
  fontWeight: 'bold',
  boxShadow: '0 2px 6px rgba(233, 69, 96, 0.4)',
});

const locationCardDraggingStyle = css({
  opacity: 0.5,
});

const locationEmojiStyle = css({
  fontSize: '28px',
  marginBottom: '4px',
});

const locationNameStyle = css({
  fontSize: '14px',
  fontWeight: 'bold',
});

const locationInfoStyle = css({
  fontSize: '12px',
  opacity: 0.7,
  marginTop: '4px',
});

const confirmButtonStyle = css({
  width: '100%',
  padding: '18px',
  fontSize: '18px',
  fontWeight: 'bold',
  borderRadius: '14px',
  border: 'none',
  cursor: 'pointer',
  background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
  color: 'white',
  transition: 'all 0.2s ease',
  marginTop: '12px',
  boxShadow: '0 4px 15px rgba(74, 222, 128, 0.3)',
  _hover: {
    transform: 'scale(1.02)',
    boxShadow: '0 6px 20px rgba(74, 222, 128, 0.4)',
  },
  _disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    transform: 'none',
  },
});

// AP 圓點樣式
const apDotsContainerStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  marginTop: '16px',
  marginBottom: '8px',
});

const apDotStyle = css({
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  transition: 'all 0.2s ease',
});

const apDotFilledStyle = css({
  backgroundColor: '#fbbf24',
  boxShadow: '0 0 8px rgba(251, 191, 36, 0.5)',
});

const apDotEmptyStyle = css({
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  border: '2px solid rgba(255, 255, 255, 0.2)',
});

const apDotUsedStyle = css({
  backgroundColor: 'rgba(251, 191, 36, 0.3)',
  border: '2px solid rgba(251, 191, 36, 0.5)',
});

// 行程軌道樣式
const scheduleTrackStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '16px',
  overflowX: 'auto',
  minHeight: '120px',
});

const scheduleTrackDropActiveStyle = css({
  backgroundColor: 'rgba(74, 222, 128, 0.1)',
  borderRadius: '12px',
});

const endpointStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  width: '80px',
  height: '80px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.15)',
  flexShrink: 0,
});

const endpointEmojiStyle = css({
  fontSize: '32px',
});

const endpointLabelStyle = css({
  fontSize: '12px',
  marginTop: '4px',
  opacity: 0.8,
});

const arrowStyle = css({
  fontSize: '20px',
  opacity: 0.5,
  flexShrink: 0,
});

const slotContainerStyle = css({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  minWidth: '100px',
  minHeight: '80px',
});

const emptySlotStyle = css({
  width: '70px',
  height: '80px',
  border: '2px dashed rgba(255, 255, 255, 0.3)',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  transition: 'all 0.2s ease',
});

const emptySlotActiveStyle = css({
  width: '70px',
  height: '80px',
  border: '2px dashed rgba(74, 222, 128, 0.8)',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  backgroundColor: 'rgba(74, 222, 128, 0.2)',
});

const filledSlotStyle = css({
  minWidth: '70px',
  height: '80px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  borderRadius: '12px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  cursor: 'grab',
  transition: 'all 0.2s ease',
  position: 'relative',
  padding: '8px',
  _hover: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
});

const doubleSlotStyle = css({
  minWidth: '148px',
});

const slotEmojiStyle = css({
  fontSize: '24px',
});

const slotNameStyle = css({
  fontSize: '10px',
  marginTop: '2px',
  textAlign: 'center',
  maxWidth: '60px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const removeSlotButtonStyle = css({
  position: 'absolute',
  top: '-8px',
  right: '-8px',
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  backgroundColor: '#ff6b6b',
  border: 'none',
  color: 'white',
  fontSize: '12px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  _hover: {
    backgroundColor: '#ff4757',
  },
});

const draggingStyle = css({
  opacity: 0.5,
  cursor: 'grabbing',
});

const slotInfoStyle = css({
  fontSize: '12px',
  opacity: 0.7,
  marginTop: '4px',
  textAlign: 'center',
});

// 拖曳類型
type DragType = 'schedule' | 'location';

export function SchedulePlanner({
  state,
  onAddLocation,
  onRemoveLocation,
  onReorderSchedule,
  onConfirm,
}: SchedulePlannerProps) {
  const [dragType, setDragType] = useState<DragType | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedLocationId, setDraggedLocationId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [hoverEmptySlotIndex, setHoverEmptySlotIndex] = useState<number | null>(null);

  const isGoingToWork = state.phase === 'commute-to-work';
  const totalSlots = getAvailableSlots(state.day);
  const MAX_AP = 6;

  // 計算已使用的 AP 和插槽
  const usedAp = state.schedule.reduce((sum, slot) => {
    const loc = getLocationById(slot.locationId);
    return sum + (loc?.apCost || 0);
  }, 0);

  const usedSlots = state.schedule.reduce((sum, slot) => {
    const loc = getLocationById(slot.locationId);
    return sum + (loc?.slotSpace || 1);
  }, 0);

  const remainingAp = state.stats.ap - usedAp;
  const remainingSlots = totalSlots - usedSlots;

  // 取得拖曳中地點的 slotSpace
  const getDraggedSlotSpace = (): number => {
    if (draggedLocationId) {
      const loc = getLocationById(draggedLocationId);
      return loc?.slotSpace || 1;
    }
    return 1;
  };

  // 檢查地點是否已解鎖
  const isLocationUnlocked = (location: typeof LOCATIONS[0]) => {
    if (!location.locked) return true;
    return state.unlockedLocations.includes(location.id);
  };

  // 檢查地點是否可用
  const isLocationAvailable = (locationId: string) => {
    const location = getLocationById(locationId);
    if (!location) return false;
    if (!isLocationUnlocked(location)) return false;
    if (location.closedOn?.includes(state.dayOfWeek)) return false;
    // 負數 apCost 表示恢復 AP，永遠可用（只要有插槽）
    if (location.apCost > 0 && location.apCost > remainingAp) return false;
    if (location.slotSpace > remainingSlots) return false;
    return true;
  };

  // 從行程拖曳開始
  const handleScheduleDragStart = (index: number) => {
    setDragType('schedule');
    setDraggedIndex(index);
  };

  // 從地點卡片拖曳開始
  const handleLocationDragStart = (locationId: string) => {
    if (!isLocationAvailable(locationId)) return;
    setDragType('location');
    setDraggedLocationId(locationId);
  };

  // 拖曳結束
  const handleDragEnd = () => {
    if (dragType === 'schedule' && draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      onReorderSchedule(draggedIndex, dragOverIndex);
    }
    if (dragType === 'location' && draggedLocationId && hoverEmptySlotIndex !== null) {
      onAddLocation(draggedLocationId);
    }

    setDragType(null);
    setDraggedIndex(null);
    setDraggedLocationId(null);
    setDragOverIndex(null);
    setHoverEmptySlotIndex(null);
  };

  // 拖曳經過已填充的插槽（用於重新排序）
  const handleFilledSlotDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragType === 'schedule') {
      setDragOverIndex(index);
    }
  };

  // 拖曳經過空插槽
  const handleEmptySlotDragOver = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    if (dragType === 'location') {
      setHoverEmptySlotIndex(slotIndex);
    }
  };

  const handleEmptySlotDragLeave = () => {
    setHoverEmptySlotIndex(null);
  };

  // 檢查某個空插槽是否應該高亮
  const isEmptySlotHighlighted = (slotIndex: number): boolean => {
    if (dragType !== 'location' || hoverEmptySlotIndex === null) return false;

    const draggedSpace = getDraggedSlotSpace();

    // 如果是單格，只高亮當前 hover 的插槽
    if (draggedSpace === 1) {
      return slotIndex === hoverEmptySlotIndex;
    }

    // 如果是雙格，高亮 hover 插槽和下一個插槽
    // 確保不會超出範圍
    if (draggedSpace === 2) {
      const maxStartIndex = remainingSlots - 2;
      const effectiveHoverIndex = Math.min(hoverEmptySlotIndex, maxStartIndex);
      return slotIndex === effectiveHoverIndex || slotIndex === effectiveHoverIndex + 1;
    }

    return false;
  };

  // 渲染 AP 圓點
  const renderApDots = () => {
    const dots = [];
    for (let i = 0; i < MAX_AP; i++) {
      let dotClass = apDotStyle;
      if (i < remainingAp) {
        dotClass = `${apDotStyle} ${apDotFilledStyle}`;
      } else if (i < state.stats.ap) {
        dotClass = `${apDotStyle} ${apDotUsedStyle}`;
      } else {
        dotClass = `${apDotStyle} ${apDotEmptyStyle}`;
      }
      dots.push(<div key={i} className={dotClass} />);
    }
    return dots;
  };

  // 渲染空插槽
  const renderEmptySlots = () => {
    const emptyCount = remainingSlots;
    const slots = [];

    for (let i = 0; i < emptyCount; i++) {
      const isHighlighted = isEmptySlotHighlighted(i);
      slots.push(
        <div
          key={`empty-${i}`}
          className={isHighlighted ? emptySlotActiveStyle : emptySlotStyle}
          onDragOver={(e) => handleEmptySlotDragOver(e, i)}
          onDragLeave={handleEmptySlotDragLeave}
          onDrop={handleDragEnd}
        >
          <span style={{ opacity: 0.3, fontSize: '24px' }}>+</span>
        </div>
      );
    }

    return slots;
  };

  return (
    <div className={containerStyle}>
      <div className={headerStyle}>
        <h1 className={titleStyle}>
          {isGoingToWork ? '🏠 → 🏢 上班路線' : '🏢 → 🏠 下班路線'}
        </h1>
        <p className={subtitleStyle}>
          拖曳地點到行程中，或點擊加入
        </p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <StatsBar stats={state.stats} />
      </div>

      {/* 資源區塊 */}
      <div className={sectionStyle} style={{ marginBottom: '20px' }}>
        {/* AP 圓點顯示 */}
        <div className={apDotsContainerStyle} style={{ marginTop: 0 }}>
          <span style={{ marginRight: '10px', fontSize: '14px', fontWeight: 'bold' }}>⚡ 行動力</span>
          {renderApDots()}
          <span style={{ marginLeft: '10px', fontSize: '13px', opacity: 0.7 }}>
            {remainingAp}/{state.stats.ap}
          </span>
        </div>

        {/* 插槽資訊 */}
        <div className={slotInfoStyle} style={{ marginTop: '12px' }}>
          📦 插槽：{usedSlots} / {totalSlots}
          {state.day < 10 && (
            <span style={{ color: '#fbbf24' }}> (第10天解鎖第4格)</span>
          )}
          {state.day >= 10 && state.day < 20 && (
            <span style={{ color: '#fbbf24' }}> (第20天解鎖第5格)</span>
          )}
        </div>
      </div>

      {/* 行程軌道 */}
      <div className={sectionStyle}>
        <div className={sectionTitleStyle}>🛤️ 行程路線</div>
        <div
          className={`${scheduleTrackStyle} ${hoverEmptySlotIndex !== null ? scheduleTrackDropActiveStyle : ''}`}
        >
          {/* 起點 */}
          <div className={endpointStyle}>
            <span className={endpointEmojiStyle}>{isGoingToWork ? '🏠' : '🏢'}</span>
            <span className={endpointLabelStyle}>{isGoingToWork ? '家' : '公司'}</span>
          </div>

          <span className={arrowStyle}>→</span>

          {/* 插槽區域 */}
          <div className={slotContainerStyle}>
            {state.schedule.map((slot, index) => {
              const location = getLocationById(slot.locationId);
              if (!location) return null;

              const isDouble = location.slotSpace === 2;
              const isDragging = draggedIndex === index;

              return (
                <div
                  key={index}
                  className={`${filledSlotStyle} ${isDouble ? doubleSlotStyle : ''} ${isDragging ? draggingStyle : ''}`}
                  draggable
                  onDragStart={() => handleScheduleDragStart(index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleFilledSlotDragOver(e, index)}
                >
                  <button
                    className={removeSlotButtonStyle}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveLocation(index);
                    }}
                  >
                    ✕
                  </button>
                  <span className={slotEmojiStyle}>{location.emoji}</span>
                  <span className={slotNameStyle}>{location.name}</span>
                  {isDouble && (
                    <span style={{ fontSize: '8px', opacity: 0.6 }}>2格</span>
                  )}
                </div>
              );
            })}

            {/* 空插槽 */}
            {renderEmptySlots()}
          </div>

          <span className={arrowStyle}>→</span>

          {/* 終點 */}
          <div className={endpointStyle}>
            <span className={endpointEmojiStyle}>{isGoingToWork ? '🏢' : '🏠'}</span>
            <span className={endpointLabelStyle}>{isGoingToWork ? '公司' : '家'}</span>
          </div>
        </div>
      </div>

      {/* 可選地點 */}
      <div className={sectionStyle}>
        <div className={sectionTitleStyle}>📍 可選地點（拖曳或點擊加入）</div>
        <div className={grid({ columns: 3, gap: '14px' })}>
          {LOCATIONS.map(location => {
            const isUnlocked = isLocationUnlocked(location);
            const available = isLocationAvailable(location.id);
            const isClosed = location.closedOn?.includes(state.dayOfWeek);
            const notEnoughSlots = location.slotSpace > remainingSlots;
            const notEnoughAp = location.apCost > 0 && location.apCost > remainingAp;
            const isDragging = draggedLocationId === location.id;
            const mainStoryEvent = getMainStoryForLocation(
              location.id,
              state.day,
              state.completedEvents
            );
            const hasMainStory = !!mainStoryEvent;
            const restoresAp = location.apCost < 0;

            // 鎖定的地點使用特殊樣式
            const cardStyle = !isUnlocked
              ? locationCardLockedStyle
              : available
                ? locationCardStyle
                : locationCardDisabledStyle;

            return (
              <div
                key={location.id}
                className={`${cardStyle} ${hasMainStory && available ? locationCardWithStoryStyle : ''} ${isDragging ? locationCardDraggingStyle : ''}`}
                draggable={available}
                onDragStart={() => handleLocationDragStart(location.id)}
                onDragEnd={handleDragEnd}
                onClick={() => available && onAddLocation(location.id)}
              >
                {hasMainStory && (
                  <div className={storyBadgeStyle}>📖 劇情</div>
                )}
                <div className={locationEmojiStyle}>
                  {!isUnlocked ? '🔒' : location.emoji}
                </div>
                <div className={locationNameStyle}>
                  {!isUnlocked ? '???' : location.name}
                </div>
                <div className={locationInfoStyle}>
                  {isUnlocked ? (
                    <>
                      {restoresAp ? (
                        <span style={{ color: '#4ade80' }}>⚡+{Math.abs(location.apCost)}</span>
                      ) : (
                        <>⚡{location.apCost}</>
                      )}
                      {' '}📦{location.slotSpace}
                      {location.fpPercent > 0 && ` 😫+${location.fpPercent}%`}
                      {location.fpPercent < 0 && (
                        <span style={{ color: '#4ade80' }}> 😌{location.fpPercent}%</span>
                      )}
                    </>
                  ) : (
                    <span style={{ opacity: 0.5 }}>尚未解鎖</span>
                  )}
                </div>
                {isUnlocked && isClosed && (
                  <div className={css({ fontSize: '10px', color: '#ff6b6b', marginTop: '6px' })}>
                    今日休息
                  </div>
                )}
                {isUnlocked && !isClosed && notEnoughSlots && (
                  <div className={css({ fontSize: '10px', color: '#fbbf24', marginTop: '6px' })}>
                    插槽不足
                  </div>
                )}
                {isUnlocked && !isClosed && !notEnoughSlots && notEnoughAp && (
                  <div className={css({ fontSize: '10px', color: '#fbbf24', marginTop: '6px' })}>
                    AP不足
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        className={confirmButtonStyle}
        onClick={onConfirm}
      >
        ✓ 確認行程，出發！
      </button>
    </div>
  );
}
