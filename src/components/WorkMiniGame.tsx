import { useState, useEffect, useCallback } from 'react';
import { css } from '../../styled-system/css';
import { hstack } from '../../styled-system/patterns';

interface WorkMiniGameProps {
  onComplete: (score: number, perfectBonus: boolean) => void;
}

interface MathProblem {
  a: number;
  b: number;
  operator: '+' | '-' | '×';
  answer: number;
}

const TOTAL_PROBLEMS = 5;
const TIME_PER_PROBLEM = 10; // seconds

const overlayStyle = css({
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.9)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
  zIndex: 100,
});

const gameContainerStyle = css({
  backgroundColor: '#1a1a2e',
  borderRadius: '24px',
  padding: '32px',
  maxWidth: '400px',
  width: '100%',
  color: 'white',
  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
});

const titleStyle = css({
  fontSize: '20px',
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: '8px',
});

const subtitleStyle = css({
  fontSize: '14px',
  opacity: 0.7,
  textAlign: 'center',
  marginBottom: '24px',
});

const progressContainerStyle = css({
  display: 'flex',
  gap: '8px',
  justifyContent: 'center',
  marginBottom: '24px',
});

const progressDotStyle = css({
  width: '12px',
  height: '12px',
  borderRadius: '50%',
  backgroundColor: 'rgba(255, 255, 255, 0.2)',
  transition: 'all 0.3s ease',
});

const problemContainerStyle = css({
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderRadius: '16px',
  padding: '32px',
  textAlign: 'center',
  marginBottom: '24px',
});

const problemTextStyle = css({
  fontSize: '36px',
  fontWeight: 'bold',
  marginBottom: '8px',
  fontFamily: 'monospace',
});

const timerStyle = css({
  height: '4px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  borderRadius: '2px',
  overflow: 'hidden',
  marginTop: '16px',
});

const timerBarStyle = css({
  height: '100%',
  backgroundColor: '#4ade80',
  transition: 'width 0.1s linear, background-color 0.3s ease',
});

const inputContainerStyle = css({
  display: 'flex',
  gap: '12px',
  marginBottom: '16px',
});

const inputStyle = css({
  flex: 1,
  padding: '16px',
  fontSize: '24px',
  textAlign: 'center',
  borderRadius: '12px',
  border: '2px solid rgba(255, 255, 255, 0.2)',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  color: 'white',
  outline: 'none',
  fontFamily: 'monospace',
  _focus: {
    borderColor: '#4ade80',
  },
});

const submitButtonStyle = css({
  padding: '16px 24px',
  borderRadius: '12px',
  border: 'none',
  backgroundColor: '#4ade80',
  color: 'white',
  fontSize: '18px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  _hover: {
    backgroundColor: '#22c55e',
    transform: 'scale(1.05)',
  },
  _disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    transform: 'none',
  },
});

const feedbackStyle = css({
  fontSize: '24px',
  textAlign: 'center',
  padding: '16px',
  borderRadius: '12px',
  marginBottom: '16px',
});

const resultContainerStyle = css({
  textAlign: 'center',
});

const resultScoreStyle = css({
  fontSize: '48px',
  fontWeight: 'bold',
  marginBottom: '8px',
});

const resultDetailStyle = css({
  fontSize: '14px',
  opacity: 0.7,
  marginBottom: '24px',
});

