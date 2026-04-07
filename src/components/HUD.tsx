import { memo, useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { GameState, GameMode } from "@/lib/gameEngine";

interface HUDProps {
  state: GameState;
  wordsDestroyed: number;
}

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const spring  = useSpring(value, { stiffness: 60, damping: 18, mass: 0.6 });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString() + suffix);
  useEffect(() => { spring.set(value); }, [value, spring]);
  return <motion.span>{display}</motion.span>;
}

function HeartHealth({ current, max }: { current: number; max: number }) {
  const isZen = max > 10;
  if (isZen) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 22, lineHeight: 1 }}>∞</div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", letterSpacing: "0.1em" }}>ZEN</div>
          <div style={{ fontSize: 10, fontWeight: 600, color: "#22c55e" }}>Chill mode</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", gap: 3 }}>
        {Array.from({ length: max }).map((_, i) => {
          const alive = i < current;
          return (
            <motion.span
              key={i}
              style={{ fontSize: 16, lineHeight: 1, display: "inline-block" }}
              animate={!alive ? { scale: [1, 1.3, 0.8], opacity: [1, 1, 0.35] } : { opacity: 1, scale: 1 }}
              transition={!alive ? { duration: 0.35 } : { duration: 0.2 }}
            >
              {alive ? "❤️" : "🖤"}
            </motion.span>
          );
        })}
      </div>
      <div style={{ fontSize: 9, fontWeight: 700, color: "#a8a29e", letterSpacing: "0.1em" }}>HEALTH</div>
    </div>
  );
}

function StatBlock({
  label, value, accent, suffix, animate: doAnimate = false
}: {
  label: string; value: number | string; accent?: boolean; suffix?: string; animate?: boolean;
}) {
  return (
    <div style={{ textAlign: "center", minWidth: 52 }}>
      <div
        style={{
          fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2,
          color: accent ? "#f97316" : "#1c1009",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {doAnimate && typeof value === "number"
          ? <AnimatedNumber value={value} suffix={suffix} />
          : <>{typeof value === "number" ? value.toLocaleString() : value}{suffix}</>
        }
      </div>
      <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2, color: "#a8a29e", letterSpacing: "0.1em" }}>
        {label}
      </div>
    </div>
  );
}

function LevelBlock({ level, wordsDestroyed }: { level: number; wordsDestroyed: number }) {
  const progressInLevel = wordsDestroyed % 5;
  const pct = progressInLevel / 5;

  return (
    <div style={{ textAlign: "center", minWidth: 52 }}>
      <motion.div
        key={level}
        style={{
          fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2, color: "#1c1009",
        }}
        initial={{ scale: 1.6, color: "#f97316" }}
        animate={{ scale: 1, color: "#1c1009" }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        {level}
      </motion.div>
      <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2, color: "#a8a29e", letterSpacing: "0.1em" }}>
        LEVEL
      </div>
      {/* Progress bar to next level */}
      <div
        style={{
          marginTop: 4, height: 3, borderRadius: 99,
          background: "rgba(0,0,0,0.07)", width: 44, overflow: "hidden",
        }}
      >
        <motion.div
          style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg,#f97316,#fb923c)" }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <div style={{ fontSize: 8, color: "#c4bbb3", marginTop: 2 }}>
        {5 - progressInLevel} to next
      </div>
    </div>
  );
}

function ComboDisplay({ combo }: { combo: number }) {
  const color = combo >= 10 ? "#a855f7" : combo >= 8 ? "#f97316" : combo >= 5 ? "#f59e0b" : combo >= 3 ? "#fb923c" : "#1c1009";
  const label = combo >= 10 ? "LEGENDARY" : combo >= 8 ? "UNSTOPPABLE" : combo >= 5 ? "ON FIRE" : combo >= 3 ? "HOT STREAK" : "COMBO";
  const mult  = 1 + Math.floor(combo / 3) * 0.5;

  return (
    <div style={{ textAlign: "center", minWidth: 64 }}>
      <motion.div
        key={combo}
        style={{ fontSize: 24, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1, color }}
        initial={combo > 0 ? { scale: 1.6, y: -8, opacity: 0.5 } : {}}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 22 }}
      >
        {combo > 0 ? `×${combo}` : "—"}
      </motion.div>
      <div style={{ fontSize: 9, fontWeight: 700, marginTop: 2, color: combo >= 3 ? color : "#a8a29e", letterSpacing: "0.09em", transition: "color 0.3s" }}>
        {label}
      </div>
      {combo >= 3 && (
        <div style={{ fontSize: 9, fontWeight: 600, color: "#f97316", marginTop: 1 }}>
          {mult.toFixed(1)}× pts
        </div>
      )}
    </div>
  );
}

