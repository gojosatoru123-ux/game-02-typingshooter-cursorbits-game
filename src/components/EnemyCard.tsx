import { motion } from "framer-motion";
import { Enemy } from "@/lib/gameEngine";

interface EnemyCardProps {
  enemy: Enemy & { isBonus: boolean };
  isActive: boolean;
  currentInput: string;
  barRef: (el: HTMLDivElement | null) => void;
}

// Entrance direction varies by slot position (gives life to spawning)
function entranceVariant(x: number, y: number) {
  if (y < 0.3) return { initial: { y: -40, opacity: 0, scale: 0.85 } };
  if (x < 0.3) return { initial: { x: -40, opacity: 0, scale: 0.85 } };
  if (x > 0.7) return { initial: { x:  40, opacity: 0, scale: 0.85 } };
  return { initial: { y: -24, opacity: 0, scale: 0.9 } };
}

export default function EnemyCard({ enemy, isActive, currentInput, barRef }: EnemyCardProps) {
  const { word, isBonus } = enemy;
  const progress   = isActive ? currentInput.length : 0;
  const isCritical = enemy.timeLeft < 0.25;

  const { initial } = entranceVariant(enemy.x, enemy.y);

  // Split into words
  const words = word.split(" ");
  let charIdx = 0;
  const segments = words.map((w, wi) => {
    const start = charIdx;
    charIdx += w.length + (wi < words.length - 1 ? 1 : 0);
    return { word: w, start, end: start + w.length };
  });

  const cardBg = isBonus
    ? "rgba(255,248,230,0.88)"
    : "rgba(255,252,248,0.80)";

  const cardBorder = isBonus
    ? (isActive ? "2px solid rgba(245,158,11,0.6)" : "1.5px solid rgba(245,158,11,0.35)")
    : "1px solid rgba(255,255,255,0.72)";

  const cardShadow = isActive
    ? isBonus
      ? "0 6px 28px -4px rgba(245,158,11,0.35), 0 0 0 3px rgba(245,158,11,0.20), 0 0 0 1px rgba(255,255,255,0.6) inset"
      : "0 6px 28px -4px rgba(249,115,22,0.28), 0 0 0 2px rgba(249,115,22,0.22), 0 0 0 1px rgba(255,255,255,0.6) inset"
    : isCritical
    ? "0 6px 22px -4px rgba(239,68,68,0.22), 0 0 0 1.5px rgba(239,68,68,0.22), 0 0 0 1px rgba(255,255,255,0.6) inset"
    : isBonus
    ? "0 5px 22px -4px rgba(245,158,11,0.18), 0 0 0 1px rgba(255,255,255,0.65) inset"
    : "0 4px 20px -4px rgba(0,0,0,0.09), 0 0 0 1px rgba(255,255,255,0.65) inset";

  return (
    <motion.div
      style={{
        position: "absolute",
        left: `${enemy.x * 100}%`,
        top:  `${enemy.y * 100}%`,
        transform: "translate(-50%, -50%)",
        zIndex: 20,
        minWidth: 120,
        maxWidth: 310,
      }}
      initial={initial}
      animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      exit={{ scale: 0.8, opacity: 0, filter: "blur(6px)", transition: { duration: 0.22 } }}
      transition={{ type: "spring", stiffness: 340, damping: 26 }}
    >
      <motion.div
        style={{
          borderRadius: 16,
          padding: "10px 14px 9px",
          background: cardBg,
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: cardBorder,
          boxShadow: cardShadow,
          transition: "box-shadow 0.22s ease, border 0.22s ease",
          overflow: "visible",
          position: "relative",
        }}
        animate={isCritical ? { scale: [1, 1.018, 1] } : {}}
        transition={isCritical ? { duration: 0.45, repeat: Infinity } : {}}
      >
        {/* Bonus badge */}
        {isBonus && (
          <motion.div
            style={{
              position: "absolute", top: -10, left: "50%",
              transform: "translateX(-50%)",
              background: "linear-gradient(90deg, #f59e0b, #f97316)",
              color: "#fff",
              fontSize: 9, fontWeight: 800,
              letterSpacing: "0.14em",
              padding: "2px 10px",
              borderRadius: 99,
              boxShadow: "0 2px 8px -2px rgba(245,158,11,0.55)",
              whiteSpace: "nowrap",
            }}
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            ✦ BONUS ✦
          </motion.div>
        )}

        {/* Active dot */}
        {isActive && (
          <div
            style={{
              position: "absolute", top: -5, right: -5,
              width: 10, height: 10, borderRadius: "50%",
              background: isBonus ? "#f59e0b" : "#f97316",
              boxShadow: `0 0 8px ${isBonus ? "rgba(245,158,11,0.9)" : "rgba(249,115,22,0.9)"}`,
              animation: "pulse-glow 1.2s ease-in-out infinite",
            }}
          />
        )}

        {/* Phrase words */}
        <div
          style={{
            display: "flex", flexWrap: "wrap", alignItems: "baseline",
            gap: "2px 5px", marginBottom: 8,
            paddingTop: isBonus ? 4 : 0,
          }}
        >
          {segments.map(({ word: w, start, end }, wi) => {
            const wordDone = progress > end;
            return (
              <span key={wi} style={{ display: "inline-flex", alignItems: "baseline" }}>
                {w.split("").map((ch, ci) => {
                  const gi        = start + ci;
                  const isTyped   = isActive && gi < progress;
                  const typedChar = isActive ? currentInput[gi] : undefined;
                  const correct   = isTyped && typedChar === ch;
                  const wrong     = isTyped && typedChar !== ch;
                  const cursor    = isActive && gi === progress;

                  return (
                    <span
                      key={ci}
                      style={{
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        fontSize: 13.5, fontWeight: 650,
                        letterSpacing: "0.025em", lineHeight: 1.5,
                        color: correct ? "#16a34a" : wrong ? "#dc2626" : cursor ? (isBonus ? "#f59e0b" : "#f97316") : wordDone ? "#c4bbb3" : "#3c3530",
                        background: wrong ? "rgba(220,38,38,0.09)" : "transparent",
                        borderRadius: 3,
                        borderBottom: cursor
                          ? `2.5px solid ${isBonus ? "#f59e0b" : "#f97316"}`
                          : "2.5px solid transparent",
                        paddingBottom: 1,
                        transition: "color 0.07s",
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
                {wi < segments.length - 1 && (
                  <span style={{ display: "inline-block", width: 4, color: "#ddd", fontSize: 9, alignSelf: "center", marginLeft: 1 }}>·</span>
                )}
              </span>
            );
          })}
        </div>

        {/* Threat timer bar */}
        <div
          style={{ height: isBonus ? 5 : 4, borderRadius: 999, background: "rgba(0,0,0,0.07)", overflow: "hidden" }}
        >
          <div
            ref={barRef}
            style={{
              height: "100%", width: `${enemy.timeLeft * 100}%`,
              borderRadius: 999,
              background: isBonus ? "#f59e0b" : "#22c55e",
              transition: "background 0.4s ease",
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
