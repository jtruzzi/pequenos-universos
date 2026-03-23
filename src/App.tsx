import { useEffect, useState } from "react";
import { Sky } from "./components/Sky";
import { SparklesGame } from "./games/SparklesGame";
import { MemoryGame } from "./games/MemoryGame";
import { MusicGame } from "./games/MusicGame";
import { DrawingGame } from "./games/DrawingGame";
import { MazeGame } from "./games/MazeGame";
import { usePersistentState } from "./hooks/usePersistentState";
import { HomeScreen } from "./screens/HomeScreen";
import type { PlaygroundId, PlaygroundProgress } from "./types";

const initialProgress: PlaygroundProgress = {
  familyMode: "3-5",
  sparklesCelebrations: 0,
  memoryWins: 0,
  bestMusicCombo: 0,
  sessionsStarted: 0,
  lastPlayed: null
};

function App() {
  const [screen, setScreen] = useState<PlaygroundId>("home");
  const [showInstallHint, setShowInstallHint] = usePersistentState(
    "pequenos-universos-install-hint",
    true
  );
  const [progress, setProgress] = usePersistentState<PlaygroundProgress>(
    "pequenos-universos-progress",
    initialProgress
  );

  useEffect(() => {
    if (window.sessionStorage.getItem("pequenos-universos-session-seen") === "1") {
      return;
    }

    window.sessionStorage.setItem("pequenos-universos-session-seen", "1");
    setProgress((current) => ({
      ...current,
      sessionsStarted: current.sessionsStarted + 1
    }));
  }, [setProgress]);

  const openPlayground = (next: PlaygroundId) => {
    setScreen(next);

    if (next !== "home") {
      setProgress((current) => ({
        ...current,
        lastPlayed: next
      }));
    }
  };

  return (
    <div className={`app-shell screen-${screen}`}>
      <Sky />
      <div className="noise" />

      {screen === "home" ? (
        <div className="home-scroll">
          <HomeScreen
            progress={progress}
            setFamilyMode={(familyMode) =>
              setProgress((current) => ({
                ...current,
                familyMode
              }))
            }
            openPlayground={openPlayground}
            showInstallHint={showInstallHint}
            dismissInstallHint={() => setShowInstallHint(false)}
          />
        </div>
      ) : null}

      {screen === "sparkles" ? (
        <SparklesGame
          familyMode={progress.familyMode}
          sparkles={progress.sparklesCelebrations}
          onHome={() => setScreen("home")}
          onCelebrate={() =>
            setProgress((current) => ({
              ...current,
              sparklesCelebrations: current.sparklesCelebrations + 1
            }))
          }
        />
      ) : null}

      {screen === "memory" ? (
        <MemoryGame
          familyMode={progress.familyMode}
          wins={progress.memoryWins}
          onHome={() => setScreen("home")}
          onWin={() =>
            setProgress((current) => ({
              ...current,
              memoryWins: current.memoryWins + 1
            }))
          }
        />
      ) : null}

      {screen === "music" ? (
        <MusicGame
          familyMode={progress.familyMode}
          bestCombo={progress.bestMusicCombo}
          onHome={() => setScreen("home")}
          onCombo={(nextCombo) =>
            setProgress((current) => ({
              ...current,
              bestMusicCombo: Math.max(current.bestMusicCombo, nextCombo)
            }))
          }
        />
      ) : null}

      {screen === "drawing" ? (
        <DrawingGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "maze" ? (
        <MazeGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}
    </div>
  );
}

export default App;