function ModeTag({ mode }: { mode: GameMode }) {
  const map: Record<GameMode, { label: string; color: string; bg: string }> = {
    classic:    { label: "CLASSIC",     color: "#78716c", bg: "rgba(120,113,108,0.1)" },
    timeAttack: { label: "TIME ATTACK", color: "#3b82f6", bg: "rgba(59,130,246,0.1)"  },
    zen:        { label: "ZEN",         color: "#22c55e", bg: "rgba(34,197,94,0.1)"   },
    blitz:      { label: "BLITZ",       color: "#f97316", bg: "rgba(249,115,22,0.1)"  },
  };
  const m = map[mode];
  return (
    <div style={{
      fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
      color: m.color, background: m.bg, letterSpacing: "0.12em",
    }}>
      {m.label}
    </div>
  );
}

function TimerDisplay({ timeLimit, timeElapsed }: { timeLimit: number; timeElapsed: number }) {
  const remaining = Math.max(0, timeLimit - timeElapsed);
  const mins = Math.floor(remaining / 60);
  const secs = Math.floor(remaining % 60);
  const pct  = remaining / timeLimit;
  const urgent = remaining < 15;
  const color  = pct > 0.5 ? "#22c55e" : pct > 0.25 ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ textAlign: "center", minWidth: 52 }}>
      <motion.div
        style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2, color: urgent ? "#ef4444" : "#1c1009" }}
        animate={urgent ? { scale: [1, 1.06, 1] } : {}}
        transition={{ duration: 0.5, repeat: urgent ? Infinity : 0 }}
      >
        {mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${secs}s`}
      </motion.div>
      <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2, color: "#a8a29e", letterSpacing: "0.1em" }}>TIME</div>
      <div style={{ marginTop: 4, height: 3, borderRadius: 99, background: "rgba(0,0,0,0.07)", width: 44, overflow: "hidden" }}>
        <div
          style={{
            height: "100%", borderRadius: 99,
            width: `${pct * 100}%`,
            background: color,
            transition: "width 1s linear, background 0.4s",
          }}
        />
      </div>
    </div>
  );
}

const HUD = memo(function HUD({ state, wordsDestroyed }: HUDProps) {
  const { score, level, combo, wpm, accuracy, mode, timeLimit, timeElapsed } = state;
  const divider = <div style={{ width: 1, height: 28, background: "rgba(0,0,0,0.06)", flexShrink: 0 }} />;

  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 40,
        padding: "10px 12px 0",
        display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10,
        pointerEvents: "none",
      }}
    >
      {/* Left: Health */}
      <motion.div
        style={{
          background: "rgba(255,252,248,0.82)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.7)",
          borderRadius: 18, padding: "10px 14px",
          pointerEvents: "auto", flexShrink: 0,
          boxShadow: "0 4px 20px -4px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.6) inset",
        }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
      >
        <HeartHealth current={state.health} max={state.maxHealth} />
      </motion.div>

      {/* Center: stats */}
      <motion.div
        style={{
          background: "rgba(255,252,248,0.82)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.7)",
          borderRadius: 18, padding: "10px 18px",
          display: "flex", alignItems: "center", gap: 14,
          flexShrink: 0,
          boxShadow: "0 4px 20px -4px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.6) inset",
        }}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <ModeTag mode={mode} />
          <LevelBlock level={level} wordsDestroyed={wordsDestroyed} />
        </div>
        {divider}
        <StatBlock label="SCORE" value={score} accent animate />
        {divider}
        <StatBlock label="WPM" value={wpm} animate />
        {divider}
        <StatBlock label="ACC" value={accuracy} suffix="%" animate />
        {timeLimit != null && (
          <>
            {divider}
            <TimerDisplay timeLimit={timeLimit} timeElapsed={timeElapsed} />
          </>
        )}
      </motion.div>

      {/* Right: combo */}
      <motion.div
        style={{
          background: "rgba(255,252,248,0.82)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.7)",
          borderRadius: 18, padding: "10px 14px",
          pointerEvents: "auto", flexShrink: 0,
          boxShadow: combo >= 3
            ? `0 4px 20px -4px rgba(249,115,22,0.25), 0 0 0 1px rgba(255,255,255,0.6) inset, 0 0 0 1.5px rgba(249,115,22,${Math.min(combo * 0.05, 0.4)})`
            : "0 4px 20px -4px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.6) inset",
          transition: "box-shadow 0.4s ease",
        }}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
      >
        <ComboDisplay combo={combo} />
      </motion.div>
    </div>
  );
});

export default HUD;
