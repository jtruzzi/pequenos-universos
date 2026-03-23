import { useEffect, useState } from "react";
import { Sky } from "./components/Sky";
import { SearchGame } from "./games/SearchGame";
import { CleanGame } from "./games/CleanGame";
import { MemoryGame } from "./games/MemoryGame";
import { DrawingGame } from "./games/DrawingGame";
import { MazeGame } from "./games/MazeGame";
import { SortingGame } from "./games/SortingGame";
import { BuddyGame } from "./games/BuddyGame";
import { FeedingGame } from "./games/FeedingGame";
import { usePersistentState } from "./hooks/usePersistentState";
import { HomeScreen } from "./screens/HomeScreen";
import type { PlaygroundId, PlaygroundProgress } from "./types";
import { AudioProvider } from "./audio/AudioProvider";
import { useAudio } from "./audio/useAudio";

const initialProgress: PlaygroundProgress = {
  familyMode: "3-5",
  memoryWins: 0,
  sessionsStarted: 0,
  lastPlayed: null
};

function App() {
  return (
    <AudioProvider>
      <AppContent />
    </AudioProvider>
  );
}

function AppContent() {
  const audio = useAudio();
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
    if (next === "home") {
      audio.stopMusic();
    }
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

      {screen === "search" ? (
        <SearchGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "clean" ? (
        <CleanGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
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

      {screen === "drawing" ? (
        <DrawingGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "maze" ? (
        <MazeGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "sorting" ? (
        <SortingGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "buddy" ? (
        <BuddyGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}

      {screen === "feeding" ? (
        <FeedingGame familyMode={progress.familyMode} onHome={() => setScreen("home")} />
      ) : null}
    </div>
  );
}

export default App;