const completeButtonStyle = css({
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

function generateProblem(): MathProblem {
  const operators: ('+' | '-' | '×')[] = ['+', '-', '×'];
  const operator = operators[Math.floor(Math.random() * operators.length)];

  let a: number, b: number, answer: number;

  switch (operator) {
    case '+':
      a = Math.floor(Math.random() * 50) + 10;
      b = Math.floor(Math.random() * 50) + 10;
      answer = a + b;
      break;
    case '-':
      a = Math.floor(Math.random() * 50) + 30;
      b = Math.floor(Math.random() * 30) + 1;
      answer = a - b;
      break;
    case '×':
      a = Math.floor(Math.random() * 12) + 2;
      b = Math.floor(Math.random() * 12) + 2;
      answer = a * b;
      break;
  }

  return { a, b, operator, answer };
}

export function WorkMiniGame({ onComplete }: WorkMiniGameProps) {
  const [currentProblem, setCurrentProblem] = useState(0);
  const [problem, setProblem] = useState<MathProblem>(generateProblem);
  const [userAnswer, setUserAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIME_PER_PROBLEM);
  const [results, setResults] = useState<('correct' | 'wrong' | 'timeout' | null)[]>(
    Array(TOTAL_PROBLEMS).fill(null)
  );
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong' | 'timeout'; show: boolean }>({
    type: 'correct',
    show: false,
  });
  const [isComplete, setIsComplete] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (isComplete || feedback.show) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          // Time's up
          handleTimeout();
          return TIME_PER_PROBLEM;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [currentProblem, isComplete, feedback.show]);

  const handleTimeout = useCallback(() => {
    setResults(prev => {
      const newResults = [...prev];
      newResults[currentProblem] = 'timeout';
      return newResults;
    });
    setFeedback({ type: 'timeout', show: true });

    setTimeout(() => {
      moveToNext();
    }, 1000);
  }, [currentProblem]);

  const moveToNext = useCallback(() => {
    setFeedback({ type: 'correct', show: false });
    if (currentProblem < TOTAL_PROBLEMS - 1) {
      setCurrentProblem(prev => prev + 1);
      setProblem(generateProblem());
      setUserAnswer('');
      setTimeLeft(TIME_PER_PROBLEM);
    } else {
      setIsComplete(true);
    }
  }, [currentProblem]);

  const handleSubmit = useCallback(() => {
    const isCorrect = parseInt(userAnswer) === problem.answer;

    setResults(prev => {
      const newResults = [...prev];
      newResults[currentProblem] = isCorrect ? 'correct' : 'wrong';
      return newResults;
    });

    setFeedback({ type: isCorrect ? 'correct' : 'wrong', show: true });

    setTimeout(() => {
      moveToNext();
    }, 1000);
  }, [userAnswer, problem.answer, currentProblem, moveToNext]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && userAnswer.trim() !== '') {
      handleSubmit();
    }
  }, [handleSubmit, userAnswer]);

  // Calculate final score
  const correctCount = results.filter(r => r === 'correct').length;
  const isPerfect = correctCount === TOTAL_PROBLEMS;
  const score = correctCount * 20; // 20 points per correct answer

  const handleComplete = () => {
    onComplete(score, isPerfect);
  };

  // Show results screen
  if (isComplete) {
    return (
      <div className={overlayStyle}>
        <div className={gameContainerStyle}>
          <div className={resultContainerStyle}>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>
              {isPerfect ? '🎉' : correctCount >= 3 ? '👍' : '😅'}
            </div>
            <div className={titleStyle}>工作完成！</div>
            <div className={resultScoreStyle} style={{ color: isPerfect ? '#4ade80' : '#fff' }}>
              {correctCount} / {TOTAL_PROBLEMS}
            </div>
            <div className={resultDetailStyle}>
              {isPerfect && '完美！效率加成 +10% 🌟'}
              {!isPerfect && correctCount >= 3 && '做得不錯！'}
              {correctCount < 3 && '下次加油...'}
            </div>
            <div className={hstack({ gap: '8px', justifyContent: 'center', marginBottom: '24px' })}>
              {results.map((result, i) => (
                <div
                  key={i}
                  className={progressDotStyle}
                  style={{
                    backgroundColor:
                      result === 'correct' ? '#4ade80' :
                      result === 'wrong' ? '#ff6b6b' :
                      result === 'timeout' ? '#fbbf24' : 'rgba(255,255,255,0.2)',
                  }}
                />
              ))}
            </div>
            <button className={completeButtonStyle} onClick={handleComplete}>
              結束工作
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show feedback
  if (feedback.show) {
    return (
      <div className={overlayStyle}>
        <div className={gameContainerStyle}>
          <div className={titleStyle}>💼 辦公室工作</div>
          <div className={subtitleStyle}>處理文件中...</div>

          <div className={progressContainerStyle}>
            {results.map((result, i) => (
              <div
                key={i}
                className={progressDotStyle}
                style={{
                  backgroundColor:
                    result === 'correct' ? '#4ade80' :
                    result === 'wrong' ? '#ff6b6b' :
                    result === 'timeout' ? '#fbbf24' :
                    i === currentProblem ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>

          <div
            className={feedbackStyle}
            style={{
              backgroundColor:
                feedback.type === 'correct' ? 'rgba(74, 222, 128, 0.2)' :
                feedback.type === 'wrong' ? 'rgba(255, 107, 107, 0.2)' :
                'rgba(251, 191, 36, 0.2)',
              color:
                feedback.type === 'correct' ? '#4ade80' :
                feedback.type === 'wrong' ? '#ff6b6b' :
                '#fbbf24',
            }}
          >
            {feedback.type === 'correct' && '✓ 正確！'}
            {feedback.type === 'wrong' && `✗ 答案是 ${problem.answer}`}
            {feedback.type === 'timeout' && `⏱ 時間到！答案是 ${problem.answer}`}
          </div>
        </div>
      </div>
    );
  }

  // Show problem
  const timerPercent = (timeLeft / TIME_PER_PROBLEM) * 100;
  const timerColor = timerPercent > 30 ? '#4ade80' : timerPercent > 10 ? '#fbbf24' : '#ff6b6b';

  return (
    <div className={overlayStyle}>
      <div className={gameContainerStyle}>
        <div className={titleStyle}>💼 辦公室工作</div>
        <div className={subtitleStyle}>處理文件中...</div>

        <div className={progressContainerStyle}>
          {results.map((result, i) => (
            <div
              key={i}
              className={progressDotStyle}
              style={{
                backgroundColor:
                  result === 'correct' ? '#4ade80' :
                  result === 'wrong' ? '#ff6b6b' :
                  result === 'timeout' ? '#fbbf24' :
                  i === currentProblem ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>

        <div className={problemContainerStyle}>
          <div className={problemTextStyle}>
            {problem.a} {problem.operator} {problem.b} = ?
          </div>
          <div className={timerStyle}>
            <div
              className={timerBarStyle}
              style={{
                width: `${timerPercent}%`,
                backgroundColor: timerColor,
              }}
            />
          </div>
        </div>

        <div className={inputContainerStyle}>
          <input
            type="number"
            className={inputStyle}
            value={userAnswer}
            onChange={e => setUserAnswer(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="?"
            autoFocus
          />
          <button
            className={submitButtonStyle}
            onClick={handleSubmit}
            disabled={userAnswer.trim() === ''}
          >
            送出
          </button>
        </div>
      </div>
    </div>
  );
}
