import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import Background from "@/components/Background";
import StartScreen from "@/components/StartScreen";
import ModeSelect from "@/components/ModeSelect";
import GameCanvas from "@/components/GameCanvas";
import GameOverScreen from "@/components/GameOverScreen";
import { createInitialState, GameState, GameMode } from "@/lib/gameEngine";

type Screen = "start" | "modeSelect" | "playing" | "gameOver";

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [gameState, setGameState] = useState<GameState>(createInitialState("classic"));

  const handleQuickPlay = useCallback(() => {
    setGameState(createInitialState("classic"));
    setScreen("playing");
  }, []);

  const handleChooseMode = useCallback(() => {
    setScreen("modeSelect");
  }, []);

  const handleModeStart = useCallback((mode: GameMode) => {
    setGameState(createInitialState(mode));
    setScreen("playing");
  }, []);

  const handleGameOver = useCallback((finalState: GameState) => {
    setGameState(finalState);
    setScreen("gameOver");
  }, []);

  const handleRestart = useCallback((mode?: GameMode) => {
    setGameState(createInitialState(mode ?? gameState.mode));
    setScreen("playing");
  }, [gameState.mode]);

  const handleQuit = useCallback(() => {
    setScreen("start");
  }, []);

  return (
    <div
      className="fixed inset-0 select-none"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}
    >
      <Background />

      <AnimatePresence mode="wait">
        {screen === "start" && (
          <StartScreen key="start" onStart={handleQuickPlay} onModes={handleChooseMode} />
        )}
        {screen === "modeSelect" && (
          <ModeSelect
            key="modeSelect"
            onStart={handleModeStart}
            onBack={() => setScreen("start")}
          />
        )}
        {screen === "playing" && (
          <GameCanvas
            key={`game-${gameState.mode}-${gameState.startTime}`}
            initialState={gameState}
            onGameOver={handleGameOver}
            onQuit={handleQuit}
          />
        )}
        {screen === "gameOver" && (
          <GameOverScreen
            key="gameover"
            state={gameState}
            onRestart={(mode) => {
              if (mode !== undefined) {
                handleRestart(mode);
              } else {
                setScreen("modeSelect");
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
