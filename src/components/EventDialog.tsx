import { useState } from 'react';
import { css } from '../../styled-system/css';
import { vstack } from '../../styled-system/patterns';
import type { GameEvent, EventChoice, DialogueLine } from '../data/events';
import { getLocationById } from '../data/locations';

interface EventDialogProps {
  event: GameEvent;
  onChoose: (choice: EventChoice) => void;
}

type DialoguePhase = 'intro' | 'choices' | 'result' | 'result-dialogues';

const overlayStyle = css({
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.85)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
  zIndex: 100,
});

const dialogStyle = css({
  backgroundColor: '#1a1a2e',
  borderRadius: '20px',
  padding: '28px',
  maxWidth: '520px',
  width: '100%',
  maxHeight: '85vh',
  overflowY: 'auto',
  color: 'white',
  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
});

const headerStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '20px',
  flexWrap: 'wrap',
});

const locationBadgeStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 12px',
  borderRadius: '20px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  fontSize: '13px',
});

const eventTypeBadgeStyle = css({
  padding: '6px 12px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: 'bold',
});

const mainStoryBadgeStyle = css({
  backgroundColor: 'rgba(233, 69, 96, 0.3)',
  color: '#ff6b6b',
  border: '1px solid rgba(233, 69, 96, 0.5)',
});

const repeatableBadgeStyle = css({
  backgroundColor: 'rgba(74, 222, 128, 0.3)',
  color: '#4ade80',
});

const titleStyle = css({
  fontSize: '22px',
  fontWeight: 'bold',
  marginBottom: '20px',
});

// 對話樣式
const dialogueContainerStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginBottom: '24px',
});

const dialogueLineStyle = css({
  padding: '14px 18px',
  borderRadius: '16px',
  fontSize: '14px',
  lineHeight: 1.7,
});

const narratorLineStyle = css({
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderLeft: '3px solid rgba(255, 255, 255, 0.3)',
  fontStyle: 'italic',
  color: 'rgba(255, 255, 255, 0.85)',
});

const playerLineStyle = css({
  backgroundColor: 'rgba(74, 222, 128, 0.1)',
  borderLeft: '3px solid #4ade80',
  marginLeft: '20px',
});

const npcLineStyle = css({
  backgroundColor: 'rgba(233, 69, 96, 0.1)',
  borderLeft: '3px solid #e94560',
});

const speakerNameStyle = css({
  fontSize: '12px',
  fontWeight: 'bold',
  marginBottom: '6px',
  opacity: 0.8,
});

const descriptionStyle = css({
  fontSize: '15px',
  lineHeight: 1.7,
  marginBottom: '24px',
  padding: '18px',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderRadius: '14px',
  borderLeft: '4px solid rgba(255, 255, 255, 0.2)',
});

const choicesContainerStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '14px',
});

const choicesTitleStyle = css({
  fontSize: '14px',
  fontWeight: 'bold',
  marginBottom: '8px',
  opacity: 0.7,
});

const choiceButtonStyle = css({
  padding: '16px 20px',
  borderRadius: '14px',
  border: '2px solid rgba(255, 255, 255, 0.1)',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  color: 'white',
  fontSize: '15px',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  _hover: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(233, 69, 96, 0.5)',
    transform: 'translateX(6px)',
  },
});

const choiceEffectStyle = css({
  display: 'flex',
  gap: '10px',
  marginTop: '8px',
  fontSize: '12px',
});

const resultOverlayStyle = css({
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.9)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
  zIndex: 101,
});

const resultDialogStyle = css({
  backgroundColor: '#1a1a2e',
  borderRadius: '20px',
  padding: '32px',
  maxWidth: '480px',
  width: '100%',
  color: 'white',
  textAlign: 'center',
});

const resultTextStyle = css({
  fontSize: '15px',
  lineHeight: 1.9,
  marginBottom: '28px',
  textAlign: 'left',
  whiteSpace: 'pre-line',
  padding: '20px',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderRadius: '14px',
});

const continueButtonStyle = css({
  padding: '16px 40px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)',
  color: 'white',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  _hover: {
    transform: 'scale(1.05)',
  },
});

const effectSummaryStyle = css({
  display: 'flex',
  justifyContent: 'center',
  gap: '16px',
  marginBottom: '24px',
  padding: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderRadius: '10px',
});

const clickHintStyle = css({
  fontSize: '12px',
  opacity: 0.5,
  textAlign: 'center',
  marginTop: '16px',
  animation: 'pulse 2s infinite',
});

