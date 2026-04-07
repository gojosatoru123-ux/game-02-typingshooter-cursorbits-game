import { motion, AnimatePresence } from "framer-motion";

interface LevelUpOverlayProps {
  level: number;
  visible: boolean;
}

export default function LevelUpOverlay({ level, visible }: LevelUpOverlayProps) {
  const particles = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;
    const dist  = 80 + Math.random() * 80;
    return {
      id: i,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      color: i % 4 === 0 ? "#f97316" : i % 4 === 1 ? "#fbbf24" : i % 4 === 2 ? "#fb923c" : "#a855f7",
      size: 5 + Math.random() * 8,
      delay: Math.random() * 0.15,
    };
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            pointerEvents: "none",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Screen flash */}
          <motion.div
            style={{
              position: "absolute", inset: 0,
              background: "radial-gradient(ellipse at center, rgba(249,115,22,0.12) 0%, transparent 70%)",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.6, times: [0, 0.2, 1] }}
          />

          {/* Main badge */}
          <motion.div
            style={{ textAlign: "center", position: "relative" }}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.15, 1.0], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, times: [0, 0.18, 0.6, 1] }}
          >
            {/* Badge bg */}
            <div
              style={{
                display: "inline-block",
                padding: "24px 48px",
                borderRadius: 28,
                background: "rgba(255,252,248,0.90)",
                backdropFilter: "blur(20px)",
                border: "2px solid rgba(249,115,22,0.35)",
                boxShadow: "0 20px 60px -12px rgba(249,115,22,0.3), 0 0 0 6px rgba(249,115,22,0.08)",
              }}
            >
              <div
                style={{
                  fontSize: 11, fontWeight: 800, color: "#f97316",
                  letterSpacing: "0.25em", marginBottom: 6,
                }}
              >
                LEVEL UP
              </div>
              <div
                style={{
                  fontSize: 88, fontWeight: 900, color: "#1c1009",
                  letterSpacing: "-0.05em", lineHeight: 1,
                }}
              >
                {level}
              </div>
              <div
                style={{
                  fontSize: 12, fontWeight: 600, color: "#a8a29e",
                  letterSpacing: "0.12em", marginTop: 6,
                }}
              >
                KEEP GOING
              </div>
            </div>

            {/* Burst particles */}
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
              {particles.map(p => (
                <motion.div
                  key={p.id}
                  style={{
                    position: "absolute",
                    width: p.size, height: p.size,
                    borderRadius: "50%",
                    background: p.color,
                    boxShadow: `0 0 6px ${p.color}90`,
                    top: "50%", left: "50%",
                    marginTop: -p.size / 2,
                    marginLeft: -p.size / 2,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: p.tx, y: p.ty, opacity: 0, scale: 0 }}
                  transition={{ duration: 0.8, delay: p.delay, ease: "easeOut" }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
