import { useState } from "react";
import { motion } from "framer-motion";
import { GameMode } from "@/lib/gameEngine";

interface ModeSelectProps {
  onStart: (mode: GameMode) => void;
  onBack: () => void;
}

const MODES: { id: GameMode; icon: string; title: string; desc: string; tag: string; color: string; bg: string }[] = [
  {
    id: "classic",
    icon: "🎯",
    title: "Classic",
    desc: "Endless waves, increasing difficulty. Type fast and survive.",
    tag: "Endless",
    color: "#78716c",
    bg: "rgba(120,113,108,0.08)",
  },
  {
    id: "timeAttack",
    icon: "⏱️",
    title: "Time Attack",
    desc: "60 seconds. Maximize your score before the clock runs out.",
    tag: "60s",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
  },
  {
    id: "zen",
    icon: "🌿",
    title: "Zen Mode",
    desc: "No health loss. Practice your typing in a calm, pressure-free space.",
    tag: "Practice",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.08)",
  },
  {
    id: "blitz",
    icon: "⚡",
    title: "Blitz",
    desc: "Ultra-fast enemies. Long words. Only for the brave. 90 seconds.",
    tag: "Expert",
    color: "#f97316",
    bg: "rgba(249,115,22,0.08)",
  },
];

export default function ModeSelect({ onStart, onBack }: ModeSelectProps) {
  const [selected, setSelected] = useState<GameMode>("classic");

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="glass rounded-3xl p-8 max-w-lg w-full mx-6"
        style={{ boxShadow: "0 32px 64px -12px rgba(0,0,0,0.14), 0 0 0 1px rgba(255,255,255,0.7) inset" }}
        initial={{ scale: 0.88, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-sm transition-all"
            style={{ background: "rgba(0,0,0,0.05)", color: "#78716c" }}
          >
            ←
          </button>
          <div>
            <h2 className="text-xl font-bold" style={{ color: "#1c1009", letterSpacing: "-0.02em" }}>Choose Mode</h2>
            <p className="text-xs" style={{ color: "#a8a29e" }}>Pick your challenge</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {MODES.map((m, i) => (
            <motion.button
              key={m.id}
              onClick={() => setSelected(m.id)}
              className="text-left rounded-2xl p-4 transition-all duration-200 relative overflow-hidden"
              style={{
                background: selected === m.id ? m.bg : "rgba(0,0,0,0.02)",
                border: selected === m.id ? `1.5px solid ${m.color}40` : "1.5px solid rgba(0,0,0,0.06)",
                boxShadow: selected === m.id ? `0 4px 16px -4px ${m.color}30` : "none",
              }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 300 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {selected === m.id && (
                <motion.div
                  className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ background: m.color }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <span className="text-[8px] text-white font-bold">✓</span>
                </motion.div>
              )}
              <div className="text-2xl mb-2">{m.icon}</div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold" style={{ color: "#1c1009" }}>{m.title}</span>
                <span
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: m.bg, color: m.color, border: `1px solid ${m.color}30` }}
                >
                  {m.tag}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "#78716c" }}>{m.desc}</p>
            </motion.button>
          ))}
        </div>

        <motion.button
          onClick={() => onStart(selected)}
          className="w-full py-3.5 rounded-2xl text-white font-semibold text-base"
          style={{
            background: selected === "blitz"
              ? "linear-gradient(135deg, #fb923c, #f97316)"
              : selected === "timeAttack"
              ? "linear-gradient(135deg, #60a5fa, #3b82f6)"
              : selected === "zen"
              ? "linear-gradient(135deg, #4ade80, #22c55e)"
              : "linear-gradient(135deg, #a8a29e, #78716c)",
            boxShadow: "0 6px 20px -4px rgba(0,0,0,0.2)",
            letterSpacing: "-0.01em",
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          Play {MODES.find(m => m.id === selected)?.title} →
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
