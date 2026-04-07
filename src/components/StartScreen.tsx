import { motion } from "framer-motion";

interface StartScreenProps {
  onStart: () => void;
  onModes: () => void;
}

export default function StartScreen({ onStart, onModes }: StartScreenProps) {
  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="glass rounded-3xl p-10 max-w-md w-full mx-6 text-center"
        style={{ boxShadow: "0 32px 64px -12px rgba(0,0,0,0.14), 0 0 0 1px rgba(255,255,255,0.72) inset" }}
        initial={{ scale: 0.88, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.1 }}
      >
        {/* Icon */}
        <motion.div
          className="mx-auto mb-5 w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg,#fb923c,#f97316)",
            boxShadow: "0 8px 28px -4px rgba(249,115,22,0.45)",
          }}
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <span style={{ fontSize: 36 }}>⌨️</span>
        </motion.div>

        <motion.h1
          className="text-4xl font-black mb-1"
          style={{ color: "#1c1009", letterSpacing: "-0.04em" }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
        >
          Type & Strike
        </motion.h1>

        <motion.p
          className="text-xs font-semibold mb-5 tracking-widest uppercase"
          style={{ color: "#f97316", letterSpacing: "0.18em" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          Typing Shooter
        </motion.p>

        <motion.p
          className="text-sm leading-relaxed mb-6"
          style={{ color: "#78716c" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
        >
          Cards appear with phrases. Type each one to fire and destroy it before the timer runs out. Build combos for power.
        </motion.p>

        {/* Quick-tip pills */}
        <motion.div
          className="flex flex-wrap gap-2 justify-center mb-7"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {[
            ["⌨️", "Type to aim"],
            ["⚡", "Beat the timer"],
            ["🔥", "Combos score"],
            ["❤️", "5 lives"],
          ].map(([icon, label]) => (
            <div
              key={label}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: "rgba(249,115,22,0.07)", color: "#57534e", border: "1px solid rgba(249,115,22,0.13)" }}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </motion.div>

        <div className="space-y-3">
          <motion.button
            onClick={onStart}
            className="w-full py-4 rounded-2xl text-white font-bold text-base tracking-tight"
            style={{
              background: "linear-gradient(135deg,#fb923c,#f97316)",
              boxShadow: "0 8px 24px -4px rgba(249,115,22,0.48), 0 0 0 1px rgba(255,255,255,0.2) inset",
              letterSpacing: "-0.01em",
            }}
            whileHover={{ scale: 1.02, boxShadow: "0 10px 28px -4px rgba(249,115,22,0.58), 0 0 0 1px rgba(255,255,255,0.2) inset" }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
          >
            Quick Play (Classic) →
          </motion.button>

          <motion.button
            onClick={onModes}
            className="w-full py-3 rounded-2xl font-semibold text-sm"
            style={{
              background: "rgba(0,0,0,0.03)",
              border: "1px solid rgba(0,0,0,0.07)",
              color: "#57534e",
            }}
            whileHover={{ scale: 1.01, background: "rgba(0,0,0,0.05)" }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.58 }}
          >
            ⚡ Choose Mode
          </motion.button>
        </div>

        <motion.p
          className="mt-4 text-xs"
          style={{ color: "#a8a29e" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65 }}
        >
          Press <kbd style={{ background: "rgba(0,0,0,0.06)", borderRadius: 4, padding: "1px 5px", fontFamily: "monospace", fontSize: 10 }}>Esc</kbd> to pause during game
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
