import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GameState, GameMode } from "@/lib/gameEngine";

interface GameOverScreenProps {
  state: GameState;
  onRestart: (mode?: GameMode) => void;
}

const MODE_LABELS: Record<GameMode, string> = {
  classic: "Classic",
  timeAttack: "Time Attack",
  zen: "Zen",
  blitz: "Blitz",
};

export default function GameOverScreen({ state, onRestart }: GameOverScreenProps) {
  const { score, level, maxCombo, wpm, accuracy, wordsDestroyed, mode, timeElapsed } = state;

  const [bestWPM, setBestWPM]     = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  useEffect(() => {
    const stored = parseInt(localStorage.getItem("ts_best_wpm") || "0");
    if (wpm > 0 && wpm > stored) {
      localStorage.setItem("ts_best_wpm", String(wpm));
      setIsNewBest(true);
      setBestWPM(wpm);
    } else {
      setBestWPM(stored);
    }
  }, []);

  const grade =
    score >= 9000 ? "S+" :
    score >= 6000 ? "S" :
    score >= 3500 ? "A" :
    score >= 1800 ? "B" :
    score >= 600  ? "C" : "D";

  const gradeColor =
    grade === "S+" ? "#f97316" :
    grade === "S"  ? "#f97316" :
    grade === "A"  ? "#22c55e" :
    grade === "B"  ? "#3b82f6" :
    grade === "C"  ? "#a855f7" : "#78716c";

  const gradeMessage =
    grade === "S+" ? "Absolutely legendary!" :
    grade === "S"  ? "Incredible performance!" :
    grade === "A"  ? "Excellent work!" :
    grade === "B"  ? "Solid typing!" :
    grade === "C"  ? "Keep practicing!" : "Don't give up!";

  const mins   = Math.floor(timeElapsed / 60);
  const secs   = Math.floor(timeElapsed % 60);
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  const stats = [
    { label: "Phrases", value: wordsDestroyed,    icon: "💥" },
    { label: "Combo",   value: `×${maxCombo}`,    icon: "🔥" },
    { label: "WPM",     value: wpm,               icon: "⚡" },
    { label: "Acc",     value: `${accuracy}%`,    icon: "🎯" },
    { label: "Level",   value: level,             icon: "🏆" },
    { label: "Time",    value: timeStr,            icon: "⏱️" },
  ];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(245,238,228,0.72)", backdropFilter: "blur(14px)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="glass rounded-3xl p-8 max-w-md w-full mx-6 text-center"
        style={{ boxShadow: "0 32px 64px -12px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.72) inset" }}
        initial={{ scale: 0.85, opacity: 0, y: 28 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.06 }}
      >
        {/* Mode badge */}
        <motion.div
          className="inline-block mb-3 text-xs font-bold px-3 py-1 rounded-full"
          style={{ background: "rgba(249,115,22,0.10)", color: "#f97316", letterSpacing: "0.1em" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {MODE_LABELS[mode]} Mode
        </motion.div>

        {/* Grade */}
        <motion.div
          className="mx-auto mb-2 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-black"
          style={{
            color: gradeColor, background: `${gradeColor}14`,
            border: `2px solid ${gradeColor}35`,
            boxShadow: `0 0 28px ${gradeColor}25`,
            letterSpacing: "-0.06em",
          }}
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.2 }}
        >
          {grade}
        </motion.div>

        <motion.p className="text-sm font-medium mb-0.5" style={{ color: gradeColor }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          {gradeMessage}
        </motion.p>
        <motion.h2 className="text-3xl font-black mb-1" style={{ color: "#1c1009", letterSpacing: "-0.04em" }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          {mode === "timeAttack" || mode === "blitz" ? "Time's Up!" : "Game Over"}
        </motion.h2>
        <motion.div
          className="text-4xl font-black mb-4"
          style={{ color: "#f97316", letterSpacing: "-0.05em" }}
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.32, type: "spring", stiffness: 280, damping: 20 }}
        >
          {score.toLocaleString()} <span className="text-lg font-semibold" style={{ color: "#a8a29e" }}>pts</span>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          className="grid grid-cols-3 gap-2 mb-4"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl p-3"
              style={{ background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.10)" }}>
              <div className="text-base mb-0.5">{stat.icon}</div>
              <div className="text-base font-bold tabular-nums" style={{ color: "#1c1009", letterSpacing: "-0.02em" }}>{stat.value}</div>
              <div className="text-[10px] font-medium" style={{ color: "#a8a29e", letterSpacing: "0.06em" }}>{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Personal best banner */}
        <AnimatePresence>
          {(isNewBest || bestWPM > 0) && (
            <motion.div
              className="mb-4 rounded-2xl p-3 flex items-center justify-between"
              style={{
                background: isNewBest
                  ? "linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,146,60,0.07))"
                  : "rgba(0,0,0,0.03)",
                border: isNewBest
                  ? "1px solid rgba(249,115,22,0.25)"
                  : "1px solid rgba(0,0,0,0.06)",
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
            >
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", letterSpacing: "0.1em" }}>
                  PERSONAL BEST WPM
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: isNewBest ? "#f97316" : "#78716c", letterSpacing: "-0.04em" }}>
                  {bestWPM}
                </div>
              </div>
              {isNewBest && (
                <motion.div
                  style={{
                    padding: "5px 14px", borderRadius: 999, fontSize: 11,
                    fontWeight: 800, color: "#fff",
                    background: "linear-gradient(135deg,#f97316,#fb923c)",
                    letterSpacing: "0.05em",
                    boxShadow: "0 2px 12px -2px rgba(249,115,22,0.55)",
                  }}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: [0.7, 1.12, 1.0], opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.4, type: "spring" }}
                >
                  🏆 NEW BEST!
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="space-y-2.5"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.button
            onClick={() => onRestart(mode)}
            className="w-full py-3.5 rounded-2xl text-white font-bold text-base"
            style={{
              background: "linear-gradient(135deg,#fb923c,#f97316)",
              boxShadow: "0 6px 20px -4px rgba(249,115,22,0.48)",
              letterSpacing: "-0.01em",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            Play Again →
          </motion.button>

          <motion.button
            onClick={() => onRestart(undefined)}
            className="w-full py-3 rounded-2xl text-sm font-semibold"
            style={{ background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.07)", color: "#78716c" }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            Change Mode
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
