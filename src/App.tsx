import { Navigate, Route, Routes, useLocation } from 'react-router';
import { GameScreen } from './components/GameScreen';
import { HowToPlayScreen } from './components/HowToPlayScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { MenuScreen } from './components/MenuScreen';
import { WinOverlay } from './components/WinOverlay';
import { useGameStore } from './store/gameStore';

export default function App() {
  const level = useGameStore((s) => s.level);
  const winInfo = useGameStore((s) => s.winInfo);
  const { pathname } = useLocation();
  const isPlay = pathname.startsWith('/play');

  return (
    <div
      className={[
        'mx-auto flex w-full max-w-[480px] flex-col gap-3',
        isPlay ? 'my-0 max-[760px]:h-full max-[760px]:max-h-full max-[760px]:gap-0' : 'my-auto',
      ].join(' ')}
    >
      <Routes>
        <Route path="/" element={<MenuScreen />} />
        <Route path="/levels" element={<LevelSelectScreen />} />
        <Route path="/play/:levelId" element={<GameScreen />} />
        <Route path="/how-to-play" element={<HowToPlayScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {winInfo && level && <WinOverlay />}
    </div>
  );
}
