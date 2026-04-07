import { motion } from "framer-motion";
import { Bullet } from "@/lib/gameEngine";

interface BulletEffectProps {
  bullet: Bullet;
  onDone: () => void;
}

export default function BulletEffect({ bullet, onDone }: BulletEffectProps) {
  const dx = bullet.toX - bullet.fromX;
  const dy = bullet.toY - bullet.fromY;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const dist  = Math.sqrt(dx * dx + dy * dy);

  return (
    <motion.div
      style={{
        position: "absolute",
        left: `${bullet.fromX * 100}%`,
        top: `${bullet.fromY * 100}%`,
        transformOrigin: "0 50%",
        transform: `rotate(${angle}deg)`,
        width: dist * 100 + "%",
        height: 0,
        zIndex: 30,
        pointerEvents: "none",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 0.38, ease: "easeOut" }}
      onAnimationComplete={onDone}
    >
      {/* Beam trail */}
      <motion.div
        style={{
          position: "absolute",
          top: "-2px",
          left: 0,
          height: 4,
          borderRadius: 9999,
          background: "linear-gradient(90deg, rgba(249,115,22,0) 0%, rgba(249,115,22,0.7) 50%, rgba(255,210,120,1) 100%)",
          boxShadow: "0 0 8px rgba(249,115,22,0.5)",
        }}
        initial={{ width: "0%", opacity: 0 }}
        animate={{ width: "100%", opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.32, ease: "easeOut" }}
      />
      {/* Orb head */}
      <motion.div
        style={{
          position: "absolute",
          top: "50%",
          transform: "translateY(-50%)",
          width: 12,
          height: 12,
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff 0%, #ffd700 40%, #f97316 100%)",
          boxShadow: "0 0 14px 5px rgba(249,115,22,0.65), 0 0 28px 10px rgba(249,115,22,0.3)",
        }}
        initial={{ left: "0%", opacity: 1 }}
        animate={{ left: "95%", opacity: [1, 1, 0] }}
        transition={{ duration: 0.32, ease: "easeOut" }}
      />
    </motion.div>
  );
}

interface ExplosionProps {
  x: number;
  y: number;
  onDone: () => void;
}

export function Explosion({ x, y, onDone }: ExplosionProps) {
  const particles = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const dist  = 40 + Math.random() * 50;
    return {
      id: i,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      color: i % 3 === 0 ? "#f97316" : i % 3 === 1 ? "#fbbf24" : "#fb923c",
      size: 4 + Math.random() * 7,
    };
  });

  return (
    <motion.div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: "translate(-50%, -50%)",
        zIndex: 50,
        pointerEvents: "none",
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      onAnimationComplete={onDone}
    >
      <motion.div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(249,115,22,0.6) 50%, transparent 100%)",
        }}
        initial={{ width: 0, height: 0 }}
        animate={{ width: 72, height: 72, opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: "absolute",
            top: "50%", left: "50%",
            width: p.size, height: p.size,
            borderRadius: "50%",
            background: p.color,
            boxShadow: `0 0 6px ${p.color}90`,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.tx, y: p.ty, opacity: 0, scale: 0 }}
          transition={{ duration: 0.5 + Math.random() * 0.25, ease: "easeOut" }}
        />
      ))}
    </motion.div>
  );
}
