import { useEffect, useRef, useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  GameState, Enemy, Bullet, getLevelConfig, calcWPM, calcAccuracy,
  getFeedbackText, FeedbackPopup, Explosion, GameMode,
} from "@/lib/gameEngine";
import { pickPhrase, getTierForLevel, resetPhraseQueues } from "@/lib/phrases";
import EnemyCard from "./EnemyCard";
import BulletEffect, { Explosion as ExplosionEl } from "./BulletEffect";
import HUD from "./HUD";
import InputZone from "./InputZone";
import PauseScreen from "./PauseScreen";
import FeedbackPopupEl from "./FeedbackPopup";
import GameBackground from "./GameBackground";
import LevelUpOverlay from "./LevelUpOverlay";

const SLOTS = [
  { x: 0.16, y: 0.19 }, { x: 0.50, y: 0.13 }, { x: 0.84, y: 0.19 },
  { x: 0.12, y: 0.47 }, { x: 0.50, y: 0.44 }, { x: 0.88, y: 0.47 },
  { x: 0.20, y: 0.73 }, { x: 0.56, y: 0.70 }, { x: 0.84, y: 0.73 },
];

const PLAYER_X = 0.5;
const PLAYER_Y = 0.94;

interface ScorePopup { id: string; x: number; y: number; score: number; isBonus: boolean; }
interface PhysicsEnemy extends Enemy { isBonus: boolean; }

interface GameCanvasProps {
  initialState: GameState;
  onGameOver: (state: GameState) => void;
  onQuit: () => void;
}

interface DisplayState {
  score: number; level: number; combo: number; maxCombo: number;
  health: number; maxHealth: number; wpm: number; accuracy: number;
  wordsDestroyed: number; timeElapsed: number; phase: GameState["phase"];
}

