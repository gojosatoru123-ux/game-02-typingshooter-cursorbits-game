import { motion } from "framer-motion";
import { FeedbackPopup } from "@/lib/gameEngine";

interface Props {
  popup: FeedbackPopup;
  onDone: () => void;
}

export default function FeedbackPopupEl({ popup, onDone }: Props) {
  const isSpecial = popup.text.includes("LEGENDARY") || popup.text.includes("UNSTOPPABLE") || popup.text.includes("JACKPOT");
  const isBonus   = popup.text.includes("BONUS") || popup.text.includes("JACKPOT");

  return (
    <motion.div
      style={{
        position: "absolute",
        left: `${popup.x * 100}%`,
        top:  `${popup.y * 100}%`,
        transform: "translate(-50%, -100%)",
        zIndex: 70,
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
      initial={{ opacity: 0, y: 4, scale: 0.65 }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: [-4, -14, -32, -52],
        scale: isSpecial ? [0.65, 1.18, 1.05, 0.9] : [0.65, 1.08, 1.0, 0.88],
      }}
      transition={{ duration: 1.35, ease: "easeOut", times: [0, 0.1, 0.65, 1] }}
      onAnimationComplete={onDone}
    >
      {isBonus && (
        <motion.div
          style={{
            position: "absolute", inset: -4,
            borderRadius: 99,
            background: "rgba(245,158,11,0.12)",
            filter: "blur(6px)",
          }}
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 0.7, 0] }}
          transition={{ duration: 0.6 }}
        />
      )}
      <span
        style={{
          fontSize: isSpecial ? 17 : 14,
          fontWeight: 900,
          color: popup.color,
          letterSpacing: isSpecial ? "-0.02em" : "-0.01em",
          textShadow: `0 0 18px ${popup.color}70, 0 0 6px ${popup.color}50, 0 2px 4px rgba(0,0,0,0.14)`,
          WebkitTextStroke: isSpecial ? "0.3px rgba(0,0,0,0.08)" : "none",
        }}
      >
        {popup.text}
      </span>
    </motion.div>
  );
}
