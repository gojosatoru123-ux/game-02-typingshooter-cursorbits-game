import { motion } from "framer-motion";

interface PauseScreenProps {
  onResume: () => void;
  onQuit: () => void;
}

export default function PauseScreen({ onResume, onQuit }: PauseScreenProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(245,238,228,0.6)", backdropFilter: "blur(16px)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="glass rounded-3xl p-10 max-w-sm w-full mx-6 text-center"
        style={{ boxShadow: "0 32px 64px -12px rgba(0,0,0,0.16), 0 0 0 1px rgba(255,255,255,0.7) inset" }}
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
      >
        <div className="text-5xl mb-4">⏸</div>
        <h2 className="text-3xl font-bold mb-2" style={{ color: "#1c1009", letterSpacing: "-0.03em" }}>
          Paused
        </h2>
        <p className="text-sm mb-8" style={{ color: "#78716c" }}>
          Take a breath. The enemies are waiting.
        </p>

        <div className="space-y-3">
          <motion.button
            onClick={onResume}
            className="w-full py-3.5 rounded-2xl text-white font-semibold"
            style={{
              background: "linear-gradient(135deg, #fb923c 0%, #f97316 100%)",
              boxShadow: "0 6px 20px -4px rgba(249,115,22,0.45)",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            Resume →
          </motion.button>

          <motion.button
            onClick={onQuit}
            className="w-full py-3.5 rounded-2xl font-semibold"
            style={{
              background: "rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#78716c",
            }}
            whileHover={{ scale: 1.02, background: "rgba(0,0,0,0.06)" }}
            whileTap={{ scale: 0.97 }}
          >
            Quit Game
          </motion.button>
        </div>

        <p className="mt-5 text-xs" style={{ color: "#a8a29e" }}>
          Press <kbd style={{ background: "rgba(0,0,0,0.06)", borderRadius: 4, padding: "1px 5px", fontFamily: "monospace" }}>Esc</kbd> to resume
        </p>
      </motion.div>
    </motion.div>
  );
}
