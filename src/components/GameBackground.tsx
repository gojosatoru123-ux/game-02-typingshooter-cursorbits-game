interface GameBackgroundProps {
  combo: number;
  healthPct: number;
}

export default function GameBackground({ combo, healthPct }: GameBackgroundProps) {
  const danger = healthPct < 0.4;
  const onFire = combo >= 5;
  const legendary = combo >= 10;

  const b1 = legendary
    ? "rgba(168,85,247,0.10)"
    : onFire
    ? "rgba(249,115,22,0.10)"
    : danger
    ? "rgba(239,68,68,0.08)"
    : "rgba(251,191,145,0.13)";

  const b2 = legendary
    ? "rgba(249,115,22,0.08)"
    : onFire
    ? "rgba(251,146,60,0.08)"
    : danger
    ? "rgba(239,68,68,0.05)"
    : "rgba(253,230,138,0.11)";

  const b3 = legendary
    ? "rgba(249,115,22,0.07)"
    : onFire
    ? "rgba(168,85,247,0.06)"
    : "rgba(196,181,253,0.06)";

  const b4 = danger
    ? "rgba(239,68,68,0.04)"
    : "rgba(134,239,172,0.05)";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "5%", left: "10%",
          width: 480, height: 480,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${b1}, transparent 70%)`,
          animation: "floatBlob 14s ease-in-out infinite",
          transition: "background 1.2s ease",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%", right: "8%",
          width: 400, height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${b2}, transparent 70%)`,
          animation: "floatBlob 18s ease-in-out infinite reverse",
          transition: "background 1.2s ease",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "38%", right: "25%",
          width: 280, height: 280,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${b3}, transparent 70%)`,
          animation: "floatBlob 11s ease-in-out infinite 3s",
          transition: "background 1.2s ease",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "65%", left: "30%",
          width: 220, height: 220,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${b4}, transparent 70%)`,
          animation: "floatBlob 16s ease-in-out infinite 6s reverse",
          transition: "background 1.2s ease",
        }}
      />
    </div>
  );
}
