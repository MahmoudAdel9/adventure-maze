import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { GameScreen } from './components/GameScreen';
import { HowToPlayScreen } from './components/HowToPlayScreen';
import { HubScreen } from './components/HubScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { MenuScreen } from './components/MenuScreen';
import { Toaster } from '@/components/ui/sonner';
import { DetectiveAchievements } from './detective/components/DetectiveAchievements';
import { DetectiveGame } from './detective/components/DetectiveGame';
import { DetectiveHowToPlay } from './detective/components/DetectiveHowToPlay';
import { DetectiveLevelSelect } from './detective/components/DetectiveLevelSelect';
import { DetectiveMenu } from './detective/components/DetectiveMenu';
import { PatternAchievements } from './patterns/components/PatternAchievements';
import { PatternGame } from './patterns/components/PatternGame';
import { PatternHowToPlay } from './patterns/components/PatternHowToPlay';
import { PatternLevelSelect } from './patterns/components/PatternLevelSelect';
import { PatternMenu } from './patterns/components/PatternMenu';
import { applySeo } from './seo';
import { AchievementsScreen } from './unblock/components/AchievementsScreen';
import { UnblockGame } from './unblock/components/UnblockGame';
import { UnblockHowToPlay } from './unblock/components/UnblockHowToPlay';
import { UnblockLevelSelect } from './unblock/components/UnblockLevelSelect';
import { UnblockMenu } from './unblock/components/UnblockMenu';
import { BoxPusherAchievements } from './boxpusher/components/BoxPusherAchievements';
import { BoxPusherChallenges } from './boxpusher/components/BoxPusherChallenges';
import { BoxPusherGame } from './boxpusher/components/BoxPusherGame';
import { BoxPusherHowToPlay } from './boxpusher/components/BoxPusherHowToPlay';
import { BoxPusherLevelSelect } from './boxpusher/components/BoxPusherLevelSelect';
import { BoxPusherMenu } from './boxpusher/components/BoxPusherMenu';
import { WaterSortAchievements } from './watersort/components/WaterSortAchievements';
import { WaterSortChallenges } from './watersort/components/WaterSortChallenges';
import { WaterSortGame } from './watersort/components/WaterSortGame';
import { WaterSortHowToPlay } from './watersort/components/WaterSortHowToPlay';
import { WaterSortLevelSelect } from './watersort/components/WaterSortLevelSelect';
import { WaterSortMenu } from './watersort/components/WaterSortMenu';

function SeoUpdater() {
  const { pathname } = useLocation();
  useEffect(() => {
    applySeo(pathname);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="mx-auto my-auto flex w-full max-w-[480px] flex-col gap-3">
      <SeoUpdater />
      <Toaster />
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

        <Route path="/patterns" element={<PatternMenu />} />
        <Route path="/patterns/levels" element={<PatternLevelSelect />} />
        <Route path="/patterns/play/:levelId" element={<PatternGame />} />
        <Route path="/patterns/challenge/:mode" element={<PatternGame challenge />} />
        <Route path="/patterns/daily" element={<PatternGame daily />} />
        <Route path="/patterns/achievements" element={<PatternAchievements />} />
        <Route path="/patterns/how-to-play" element={<PatternHowToPlay />} />

        <Route path="/detective" element={<DetectiveMenu />} />
        <Route path="/detective/levels" element={<DetectiveLevelSelect />} />
        <Route path="/detective/play/:levelId" element={<DetectiveGame />} />
        <Route path="/detective/challenge/:mode" element={<DetectiveGame challenge />} />
        <Route path="/detective/daily" element={<DetectiveGame daily />} />
        <Route path="/detective/achievements" element={<DetectiveAchievements />} />
        <Route path="/detective/how-to-play" element={<DetectiveHowToPlay />} />

        <Route path="/watersort" element={<WaterSortMenu />} />
        <Route path="/watersort/levels" element={<WaterSortLevelSelect />} />
        <Route path="/watersort/challenges" element={<WaterSortChallenges />} />
        <Route path="/watersort/play/:levelId" element={<WaterSortGame />} />
        <Route path="/watersort/challenge/:mode/:levelId" element={<WaterSortGame />} />
        <Route path="/watersort/daily" element={<WaterSortGame daily />} />
        <Route path="/watersort/achievements" element={<WaterSortAchievements />} />
        <Route path="/watersort/how-to-play" element={<WaterSortHowToPlay />} />

        <Route path="/boxpusher" element={<BoxPusherMenu />} />
        <Route path="/boxpusher/levels" element={<BoxPusherLevelSelect />} />
        <Route path="/boxpusher/challenges" element={<BoxPusherChallenges />} />
        <Route path="/boxpusher/play/:levelId" element={<BoxPusherGame />} />
        <Route path="/boxpusher/challenge/:mode/:levelId" element={<BoxPusherGame />} />
        <Route path="/boxpusher/daily" element={<BoxPusherGame daily />} />
        <Route path="/boxpusher/achievements" element={<BoxPusherAchievements />} />
        <Route path="/boxpusher/how-to-play" element={<BoxPusherHowToPlay />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