export default function GameCanvas({ initialState, onGameOver, onQuit }: GameCanvasProps) {
  const mode      = initialState.mode;
  const timeLimit = initialState.timeLimit;

  const [displayState, setDisplayState] = useState<DisplayState>({
    score: 0, level: 1, combo: 0, maxCombo: 0,
    health: initialState.health, maxHealth: initialState.maxHealth,
    wpm: 0, accuracy: 100, wordsDestroyed: 0, timeElapsed: 0, phase: "playing",
  });

  const [enemies,       setEnemies]       = useState<PhysicsEnemy[]>([]);
  const [bullets,       setBullets]       = useState<Bullet[]>([]);
  const [explosions,    setExplosions]    = useState<Explosion[]>([]);
  const [feedbacks,     setFeedbacks]     = useState<FeedbackPopup[]>([]);
  const [scorePops,     setScorePops]     = useState<ScorePopup[]>([]);
  const [activeEnemyId, setActiveEnemyId] = useState<string | null>(null);
  const [currentInput,  setCurrentInput]  = useState("");
  const [shaking,       setShaking]       = useState(false);
  const [levelUpVisible, setLevelUpVisible] = useState(false);
  const [levelUpNum,     setLevelUpNum]     = useState(1);
  // Countdown: 3 → 2 → 1 → null (game running)
  const [countdown, setCountdown] = useState<number | null>(3);

  const physicsRef = useRef({
    enemies:        [] as PhysicsEnemy[],
    score:          0, level: 1, combo: 0, maxCombo: 0,
    health:         initialState.health,
    wordsDestroyed: 0, totalTyped: 0, correctTyped: 0,
    startTime:      Date.now(),
    lastSpawn:      Date.now(), lastStatUpdate: Date.now(),
    timeElapsed:    0,
    phase:          "playing" as GameState["phase"],
    activeEnemyId:  null as string | null,
    currentInput:   "",
    occupiedSlots:  new Set<number>(),
    bonusCounter:   0,
  });

  const animFrameRef = useRef<number>();
  const lastTickRef  = useRef(Date.now());
  const prevLevelRef = useRef(1);
  const barDomRefs   = useRef<Map<string, HTMLDivElement>>(new Map());

  // ── Spawn ────────────────────────────────────────────────────────────────
  const spawnEnemy = useCallback(() => {
    const p = physicsRef.current;
    const config  = getLevelConfig(p.level, mode);
    const active  = p.enemies.filter(e => !e.dissolving);
    if (active.length >= config.maxEnemies) return;

    const freeSlots = SLOTS.map((_, i) => i).filter(i => !p.occupiedSlots.has(i));
    if (freeSlots.length === 0) return;

    const slotIndex = freeSlots[Math.floor(Math.random() * freeSlots.length)];
    const slot = SLOTS[slotIndex];
    const tier   = getTierForLevel(p.level);
    const words  = p.enemies.map(e => e.word);
    const phrase = pickPhrase(tier, words);

    p.bonusCounter++;
    const isBonus = mode !== "zen" && (p.bonusCounter >= 7 || Math.random() < 0.14);
    if (isBonus) p.bonusCounter = 0;

    const enemy: PhysicsEnemy = {
      id:          `e-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      word:        phrase,
      x:           slot.x, y: slot.y,
      typed:       0, health: 1, dissolving: false,
      spawnTime:   Date.now(),
      timeLeft:    1.0,
      depleteRate: config.depleteRate * (isBonus ? 1.4 : 1),
      slotIndex,
      isBonus,
    };

    p.enemies.push(enemy);
    p.occupiedSlots.add(slotIndex);
    setEnemies(prev => [...prev, enemy]);
  }, [mode]);

  // ── Game loop ─────────────────────────────────────────────────────────────
  const tick = useCallback(() => {
    const now   = Date.now();
    const delta = Math.min((now - lastTickRef.current) / 1000, 0.05);
    lastTickRef.current = now;

    const p = physicsRef.current;
    if (p.phase !== "playing") {
      animFrameRef.current = requestAnimationFrame(tick);
      return;
    }

    p.timeElapsed += delta;
    if (timeLimit != null && p.timeElapsed >= timeLimit) {
      p.phase = "gameOver";
      setDisplayState(prev => ({ ...prev, phase: "gameOver", timeElapsed: p.timeElapsed }));
      return;
    }

    // ── Countdown threat timers ──────────────────────────────────────────
    let enemiesExpired = false;
    let healthLost = 0;
    const surviving: PhysicsEnemy[] = [];

    for (const e of p.enemies) {
      if (e.dissolving) { surviving.push(e); continue; }

      e.timeLeft = Math.max(0, e.timeLeft - delta * e.depleteRate);

      const bar = barDomRefs.current.get(e.id);
      if (bar) {
        bar.style.width = `${e.timeLeft * 100}%`;
        bar.style.background =
          e.timeLeft > 0.5  ? (e.isBonus ? "#f59e0b" : "#22c55e") :
          e.timeLeft > 0.25 ? "#f59e0b" : "#ef4444";
      }

      if (e.timeLeft <= 0) {
        enemiesExpired = true;
        healthLost++;
        p.occupiedSlots.delete(e.slotIndex);
        // If this was the targeted phrase, clear targeting immediately
        if (p.activeEnemyId === e.id) {
          p.activeEnemyId  = null;
          p.currentInput   = "";
        }
      } else {
        surviving.push(e);
      }
    }

    p.enemies = surviving;

    // Always sync React state when any enemy expired (fixes Zen mode bug)
    if (enemiesExpired) {
      setEnemies([...p.enemies]);
      setActiveEnemyId(p.activeEnemyId);
      setCurrentInput(p.currentInput);

      if (mode !== "zen" && healthLost > 0) {
        p.health = Math.max(0, p.health - healthLost);
        if (p.health === 0) {
          p.phase = "gameOver";
          setDisplayState(prev => ({ ...prev, health: 0, phase: "gameOver", timeElapsed: p.timeElapsed }));
          return;
        }
        setDisplayState(prev => ({ ...prev, health: p.health }));
      }
    }

    // ── Spawn ────────────────────────────────────────────────────────────
    const cfg = getLevelConfig(p.level, mode);
    if (now - p.lastSpawn > cfg.spawnInterval) {
      p.lastSpawn = now;
      spawnEnemy();
    }

    // ── Throttled HUD update ─────────────────────────────────────────────
    if (now - p.lastStatUpdate > 400) {
      p.lastStatUpdate = now;
      const wpm      = calcWPM(p.correctTyped, p.startTime);
      const accuracy = calcAccuracy(p.correctTyped, p.totalTyped);
      const newLevel = Math.min(Math.floor(p.wordsDestroyed / 5) + 1, 15);
      p.level = newLevel;
      setDisplayState(prev => ({
        ...prev,
        score: p.score, level: newLevel, combo: p.combo, maxCombo: p.maxCombo,
        health: p.health, wpm, accuracy,
        wordsDestroyed: p.wordsDestroyed, timeElapsed: p.timeElapsed,
      }));
    }

    animFrameRef.current = requestAnimationFrame(tick);
  }, [spawnEnemy, mode, timeLimit]);

  // ── Start: 3-2-1 countdown then go ────────────────────────────────────
  useEffect(() => {
    resetPhraseQueues();
    const t1 = setTimeout(() => setCountdown(2), 900);
    const t2 = setTimeout(() => setCountdown(1), 1800);
    const t3 = setTimeout(() => {
      setCountdown(null);
      physicsRef.current.startTime = Date.now();
      lastTickRef.current = Date.now();
      // Spawn 3 enemies right away
      spawnEnemy();
      setTimeout(() => spawnEnemy(), 250);
      setTimeout(() => spawnEnemy(), 500);
      animFrameRef.current = requestAnimationFrame(tick);
    }, 2700);

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [tick, spawnEnemy]);

  // ── Level-up detection ────────────────────────────────────────────────
  useEffect(() => {
    if (displayState.level > prevLevelRef.current) {
      prevLevelRef.current = displayState.level;
      setLevelUpNum(displayState.level);
      setLevelUpVisible(true);
      const t = setTimeout(() => setLevelUpVisible(false), 2100);
      return () => clearTimeout(t);
    }
  }, [displayState.level]);

  // ── Game over ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (displayState.phase === "gameOver") {
      const p = physicsRef.current;
      const wpm = calcWPM(p.correctTyped, p.startTime);
      const accuracy = calcAccuracy(p.correctTyped, p.totalTyped);
      // Save personal best
      const stored = parseInt(localStorage.getItem("ts_best_wpm") || "0");
      if (wpm > stored) localStorage.setItem("ts_best_wpm", String(wpm));

      const finalState: GameState = {
        ...initialState,
        score: p.score, level: p.level, combo: p.combo, maxCombo: p.maxCombo,
        health: p.health, wpm, accuracy,
        wordsDestroyed: p.wordsDestroyed, timeElapsed: p.timeElapsed,
        enemies: [], activeEnemyId: null, currentInput: "", shaking: false,
        phase: "gameOver", startTime: p.startTime,
      };
      const t = setTimeout(() => onGameOver(finalState), 200);
      return () => clearTimeout(t);
    }
  }, [displayState.phase]);

  // ── Escape → pause ────────────────────────────────────────────────────
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || countdown !== null) return;
      const p = physicsRef.current;
      if (p.phase === "playing") {
        p.phase = "paused";
        setDisplayState(prev => ({ ...prev, phase: "paused" }));
      } else if (p.phase === "paused") {
        p.phase = "playing";
        lastTickRef.current = Date.now();
        setDisplayState(prev => ({ ...prev, phase: "playing" }));
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [countdown]);

  // ── Input ─────────────────────────────────────────────────────────────
  const handleInputChange = useCallback((value: string) => {
    const p = physicsRef.current;
    if (p.phase !== "playing" || countdown !== null) return;

    const v = value.toLowerCase();
    let activeId = p.activeEnemyId;

    if (v.length > 0) {
      const cur = p.enemies.find(e => e.id === activeId && !e.dissolving);
      if (!cur || !cur.word.startsWith(v)) {
        const match = p.enemies.find(e => !e.dissolving && e.word.startsWith(v));
        activeId = match ? match.id : null;
      }
    } else {
      activeId = null;
    }

    const activeEnemy = p.enemies.find(e => e.id === activeId);

    if (v.length > 0 && !activeEnemy) {
      p.combo = 0; p.totalTyped++;
      p.activeEnemyId = null;
      p.currentInput  = v;
      setCurrentInput(v); setActiveEnemyId(null);
      setShaking(true);
      setDisplayState(prev => ({ ...prev, combo: 0 }));
      setTimeout(() => setShaking(false), 380);
      return;
    }

    const prevLen = p.currentInput.length;
    p.activeEnemyId = activeId;
    p.currentInput  = v;
    setActiveEnemyId(activeId);
    setCurrentInput(v);

    if (v.length > prevLen && activeEnemy) {
      const added = v.length - prevLen;
      p.totalTyped   += added;
      p.correctTyped += added;
    }

    // ── Phrase completed ───────────────────────────────────────────────
    if (activeEnemy && v === activeEnemy.word) {
      const newCombo  = p.combo + 1;
      const comboMult = 1 + Math.floor(newCombo / 3) * 0.5;
      const bonusMult = activeEnemy.isBonus ? 3 : 1;
      const base      = activeEnemy.word.length * 14;
      const points    = Math.round(base * comboMult * bonusMult * (mode === "blitz" ? 1.5 : 1));

      p.score          += points;
      p.combo           = newCombo;
      p.maxCombo        = Math.max(p.maxCombo, newCombo);
      p.wordsDestroyed += 1;
      p.activeEnemyId   = null;
      p.currentInput    = "";

      const wpm = calcWPM(p.correctTyped, p.startTime);
      const fb  = activeEnemy.isBonus
        ? { text: newCombo >= 5 ? "💰 JACKPOT!" : "💰 BONUS!", color: "#f59e0b" }
        : getFeedbackText(activeEnemy.word.length, newCombo, wpm);

      setBullets(prev => [...prev, {
        id: `b-${Date.now()}`, fromX: PLAYER_X, fromY: PLAYER_Y,
        toX: activeEnemy.x, toY: activeEnemy.y,
      }]);

      setCurrentInput(""); setActiveEnemyId(null);
      setExplosions(prev => [...prev, { id: `exp-${Date.now()}`, x: activeEnemy.x, y: activeEnemy.y }]);
      setFeedbacks(prev => [...prev, {
        id: `fb-${Date.now()}`, text: fb.text, color: fb.color,
        x: activeEnemy.x, y: activeEnemy.y - 0.1, createdAt: Date.now(),
      }]);
      setScorePops(prev => [...prev, {
        id: `sp-${Date.now()}`, x: activeEnemy.x, y: activeEnemy.y + 0.05,
        score: points, isBonus: activeEnemy.isBonus,
      }]);

      p.enemies = p.enemies.filter(e => e.id !== activeId);
      p.occupiedSlots.delete(activeEnemy.slotIndex);
      barDomRefs.current.delete(activeId!);
      setEnemies(prev => prev.filter(e => e.id !== activeId));

      const accuracy = calcAccuracy(p.correctTyped, p.totalTyped);
      setDisplayState(prev => ({
        ...prev, score: p.score, combo: newCombo, maxCombo: p.maxCombo,
        wordsDestroyed: p.wordsDestroyed, wpm, accuracy,
      }));
    }
  }, [mode, countdown]);

  const handleResume = () => {
    physicsRef.current.phase = "playing";
    lastTickRef.current = Date.now();
    setDisplayState(prev => ({ ...prev, phase: "playing" }));
  };
  const handlePause = () => {
    physicsRef.current.phase = "paused";
    setDisplayState(prev => ({ ...prev, phase: "paused" }));
  };

  const activeEnemy  = enemies.find(e => e.id === activeEnemyId);
  const healthPct    = displayState.health / displayState.maxHealth;
  const hudState: GameState = {
    ...initialState, ...displayState,
    enemies, activeEnemyId, currentInput, shaking,
  };

  return (
    <div className="fixed inset-0 overflow-hidden">
      <GameBackground combo={displayState.combo} healthPct={healthPct} />
      <HUD state={hudState} wordsDestroyed={displayState.wordsDestroyed} />

      {/* Game area */}
      <div className="absolute inset-0" style={{ top: 74, bottom: 90, zIndex: 10 }}>
        {/* Dot grid */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(120,113,108,0.065) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }} />

        {/* Enemy cards */}
        <AnimatePresence>
          {enemies.map(enemy => (
            <EnemyCard
              key={enemy.id} enemy={enemy}
              isActive={enemy.id === activeEnemyId}
              currentInput={currentInput}
              barRef={(el) => {
                if (el) barDomRefs.current.set(enemy.id, el);
                else barDomRefs.current.delete(enemy.id);
              }}
            />
          ))}
        </AnimatePresence>

        {/* Shooting beams */}
        <AnimatePresence>
          {bullets.map(b => (
            <BulletEffect key={b.id} bullet={b}
              onDone={() => setBullets(p => p.filter(x => x.id !== b.id))}
            />
          ))}
        </AnimatePresence>

        {/* Explosions */}
        <AnimatePresence>
          {explosions.map(exp => (
            <ExplosionEl key={exp.id} x={exp.x} y={exp.y}
              onDone={() => setExplosions(p => p.filter(e => e.id !== exp.id))}
            />
          ))}
        </AnimatePresence>

        {/* Feedback popups */}
        <AnimatePresence>
          {feedbacks.map(fb => (
            <FeedbackPopupEl key={fb.id} popup={fb}
              onDone={() => setFeedbacks(p => p.filter(e => e.id !== fb.id))}
            />
          ))}
        </AnimatePresence>

        {/* Score popups */}
        <AnimatePresence>
          {scorePops.map(sp => (
            <motion.div
              key={sp.id}
              style={{
                position: "absolute",
                left: `${sp.x * 100}%`, top: `${sp.y * 100}%`,
                transform: "translate(-50%, 0)",
                zIndex: 65, pointerEvents: "none", whiteSpace: "nowrap",
              }}
              initial={{ opacity: 0, y: 0, scale: 0.7 }}
              animate={{ opacity: [0, 1, 1, 0], y: [0, -8, -22, -40], scale: [0.7, 1.1, 1, 0.8] }}
              transition={{ duration: 1.1, ease: "easeOut", times: [0, 0.1, 0.7, 1] }}
              onAnimationComplete={() => setScorePops(p => p.filter(s => s.id !== sp.id))}
            >
              <span style={{
                fontSize: sp.isBonus ? 18 : 14, fontWeight: 900,
                color: sp.isBonus ? "#f59e0b" : "#f97316",
                textShadow: `0 0 12px ${sp.isBonus ? "rgba(245,158,11,0.5)" : "rgba(249,115,22,0.4)"}, 0 1px 3px rgba(0,0,0,0.12)`,
              }}>
                +{sp.score.toLocaleString()}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Player turret */}
        <motion.div
          style={{
            position: "absolute", bottom: 12, left: "50%",
            transform: "translateX(-50%)",
            width: 56, height: 56, borderRadius: 18,
            background: "linear-gradient(135deg, #fb923c 0%, #f97316 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, zIndex: 20,
            boxShadow: "0 4px 24px -4px rgba(249,115,22,0.6), 0 0 0 1px rgba(255,255,255,0.28) inset",
          }}
          animate={{
            boxShadow: displayState.combo >= 10
              ? ["0 4px 28px -4px rgba(168,85,247,0.7)", "0 4px 52px -4px rgba(168,85,247,1.0)", "0 4px 28px -4px rgba(168,85,247,0.7)"]
              : displayState.combo >= 5
              ? ["0 4px 28px -4px rgba(249,115,22,0.65)", "0 4px 52px -4px rgba(249,115,22,1.0)", "0 4px 28px -4px rgba(249,115,22,0.65)"]
              : "0 4px 24px -4px rgba(249,115,22,0.5)",
          }}
          transition={{ duration: 0.75, repeat: displayState.combo >= 5 ? Infinity : 0 }}
        >
          🛡️
        </motion.div>

        {/* Combo banner */}
        <AnimatePresence mode="wait">
          {displayState.combo >= 3 && (
            <motion.div
              key={`combo-${Math.floor(displayState.combo / 2)}`}
              style={{
                position: "absolute", bottom: 76, left: "50%",
                transform: "translateX(-50%)", pointerEvents: "none", zIndex: 60,
              }}
              initial={{ opacity: 0, y: 8, scale: 0.82 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 440, damping: 24 }}
            >
              <div style={{
                padding: "5px 20px", borderRadius: 999,
                fontSize: 12, fontWeight: 900, color: "#fff",
                letterSpacing: "0.07em",
                background: displayState.combo >= 10
                  ? "linear-gradient(90deg,#a855f7,#f97316)"
                  : displayState.combo >= 8
                  ? "linear-gradient(90deg,#ef4444,#f97316)"
                  : displayState.combo >= 5
                  ? "linear-gradient(90deg,#f59e0b,#f97316)"
                  : "linear-gradient(90deg,#fb923c,#f97316)",
                boxShadow: "0 3px 16px -3px rgba(249,115,22,0.65)",
              }}>
                {displayState.combo >= 10 ? "✨ LEGENDARY" : displayState.combo >= 8 ? "🔥 UNSTOPPABLE" : displayState.combo >= 5 ? "⚡ ON FIRE" : "✨ HOT STREAK"} ×{displayState.combo}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input + phrase strip */}
      <InputZone
        value={currentInput}
        onChange={handleInputChange}
        shaking={shaking}
        activeWord={activeEnemy?.word ?? null}
        isPlaying={displayState.phase === "playing" && countdown === null}
      />

      {/* Pause button */}
      {displayState.phase === "playing" && countdown === null && (
        <motion.button
          style={{
            position: "fixed", top: 14, right: 12, zIndex: 50,
            width: 32, height: 32, borderRadius: 10,
            background: "rgba(255,255,255,0.65)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.5)",
            color: "#78716c", fontSize: 14, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={handlePause}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
        >
          ⏸
        </motion.button>
      )}

      <AnimatePresence>
        {displayState.phase === "paused" && (
          <PauseScreen onResume={handleResume} onQuit={onQuit} />
        )}
      </AnimatePresence>

      {/* 3-2-1 Countdown overlay */}
      <AnimatePresence mode="wait">
        {countdown !== null && (
          <motion.div
            key={countdown}
            style={{
              position: "fixed", inset: 0, zIndex: 250,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            {/* Dim bg */}
            <motion.div
              style={{ position: "absolute", inset: 0, background: "rgba(245,238,228,0.45)", backdropFilter: "blur(2px)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            />
            {/* Number */}
            <motion.div
              style={{ position: "relative", zIndex: 1, textAlign: "center" }}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 18 }}
            >
              <div style={{
                fontSize: 110, fontWeight: 900, color: "#f97316",
                letterSpacing: "-0.05em", lineHeight: 1,
                textShadow: "0 0 40px rgba(249,115,22,0.35)",
              }}>
                {countdown}
              </div>
              <div style={{
                fontSize: 14, fontWeight: 700, color: "#78716c",
                letterSpacing: "0.18em", marginTop: 8,
              }}>
                {countdown === 3 ? "GET READY" : countdown === 2 ? "PREPARE TO TYPE" : "HERE WE GO"}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level up overlay */}
      <LevelUpOverlay level={levelUpNum} visible={levelUpVisible} />
    </div>
  );
}
