export interface Enemy {
  id: string;
  word: string;
  x: number;         // fixed slot x (0–1)
  y: number;         // fixed slot y (0–1)
  typed: number;
  health: number;
  dissolving: boolean;
  spawnTime: number;
  timeLeft: number;  // 1.0 → 0.0 (threat bar)
  depleteRate: number; // fraction per second
  slotIndex: number;
}

export interface Bullet {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export type GameMode = "classic" | "timeAttack" | "zen" | "blitz";

export interface GameState {
  phase: "start" | "playing" | "paused" | "gameOver";
  mode: GameMode;
  score: number;
  level: number;
  combo: number;
  maxCombo: number;
  health: number;
  maxHealth: number;
  wpm: number;
  accuracy: number;
  totalTyped: number;
  correctTyped: number;
  enemies: Enemy[];
  activeEnemyId: string | null;
  currentInput: string;
  shaking: boolean;
  wordsDestroyed: number;
  timeElapsed: number;
  startTime: number | null;
  timeLimit: number | null;
}

export interface FeedbackPopup {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  createdAt: number;
}

export interface Explosion {
  id: string;
  x: number;
  y: number;
}

export function createInitialState(mode: GameMode = "classic"): GameState {
  return {
    phase: "start",
    mode,
    score: 0,
    level: 1,
    combo: 0,
    maxCombo: 0,
    health: mode === "zen" ? 99 : 5,
    maxHealth: mode === "zen" ? 99 : 5,
    wpm: 0,
    accuracy: 100,
    totalTyped: 0,
    correctTyped: 0,
    enemies: [],
    activeEnemyId: null,
    currentInput: "",
    shaking: false,
    wordsDestroyed: 0,
    timeElapsed: 0,
    startTime: null,
    timeLimit: mode === "timeAttack" ? 60 : mode === "blitz" ? 90 : null,
  };
}

export function getLevelConfig(level: number, mode: GameMode) {
  // How many seconds before threat bar depletes
  const baseSeconds = mode === "blitz" ? 9 : mode === "zen" ? 9999 : 20;
  const reduction  = mode === "blitz" ? 0.35 : mode === "zen" ? 0 : 0.8;
  const timerSecs  = Math.max(mode === "blitz" ? 5 : 8, baseSeconds - (level - 1) * reduction);

  return {
    spawnInterval: Math.max(
      mode === "blitz" ? 700 : 1400,
      (mode === "blitz" ? 3200 : 6000) - (level - 1) * 350
    ),
    depleteRate: mode === "zen" ? 0 : 1 / timerSecs,
    maxEnemies: Math.min(2 + Math.floor(level / 2), mode === "blitz" ? 7 : 6),
    scoreMultiplier: 1 + (level - 1) * 0.2,
  };
}

export function calcWPM(correctTyped: number, startTime: number): number {
  const elapsed = (Date.now() - startTime) / 60000;
  if (elapsed < 0.05) return 0;
  return Math.round((correctTyped / 5) / elapsed);
}

export function calcAccuracy(correct: number, total: number): number {
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

export function getFeedbackText(wordLength: number, combo: number, wpm: number): { text: string; color: string } {
  if (combo >= 10) return { text: "LEGENDARY! 🔥", color: "#f97316" };
  if (combo >= 7)  return { text: "UNSTOPPABLE! ⚡", color: "#f97316" };
  if (combo >= 5)  return { text: "ON FIRE! 🔥", color: "#fb923c" };
  if (wpm > 80 && wordLength >= 6) return { text: "BLAZING! ⚡", color: "#a855f7" };
  if (wpm > 60)    return { text: "SPEEDY!", color: "#3b82f6" };
  if (wordLength >= 7) return { text: "EXCELLENT! ✨", color: "#22c55e" };
  if (wordLength >= 5) return { text: "GREAT!", color: "#22c55e" };
  if (combo >= 3)  return { text: "NICE! ×" + combo, color: "#f59e0b" };
  return { text: "GOOD!", color: "#78716c" };
}
