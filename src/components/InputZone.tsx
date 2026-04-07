import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface InputZoneProps {
  value: string;
  onChange: (v: string) => void;
  shaking: boolean;
  activeWord: string | null;
  isPlaying: boolean;
}

function PhraseDisplay({ phrase, typed }: { phrase: string; typed: string }) {
  const words = phrase.split(" ");
  let charIdx = 0;
  const segments = words.map((w, wi) => {
    const start = charIdx;
    charIdx += w.length + (wi < words.length - 1 ? 1 : 0);
    return { word: w, start };
  });

  const pct = Math.min(1, typed.length / phrase.length);
  const allDone = typed.length >= phrase.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      style={{
        marginBottom: 10,
        background: "rgba(255,252,248,0.85)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderRadius: 18,
        padding: "12px 20px 10px",
        border: "1px solid rgba(255,255,255,0.7)",
        boxShadow: "0 4px 24px -6px rgba(0,0,0,0.10), 0 0 0 1px rgba(255,255,255,0.65) inset",
      }}
    >
      {/* Targeting label */}
      <div style={{ fontSize: 9, fontWeight: 800, color: "#f97316", letterSpacing: "0.22em", marginBottom: 8, textAlign: "center" }}>
        🎯 PHRASE LOCKED
      </div>

      {/* Phrase text */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "2px 7px",
          lineHeight: 1.7,
        }}
      >
        {segments.map(({ word: w, start }, wi) => (
          <span key={wi} style={{ display: "inline-flex", alignItems: "baseline" }}>
            {w.split("").map((ch, ci) => {
              const gi       = start + ci;
              const isTyped  = gi < typed.length;
              const correct  = isTyped && typed[gi] === ch;
              const wrong    = isTyped && typed[gi] !== ch;
              const cursor   = gi === typed.length;

              return (
                <span
                  key={ci}
                  style={{
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    fontSize: 15.5,
                    fontWeight: 650,
                    letterSpacing: "0.025em",
                    color: correct ? "#16a34a"
                      : wrong  ? "#dc2626"
                      : cursor ? "#f97316"
                      : "#78716c",
                    background: wrong ? "rgba(220,38,38,0.10)" : "transparent",
                    borderBottom: cursor ? "2.5px solid #f97316" : "2.5px solid transparent",
                    paddingBottom: 1,
                    borderRadius: 3,
                    transition: "color 0.07s",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ marginTop: 10, height: 3, borderRadius: 999, background: "rgba(0,0,0,0.07)", overflow: "hidden" }}>
        <motion.div
          style={{
            height: "100%", borderRadius: 999,
            background: allDone ? "#16a34a" : "linear-gradient(90deg,#f97316,#fb923c)",
          }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.07 }}
        />
      </div>
    </motion.div>
  );
}

export default function InputZone({ value, onChange, shaking, activeWord, isPlaying }: InputZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on mount and when game starts
  useEffect(() => {
    if (isPlaying) inputRef.current?.focus();
  }, [isPlaying]);

  // Refocus on any keypress (so clicking game area never breaks typing)
  useEffect(() => {
    if (!isPlaying) return;
    const refocus = (e: KeyboardEvent) => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", refocus, { capture: true });
    return () => window.removeEventListener("keydown", refocus, { capture: true });
  }, [isPlaying]);

  if (!isPlaying) return null;

  const isError = value.length > 0 && activeWord !== null && !activeWord.startsWith(value);

  return (
    <motion.div
      style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        zIndex: 40,
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "0 16px 16px",
        pointerEvents: "none",
      }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      {/* Phrase display strip */}
      <div style={{ width: "100%", maxWidth: 580, pointerEvents: "auto" }}>
        <AnimatePresence mode="wait">
          {activeWord && (
            <PhraseDisplay key={activeWord} phrase={activeWord} typed={value} />
          )}
        </AnimatePresence>

        {/* Hint when no phrase targeted */}
        <AnimatePresence>
          {!activeWord && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                textAlign: "center",
                fontSize: 12,
                color: "#c4bbb3",
                marginBottom: 8,
                letterSpacing: "0.02em",
              }}
            >
              Start typing any word from a phrase card to lock on
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input bar */}
        <motion.div
          style={{
            background: "rgba(255,252,248,0.88)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderRadius: 18,
            padding: "12px 18px",
            display: "flex", alignItems: "center", gap: 12,
            border: isError
              ? "1.5px solid rgba(239,68,68,0.45)"
              : activeWord
              ? "1.5px solid rgba(249,115,22,0.35)"
              : "1.5px solid rgba(255,255,255,0.65)",
            boxShadow: isError
              ? "0 6px 28px -6px rgba(239,68,68,0.22), 0 0 0 1px rgba(255,255,255,0.6) inset"
              : "0 6px 28px -6px rgba(0,0,0,0.10), 0 0 0 1px rgba(255,255,255,0.65) inset",
            pointerEvents: "auto",
            transition: "border 0.2s ease, box-shadow 0.2s ease",
          }}
          animate={shaking ? { x: [-7, 7, -6, 6, -4, 4, 0] } : {}}
          transition={{ duration: 0.38, ease: "easeInOut" }}
        >
          {/* Icon */}
          <div
            style={{
              width: 36, height: 36, borderRadius: 11, flexShrink: 0,
              background: isError
                ? "linear-gradient(135deg, rgba(239,68,68,0.14), rgba(239,68,68,0.07))"
                : activeWord
                ? "linear-gradient(135deg, rgba(249,115,22,0.18), rgba(249,115,22,0.09))"
                : "linear-gradient(135deg, rgba(120,113,108,0.10), rgba(120,113,108,0.05))",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background 0.2s ease",
            }}
          >
            <span style={{ fontSize: 17 }}>
              {isError ? "❌" : activeWord ? "🎯" : "⌨️"}
            </span>
          </div>

          {/* Input */}
          <div style={{ flex: 1, position: "relative" }}>
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={activeWord ? "Keep typing..." : "Type to aim & lock on..."}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: 15,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                fontWeight: 600,
                letterSpacing: "0.03em",
                color: isError ? "#dc2626" : "#1c1009",
                caretColor: isError ? "#dc2626" : "#f97316",
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            {/* Underline */}
            <motion.div
              style={{
                position: "absolute", bottom: -2, left: 0,
                height: 2, borderRadius: 999,
                background: isError
                  ? "linear-gradient(90deg,#ef4444,#dc2626)"
                  : activeWord
                  ? "linear-gradient(90deg,#f97316,#fb923c)"
                  : "rgba(0,0,0,0.08)",
                boxShadow: isError ? "0 0 6px rgba(239,68,68,0.5)" : activeWord ? "0 0 6px rgba(249,115,22,0.45)" : "none",
              }}
              animate={{ width: value.length > 0 ? "100%" : "25%" }}
              transition={{ duration: 0.18 }}
            />
          </div>

          {/* Status dot */}
          <motion.div
            style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0 }}
            animate={{
              background: isError ? "#ef4444" : activeWord ? "#f97316" : "rgba(0,0,0,0.15)",
              boxShadow: isError
                ? "0 0 8px rgba(239,68,68,0.8)"
                : activeWord
                ? "0 0 8px rgba(249,115,22,0.8)"
                : "none",
            }}
            transition={{ duration: 0.15 }}
          />

          {/* Backspace hint on error */}
          <AnimatePresence>
            {isError && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                style={{
                  fontSize: 10, fontWeight: 700, color: "#ef4444",
                  background: "rgba(239,68,68,0.08)",
                  padding: "3px 7px", borderRadius: 6,
                  whiteSpace: "nowrap", flexShrink: 0,
                }}
              >
                ⌫ fix it
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}
