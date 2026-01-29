import { css } from '../../styled-system/css';
import { hstack } from '../../styled-system/patterns';
import type { PlayerStats } from '../types/game';
import { getFatigueStageName } from '../utils/fatigue';

interface StatsBarProps {
  stats: PlayerStats;
}

const statItemStyle = css({
  padding: '8px 12px',
  borderRadius: '8px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  fontSize: '14px',
});

export function StatsBar({ stats }: StatsBarProps) {
  const fatigueStageName = getFatigueStageName(stats.fp);

  return (
    <div className={hstack({ gap: '12px', flexWrap: 'wrap', justifyContent: 'center' })}>
      <div className={statItemStyle}>
        ⚡ AP: {stats.ap}
      </div>
      <div className={statItemStyle}>
        🧘 MP: {stats.mp}
      </div>
      <div className={statItemStyle}>
        😫 {fatigueStageName}
      </div>
      <div className={statItemStyle}>
        🤑 ${stats.money}
      </div>
    </div>
  );
}
