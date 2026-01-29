import { useGameState } from './hooks/useGameState';
import { Lobby } from './components/Lobby';
import { SchedulePlanner } from './components/SchedulePlanner';
import { EventDialog } from './components/EventDialog';
import { WorkMiniGame } from './components/WorkMiniGame';

function App() {
  const {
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
  } = useGameState();

  // 事件階段
  if (state.phase === 'event' && currentEvent) {
    return (
      <EventDialog
        event={currentEvent}
        onChoose={handleEventChoice}
      />
    );
  }

  // 工作小遊戲
  if (state.phase === 'working') {
    return (
      <WorkMiniGame
        onComplete={completeWork}
      />
    );
  }

  // 大廳或工作中
  if (state.phase === 'lobby' || state.phase === 'at-work') {
    return (
      <Lobby
        state={state}
        onGoToWork={goToWork}
        onGoHome={goHome}
        onStartWorking={startWorking}
      />
    );
  }

  // 通勤階段（上班或下班）
  if (state.phase === 'commute-to-work' || state.phase === 'commute-to-home') {
    return (
      <SchedulePlanner
        state={state}
        onAddLocation={addToSchedule}
        onRemoveLocation={removeFromSchedule}
        onReorderSchedule={reorderSchedule}
        onConfirm={confirmSchedule}
      />
    );
  }

  return null;
}

export default App;
