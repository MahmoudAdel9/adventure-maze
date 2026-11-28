import { GameScreen } from './components/GameScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { MenuScreen } from './components/MenuScreen';
import { WinOverlay } from './components/WinOverlay';
import { useGameStore } from './store/gameStore';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const level = useGameStore((s) => s.level);
  const winInfo = useGameStore((s) => s.winInfo);

  return (
    <div className="mx-auto my-auto flex w-full max-w-[480px] flex-col gap-3">
      {screen === 'menu' && <MenuScreen />}
      {screen === 'levels' && <LevelSelectScreen />}
      {screen === 'game' && level && <GameScreen />}
      {winInfo && level && <WinOverlay />}
    </div>
  );
}
