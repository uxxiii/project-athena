"use client";

import { useEffect, useRef } from "react";

interface SnowParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  swing: number;
  swingSpeed: number;
  phase: number;
  opacity: number;
  kind: "snowball" | "flake" | "star";
  rotation: number;
  rotSpeed: number;
  color: string;
}

const LIGHT_COLORS = [
  { fill: "#ef4444", glow: "rgba(239, 68, 68, 0.85)" }, // Ruby Red
  { fill: "#22c55e", glow: "rgba(34, 197, 94, 0.85)" }, // Emerald Green
  { fill: "#facc15", glow: "rgba(250, 204, 21, 0.9)" }, // Warm Gold
  { fill: "#38bdf8", glow: "rgba(56, 189, 248, 0.85)" }, // Frost Blue
];

/**
 * Site-wide Christmas & Winter Theme Overlay:
 * - Twinkling Christmas string lights garland along the top edge
 * - Smooth HTML5 canvas with falling snowflakes, glowing snowballs & golden/crimson starlight sparkles
 * - Festive bottom-left Christmas Tree + Gift & bottom-right Santa-hat Snowman on snowdrifts
 * - Respects prefers-reduced-motion and is 100% pointer-events-none
 */
export function WinterDecor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setSize();
    window.addEventListener("resize", setSize);

    const count = width < 640 ? 52 : 96;
    const starPalette = ["250, 204, 21", "248, 113, 113", "134, 239, 172", "223, 211, 184"];
    const particles: SnowParticle[] = Array.from({ length: count }, (_, i) => {
      const mod = i % 6;
      const kind: SnowParticle["kind"] =
        mod === 0 ? "flake" : mod === 3 ? "star" : "snowball";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === "flake"
            ? 3.6 + Math.random() * 4.5
            : kind === "star"
              ? 2.8 + Math.random() * 3.5
              : 1.8 + Math.random() * 4.0,
        speedY:
          kind === "flake"
            ? 0.45 + Math.random() * 0.75
            : kind === "star"
              ? 0.35 + Math.random() * 0.55
              : 0.65 + Math.random() * 1.4,
        speedX: (Math.random() - 0.5) * 0.35,
        swing: 0.4 + Math.random() * 1.2,
        swingSpeed: 0.008 + Math.random() * 0.018,
        phase: Math.random() * Math.PI * 2,
        opacity:
          kind === "flake"
            ? 0.5 + Math.random() * 0.4
            : kind === "star"
              ? 0.45 + Math.random() * 0.45
              : 0.35 + Math.random() * 0.55,
        kind,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.016,
        color: starPalette[i % starPalette.length],
      };
    });

    const drawSnowflake = (p: SnowParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.strokeStyle = `rgba(235, 246, 255, ${p.opacity})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";

      for (let arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -p.r);
        ctx.moveTo(0, -p.r * 0.55);
        ctx.lineTo(p.r * 0.28, -p.r * 0.78);
        ctx.moveTo(0, -p.r * 0.55);
        ctx.lineTo(-p.r * 0.28, -p.r * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawChristmasStar = (p: SnowParticle) => {
      const pulse = 0.7 + 0.3 * Math.sin(p.phase * 2.2);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = `rgba(${p.color}, ${p.opacity * pulse})`;
      ctx.beginPath();
      const spikes = 4;
      const outer = p.r * 1.45;
      const inner = p.r * 0.45;
      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSnowball = (p: SnowParticle) => {
      const grad = ctx.createRadialGradient(
        p.x - p.r * 0.25,
        p.y - p.r * 0.25,
        p.r * 0.1,
        p.x,
        p.y,
        p.r
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, p.opacity + 0.15)})`);
      grad.addColorStop(0.65, `rgba(219, 238, 255, ${p.opacity * 0.85})`);
      grad.addColorStop(1, "rgba(186, 230, 253, 0)");

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += p.swingSpeed;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * p.swing * 0.35;
        p.rotation += p.rotSpeed;

        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        if (p.kind === "flake") {
          drawSnowflake(p);
        } else if (p.kind === "star") {
          drawChristmasStar(p);
        } else {
          drawSnowball(p);
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", setSize);
    };
  }, []);

  const bulbs = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Falling Snowflakes, Snowballs & Christmas Starlight Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Top Twinkling Christmas String Lights Garland */}
      <div className="fixed top-0 left-0 right-0 h-7 overflow-hidden">
        <div className="h-[2px] w-full bg-gradient-to-r from-red-500/70 via-emerald-400/70 to-amber-300/70" />
        <div className="flex items-start justify-between px-2 sm:px-6 -mt-[1px]">
          {bulbs.map((idx) => {
            const c = LIGHT_COLORS[idx % LIGHT_COLORS.length];
            const delay = `${(idx % 4) * 0.45}s`;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center ${idx % 2 === 1 ? "hidden sm:flex" : "flex"}`}
              >
                <div className="w-[4px] h-[5px] bg-emerald-950 border border-emerald-700/70 rounded-t-xs" />
                <div
                  className="w-2.5 h-3.5 rounded-full christmas-bulb"
                  style={{
                    backgroundColor: c.fill,
                    boxShadow: `0 0 10px 2px ${c.glow}`,
                    animationDelay: delay,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom-Left Snowdrift + Christmas Tree & Gift Box */}
      <svg
        viewBox="0 0 260 110"
        className="fixed bottom-0 left-0 w-36 sm:w-56 h-auto opacity-90 drop-shadow-[0_-2px_10px_rgba(186,230,253,0.3)]"
      >
        {/* Snowdrift */}
        <path
          d="M0,110 L0,60 C30,56 52,70 82,80 C112,90 140,84 176,94 C206,102 236,102 260,110 Z"
          fill="url(#snowDriftLeft)"
        />
        {/* Pine Tree */}
        <rect x="33" y="70" width="8" height="14" fill="#78350f" />
        <polygon points="37,16 14,48 60,48" fill="#15803d" />
        <polygon points="37,30 10,62 64,62" fill="#166534" />
        <polygon points="37,44 6,75 68,75" fill="#14532d" />
        {/* Tree Star */}
        <polygon
          points="37,7 39,13 45,13 40,17 42,23 37,19 32,23 34,17 29,13 35,13"
          fill="#facc15"
        />
        {/* Ornaments */}
        <circle cx="32" cy="40" r="2.6" fill="#ef4444" />
        <circle cx="44" cy="46" r="2.6" fill="#facc15" />
        <circle cx="25" cy="57" r="2.8" fill="#38bdf8" />
        <circle cx="47" cy="60" r="2.8" fill="#ef4444" />
        <circle cx="36" cy="68" r="2.8" fill="#facc15" />
        {/* Gift Box */}
        <rect x="64" y="72" width="18" height="16" rx="1.5" fill="#dc2626" />
        <rect x="71" y="72" width="4" height="16" fill="#facc15" />
        <rect x="64" y="78" width="18" height="3.5" fill="#facc15" />
        {/* Snowballs */}
        <circle cx="16" cy="88" r="7" fill="#f8fafc" opacity="0.95" />
        <circle cx="95" cy="94" r="5" fill="#e0f2fe" opacity="0.9" />
        <defs>
          <linearGradient id="snowDriftLeft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.72" />
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom-Right Snowdrift + Santa-Hat Snowman & Holly */}
      <svg
        viewBox="0 0 260 110"
        className="fixed bottom-0 right-0 w-36 sm:w-56 h-auto opacity-90 drop-shadow-[0_-2px_10px_rgba(186,230,253,0.3)]"
      >
        {/* Snowdrift */}
        <path
          d="M260,110 L260,58 C228,56 205,72 176,80 C146,88 116,84 84,94 C52,103 24,102 0,110 Z"
          fill="url(#snowDriftRight)"
        />
        {/* Snowman Body */}
        <circle cx="216" cy="76" r="14" fill="#f8fafc" />
        <circle cx="216" cy="56" r="10" fill="#ffffff" />
        {/* Scarf */}
        <rect x="206" y="63" width="20" height="4.5" rx="2" fill="#dc2626" />
        <rect x="220" y="65" width="4" height="10" rx="1.5" fill="#dc2626" />
        {/* Eyes & Carrot Nose */}
        <circle cx="212.5" cy="54" r="1.4" fill="#0f172a" />
        <circle cx="219.5" cy="54" r="1.4" fill="#0f172a" />
        <polygon points="216,56 224,57.5 216,59" fill="#f97316" />
        {/* Santa Hat */}
        <polygon points="207,48 225,48 219,33" fill="#dc2626" />
        <rect x="205" y="46.5" width="22" height="4" rx="2" fill="#ffffff" />
        <circle cx="219" cy="32.5" r="3" fill="#ffffff" />
        {/* Emerald Gift Box */}
        <rect x="180" y="75" width="17" height="14" rx="1.5" fill="#16a34a" />
        <rect x="186.5" y="75" width="3.5" height="14" fill="#fef08a" />
        <rect x="180" y="80" width="17" height="3" fill="#fef08a" />
        {/* Snowballs */}
        <circle cx="242" cy="90" r="6" fill="#ffffff" opacity="0.92" />
        <circle cx="164" cy="96" r="5" fill="#e0f2fe" opacity="0.88" />
        <defs>
          <linearGradient id="snowDriftRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.72" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
