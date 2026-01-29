import { css } from '../../styled-system/css';
import { vstack } from '../../styled-system/patterns';
import type { GameState } from '../types/game';
import { DAY_EMOJIS } from '../data/days';
import { StatsBar } from './StatsBar';

interface LobbyProps {
  state: GameState;
  onGoToWork: () => void;
  onGoHome: () => void;
  onStartWorking?: () => void;
}

const containerStyle = css({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  color: 'white',
});

const titleStyle = css({
  fontSize: '32px',
  fontWeight: 'bold',
  marginBottom: '8px',
});

const dayInfoStyle = css({
  fontSize: '18px',
  opacity: 0.8,
  marginBottom: '24px',
});

const mainButtonStyle = css({
  padding: '20px 48px',
  fontSize: '24px',
  fontWeight: 'bold',
  borderRadius: '16px',
  border: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
  color: 'white',
  boxShadow: '0 4px 20px rgba(233, 69, 96, 0.4)',
  _hover: {
    transform: 'scale(1.05)',
    boxShadow: '0 6px 30px rgba(233, 69, 96, 0.6)',
  },
  _active: {
    transform: 'scale(0.98)',
  },
});

const homeIconStyle = css({
  fontSize: '80px',
  marginBottom: '16px',
});

const sectionStyle = css({
  marginTop: '32px',
  padding: '20px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  width: '100%',
  maxWidth: '400px',
});

const sectionTitleStyle = css({
  fontSize: '16px',
  fontWeight: 'bold',
  marginBottom: '12px',
  opacity: 0.9,
});

const workButtonStyle = css({
  padding: '16px 32px',
  fontSize: '18px',
  fontWeight: 'bold',
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
  color: 'white',
  boxShadow: '0 4px 20px rgba(74, 222, 128, 0.3)',
  _hover: {
    transform: 'scale(1.05)',
    boxShadow: '0 6px 30px rgba(74, 222, 128, 0.5)',
  },
  _active: {
    transform: 'scale(0.98)',
  },
});

const buttonContainerStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginTop: '32px',
});

export function Lobby({ state, onGoToWork, onGoHome, onStartWorking }: LobbyProps) {
  const isAtWork = state.phase === 'at-work';
  const dayEmoji = DAY_EMOJIS[state.dayOfWeek];

  return (
    <div className={containerStyle}>
      <div className={vstack({ gap: '16px', alignItems: 'center' })}>
        <div className={homeIconStyle}>
          {isAtWork ? '🏢' : '🏠'}
        </div>

        <h1 className={titleStyle}>
          {isAtWork ? '辦公室' : '家'}
        </h1>

        <div className={dayInfoStyle}>
          第 {state.day} 天 ・ {dayEmoji} {state.dayOfWeek}
        </div>

        <StatsBar stats={state.stats} />

        <div className={buttonContainerStyle}>
          {isAtWork && !state.hasWorkedToday && onStartWorking && (
            <button
              className={workButtonStyle}
              onClick={onStartWorking}
            >
              💼 開始工作
            </button>
          )}
          {(!isAtWork || state.hasWorkedToday) && (
            <button
              className={mainButtonStyle}
              onClick={isAtWork ? onGoHome : onGoToWork}
            >
              {isAtWork ? '🚶 準備下班' : '🚶 出發上班'}
            </button>
          )}
        </div>

        <div className={sectionStyle}>
          <div className={sectionTitleStyle}>📦 小日獸收藏</div>
          <div>
            {state.collectedCreatures.length === 0
              ? '還沒有收集到小日獸...'
              : state.collectedCreatures.join(', ')}
          </div>
        </div>
      </div>
    </div>
  );
}
