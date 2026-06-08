import { useEffect } from 'react';
import { useGameStore } from './stores/gameStore';
import { saveGame } from './utils/save';
import { TitleScreen } from './components/screens/TitleScreen';
import { StageScreen } from './components/screens/StageScreen';
import { TownScreen } from './components/screens/TownScreen';
import { HuntingField } from './components/town/HuntingField';
import { ArenaScreen } from './components/town/Arena';

function App() {
  const screen = useGameStore((s) => s.screen);
  const updateGameTime = useGameStore((s) => s.updateGameTime);

  // auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const currentScreen = useGameStore.getState().screen;
      if (currentScreen !== 'title') {
        saveGame();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // update game time every second
  useEffect(() => {
    const interval = setInterval(updateGameTime, 1000);
    return () => clearInterval(interval);
  }, [updateGameTime]);

  // save on tab close
  useEffect(() => {
    const handleUnload = () => {
      const currentScreen = useGameStore.getState().screen;
      if (currentScreen !== 'title') {
        saveGame();
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  switch (screen) {
    case 'title':
      return <TitleScreen />;
    case 'stage':
      return <StageScreen />;
    case 'town':
      return <TownScreen />;
    case 'hunting':
      return <HuntingField />;
    case 'arena':
      return <ArenaScreen />;
    default:
      return <TitleScreen />;
  }
}

export default App;
