import { Navigate, Route, Routes } from 'react-router';
import { GameScreen } from './components/GameScreen';
import { HowToPlayScreen } from './components/HowToPlayScreen';
import { HubScreen } from './components/HubScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { MenuScreen } from './components/MenuScreen';
import { AchievementsScreen } from './unblock/components/AchievementsScreen';
import { UnblockGame } from './unblock/components/UnblockGame';
import { UnblockHowToPlay } from './unblock/components/UnblockHowToPlay';
import { UnblockLevelSelect } from './unblock/components/UnblockLevelSelect';
import { UnblockMenu } from './unblock/components/UnblockMenu';

export default function App() {
  return (
    <div className="mx-auto my-auto flex w-full max-w-[480px] flex-col gap-3">
      <Routes>
        <Route path="/" element={<HubScreen />} />

        <Route path="/maze" element={<MenuScreen />} />
        <Route path="/maze/levels" element={<LevelSelectScreen />} />
        <Route path="/maze/play/:levelId" element={<GameScreen />} />
        <Route path="/maze/how-to-play" element={<HowToPlayScreen />} />

        <Route path="/unblock" element={<UnblockMenu />} />
        <Route path="/unblock/levels" element={<UnblockLevelSelect />} />
        <Route path="/unblock/play/:levelId" element={<UnblockGame />} />
        <Route path="/unblock/challenge/:mode/:levelId" element={<UnblockGame />} />
        <Route path="/unblock/daily" element={<UnblockGame daily />} />
        <Route path="/unblock/achievements" element={<AchievementsScreen />} />
        <Route path="/unblock/how-to-play" element={<UnblockHowToPlay />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
