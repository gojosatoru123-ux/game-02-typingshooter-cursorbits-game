import { useEffect, useRef } from "react";

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; r: number; vx: number; vy: number; alpha: number }[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: 0.2 + Math.random() * 0.4,
      });
    }

    let animId: number;
    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 140, 100, ${p.alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    }

    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Soft gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #fdf8f0 0%, #faf4ec 30%, #f5ede0 60%, #f0e6d8 100%)",
        }}
      />

      {/* Floating color blobs */}
      <div
        className="absolute animate-float-blob"
        style={{
          width: 600,
          height: 600,
          top: "-150px",
          left: "-100px",
          borderRadius: "60% 40% 70% 30% / 50% 60% 40% 70%",
          background: "radial-gradient(circle, rgba(254,215,170,0.35) 0%, rgba(253,186,116,0.15) 60%, transparent 100%)",
          animationDuration: "12s",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute animate-float-blob"
        style={{
          width: 500,
          height: 500,
          bottom: "-100px",
          right: "-100px",
          borderRadius: "40% 60% 30% 70% / 60% 40% 70% 30%",
          background: "radial-gradient(circle, rgba(196,181,253,0.25) 0%, rgba(167,139,250,0.10) 60%, transparent 100%)",
          animationDuration: "15s",
          animationDelay: "-5s",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute animate-float-blob"
        style={{
          width: 400,
          height: 400,
          top: "30%",
          left: "40%",
          borderRadius: "70% 30% 50% 50% / 30% 50% 70% 50%",
          background: "radial-gradient(circle, rgba(134,239,172,0.18) 0%, rgba(74,222,128,0.08) 60%, transparent 100%)",
          animationDuration: "18s",
          animationDelay: "-8s",
          filter: "blur(50px)",
        }}
      />
      <div
        className="absolute animate-float-blob"
        style={{
          width: 350,
          height: 350,
          top: "10%",
          right: "20%",
          borderRadius: "50% 50% 60% 40% / 40% 60% 50% 50%",
          background: "radial-gradient(circle, rgba(253,224,171,0.30) 0%, rgba(251,191,36,0.12) 60%, transparent 100%)",
          animationDuration: "10s",
          animationDelay: "-3s",
          filter: "blur(35px)",
        }}
      />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(180,140,100,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(180,140,100,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Floating particles canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-60" />
    </div>
  );
}