function SingleDialogueLine({ line }: { line: DialogueLine }) {
  let lineClass = dialogueLineStyle;
  if (line.speaker === 'narrator') {
    lineClass = `${dialogueLineStyle} ${narratorLineStyle}`;
  } else if (line.speaker === 'player') {
    lineClass = `${dialogueLineStyle} ${playerLineStyle}`;
  } else if (line.speaker === 'npc') {
    lineClass = `${dialogueLineStyle} ${npcLineStyle}`;
  }

  return (
    <div className={lineClass}>
      {line.speaker === 'npc' && line.name && (
        <div className={speakerNameStyle}>{line.name}</div>
      )}
      {line.speaker === 'player' && (
        <div className={speakerNameStyle}>你</div>
      )}
      <div>{line.text}</div>
    </div>
  );
}

export function EventDialog({ event, onChoose }: EventDialogProps) {
  const [phase, setPhase] = useState<DialoguePhase>('intro');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<EventChoice | null>(null);
  const [resultDialogueIndex, setResultDialogueIndex] = useState(0);
  const location = getLocationById(event.locationId);

  const introDialogues = event.dialogues || [];
  const hasIntroDialogues = introDialogues.length > 0;

  // 點擊對話區域前進
  const handleDialogueClick = () => {
    if (phase === 'intro') {
      if (dialogueIndex < introDialogues.length - 1) {
        setDialogueIndex(prev => prev + 1);
      } else {
        setPhase('choices');
      }
    }
  };

  // 選擇選項
  const handleChoose = (choice: EventChoice) => {
    setSelectedChoice(choice);
    if (choice.resultDialogues && choice.resultDialogues.length > 0) {
      setResultDialogueIndex(0);
      setPhase('result-dialogues');
    } else {
      setPhase('result');
    }
  };

  // 點擊結果對話前進
  const handleResultDialogueClick = () => {
    if (!selectedChoice?.resultDialogues) return;
    if (resultDialogueIndex < selectedChoice.resultDialogues.length - 1) {
      setResultDialogueIndex(prev => prev + 1);
    } else {
      setPhase('result');
    }
  };

  // 完成事件
  const handleContinue = () => {
    if (selectedChoice) {
      onChoose(selectedChoice);
    }
  };

  // 階段：顯示結果對話（選項後的對話）
  if (phase === 'result-dialogues' && selectedChoice?.resultDialogues) {
    const currentLine = selectedChoice.resultDialogues[resultDialogueIndex];
    return (
      <div className={overlayStyle} onClick={handleResultDialogueClick} style={{ cursor: 'pointer' }}>
        <div className={dialogStyle} onClick={e => e.stopPropagation()}>
          <div className={headerStyle}>
            {location && (
              <div className={locationBadgeStyle}>
                <span>{location.emoji}</span>
                <span>{location.name}</span>
              </div>
            )}
          </div>
          <div className={titleStyle}>{event.name}</div>
          <div className={dialogueContainerStyle} onClick={handleResultDialogueClick} style={{ cursor: 'pointer' }}>
            <SingleDialogueLine line={currentLine} />
          </div>
          <div className={clickHintStyle}>
            點擊繼續 ({resultDialogueIndex + 1}/{selectedChoice.resultDialogues.length})
          </div>
        </div>
      </div>
    );
  }

  // 階段：顯示最終結果
  if (phase === 'result' && selectedChoice) {
    return (
      <div className={resultOverlayStyle}>
        <div className={resultDialogStyle}>
          <div className={vstack({ gap: '16px' })}>
            <div style={{ fontSize: '56px' }}>
              {event.type === '主線劇情' ? '📖' : '✨'}
            </div>

            <div className={resultTextStyle}>
              {selectedChoice.result}
            </div>

            {selectedChoice.effect && (
              <div className={effectSummaryStyle}>
                {selectedChoice.effect.mp && (
                  <span style={{
                    color: selectedChoice.effect.mp > 0 ? '#4ade80' : '#ff6b6b',
                    fontSize: '14px',
                  }}>
                    🧘 {selectedChoice.effect.mp > 0 ? '+' : ''}{selectedChoice.effect.mp}
                  </span>
                )}
                {selectedChoice.effect.fp && (
                  <span style={{
                    color: selectedChoice.effect.fp < 0 ? '#4ade80' : '#ff6b6b',
                    fontSize: '14px',
                  }}>
                    😫 {selectedChoice.effect.fp > 0 ? '+' : ''}{selectedChoice.effect.fp}%
                  </span>
                )}
                {selectedChoice.effect.money && (
                  <span style={{
                    color: selectedChoice.effect.money > 0 ? '#4ade80' : '#ff6b6b',
                    fontSize: '14px',
                  }}>
                    🤑 {selectedChoice.effect.money > 0 ? '+' : ''}{selectedChoice.effect.money}
                  </span>
                )}
              </div>
            )}

            <button className={continueButtonStyle} onClick={handleContinue}>
              繼續
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 階段：顯示選項
  if (phase === 'choices') {
    return (
      <div className={overlayStyle}>
        <div className={dialogStyle}>
          <div className={headerStyle}>
            {location && (
              <div className={locationBadgeStyle}>
                <span>{location.emoji}</span>
                <span>{location.name}</span>
              </div>
            )}
            <div className={`${eventTypeBadgeStyle} ${event.type === '主線劇情' ? mainStoryBadgeStyle : repeatableBadgeStyle}`}>
              {event.type}
            </div>
          </div>

          <div className={titleStyle}>{event.name}</div>

          {/* 顯示最後一句對話作為背景 */}
          {hasIntroDialogues && (
            <div className={dialogueContainerStyle} style={{ opacity: 0.6 }}>
              <SingleDialogueLine line={introDialogues[introDialogues.length - 1]} />
            </div>
          )}

          {/* 沒有對話時顯示描述 */}
          {!hasIntroDialogues && (
            <div className={descriptionStyle}>
              {event.description}
            </div>
          )}

          <div className={choicesContainerStyle}>
            <div className={choicesTitleStyle}>你的選擇：</div>
            {event.choices.map((choice, index) => (
              <button
                key={index}
                className={choiceButtonStyle}
                onClick={() => handleChoose(choice)}
              >
                <div>{choice.text}</div>
                {choice.effect && (
                  <div className={choiceEffectStyle}>
                    {choice.effect.mp && (
                      <span style={{ color: choice.effect.mp > 0 ? '#4ade80' : '#ff6b6b' }}>
                        🧘 {choice.effect.mp > 0 ? '+' : ''}{choice.effect.mp}
                      </span>
                    )}
                    {choice.effect.fp && (
                      <span style={{ color: choice.effect.fp < 0 ? '#4ade80' : '#ff6b6b' }}>
                        😫 {choice.effect.fp > 0 ? '+' : ''}{choice.effect.fp}%
                      </span>
                    )}
                    {choice.effect.money && (
                      <span style={{ color: choice.effect.money > 0 ? '#4ade80' : '#ff6b6b' }}>
                        🤑 {choice.effect.money > 0 ? '+' : ''}{choice.effect.money}
                      </span>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 階段：顯示開場對話（一句一句）
  // 如果沒有對話，直接跳到選項
  if (!hasIntroDialogues) {
    return (
      <div className={overlayStyle}>
        <div className={dialogStyle}>
          <div className={headerStyle}>
            {location && (
              <div className={locationBadgeStyle}>
                <span>{location.emoji}</span>
                <span>{location.name}</span>
              </div>
            )}
            <div className={`${eventTypeBadgeStyle} ${event.type === '主線劇情' ? mainStoryBadgeStyle : repeatableBadgeStyle}`}>
              {event.type}
            </div>
          </div>

          <div className={titleStyle}>{event.name}</div>

          <div className={descriptionStyle}>
            {event.description}
          </div>

          <div className={choicesContainerStyle}>
            <div className={choicesTitleStyle}>你的選擇：</div>
            {event.choices.map((choice, index) => (
              <button
                key={index}
                className={choiceButtonStyle}
                onClick={() => handleChoose(choice)}
              >
                <div>{choice.text}</div>
                {choice.effect && (
                  <div className={choiceEffectStyle}>
                    {choice.effect.mp && (
                      <span style={{ color: choice.effect.mp > 0 ? '#4ade80' : '#ff6b6b' }}>
                        🧘 {choice.effect.mp > 0 ? '+' : ''}{choice.effect.mp}
                      </span>
                    )}
                    {choice.effect.fp && (
                      <span style={{ color: choice.effect.fp < 0 ? '#4ade80' : '#ff6b6b' }}>
                        😫 {choice.effect.fp > 0 ? '+' : ''}{choice.effect.fp}%
                      </span>
                    )}
                    {choice.effect.money && (
                      <span style={{ color: choice.effect.money > 0 ? '#4ade80' : '#ff6b6b' }}>
                        🤑 {choice.effect.money > 0 ? '+' : ''}{choice.effect.money}
                      </span>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 顯示當前對話
  const currentLine = introDialogues[dialogueIndex];
  return (
    <div className={overlayStyle} onClick={handleDialogueClick} style={{ cursor: 'pointer' }}>
      <div className={dialogStyle} onClick={e => e.stopPropagation()}>
        <div className={headerStyle}>
          {location && (
            <div className={locationBadgeStyle}>
              <span>{location.emoji}</span>
              <span>{location.name}</span>
            </div>
          )}
          <div className={`${eventTypeBadgeStyle} ${event.type === '主線劇情' ? mainStoryBadgeStyle : repeatableBadgeStyle}`}>
            {event.type}
          </div>
        </div>

        <div className={titleStyle}>{event.name}</div>

        <div className={dialogueContainerStyle} onClick={handleDialogueClick} style={{ cursor: 'pointer' }}>
          <SingleDialogueLine line={currentLine} />
        </div>

        <div className={clickHintStyle}>
          點擊繼續 ({dialogueIndex + 1}/{introDialogues.length})
        </div>
      </div>
    </div>
  );
}
