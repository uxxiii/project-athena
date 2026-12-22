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
  { fill: "#ef4444", glow: "rgba(239, 68, 68, 0.9)" }, // Ruby Red
  { fill: "#22c55e", glow: "rgba(34, 197, 94, 0.9)" }, // Emerald Green
  { fill: "#facc15", glow: "rgba(250, 204, 21, 0.95)" }, // Warm Gold
  { fill: "#38bdf8", glow: "rgba(56, 189, 248, 0.9)" }, // Frost Blue
];

/**
 * Site-wide Christmas & Winter Theme Overlay:
 * - Scalloped pine garland & twinkling Christmas string lights along the top edge
 * - Gently swaying hanging Christmas ornaments on left & right sides
 * - Subtle Santa's sleigh & reindeer silhouette gliding across the upper sky
 * - Smooth HTML5 canvas with falling snowflakes, glowing snowballs & golden/crimson/emerald starlight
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

    const count = width < 640 ? 58 : 108;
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
            ? 3.8 + Math.random() * 4.5
            : kind === "star"
              ? 2.8 + Math.random() * 3.6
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

  const bulbs = Array.from({ length: 28 }, (_, i) => i);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Falling Snowflakes, Snowballs & Christmas Starlight Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Gliding Santa Sleigh Silhouette across upper sky */}
      <div className="fixed top-24 left-0 w-44 sm:w-56 opacity-20 christmas-sleigh-glide">
        <svg viewBox="0 0 220 56" className="w-full h-auto fill-gold">
          {/* Reindeer 1 */}
          <path d="M178,30 C182,25 188,25 192,28 L196,20 L199,20 L197,26 L204,24 L206,27 L198,32 L198,42 L194,42 L194,35 L184,35 L184,42 L180,42 Z" />
          <circle cx="206" cy="25" r="2" fill="#ef4444" />
          {/* Reindeer 2 */}
          <path d="M138,32 C142,27 148,27 152,30 L156,22 L159,22 L157,28 L164,26 L166,29 L158,34 L158,44 L154,44 L154,37 L144,37 L144,44 L140,44 Z" />
          {/* Reins */}
          <path d="M110,33 Q145,38 182,31" stroke="#dfd3b8" strokeWidth="1" fill="none" />
          {/* Sleigh & Santa */}
          <path d="M62,36 C68,44 102,44 114,34 L118,30 L108,30 L104,36 L74,36 L70,28 L60,28 Z" />
          <path d="M60,44 L114,44 C120,44 124,40 124,36" stroke="#dfd3b8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="86" cy="24" r="5" />
          <path d="M78,34 C78,27 94,27 94,34 Z" />
          <polygon points="82,20 90,20 86,12" fill="#ef4444" />
        </svg>
      </div>

      {/* Top Scalloped Pine Garland & Twinkling Christmas String Lights */}
      <div className="fixed top-0 left-0 right-0 h-10 overflow-hidden">
        <svg
          viewBox="0 0 1200 26"
          preserveAspectRatio="none"
          className="w-full h-5 opacity-75"
        >
          <path
            d="M0,2 Q75,20 150,2 T300,2 T450,2 T600,2 T750,2 T900,2 T1050,2 T1200,2"
            fill="none"
            stroke="#166534"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M0,2 Q75,20 150,2 T300,2 T450,2 T600,2 T750,2 T900,2 T1050,2 T1200,2"
            fill="none"
            stroke="#22c55e"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
        </svg>
        <div className="flex items-start justify-between px-2 sm:px-5 -mt-4">
          {bulbs.map((idx) => {
            const c = LIGHT_COLORS[idx % LIGHT_COLORS.length];
            const delay = `${(idx % 4) * 0.4}s`;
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
                    boxShadow: `0 0 11px 2px ${c.glow}`,
                    animationDelay: delay,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Hanging Swaying Christmas Ornaments (Desktop Sides) */}
      <div className="hidden lg:block fixed top-0 left-5 w-10 origin-top christmas-ornament-sway">
        <svg viewBox="0 0 40 96" className="w-full h-auto drop-shadow-[0_4px_10px_rgba(239,68,68,0.4)]">
          <line x1="20" y1="0" x2="20" y2="48" stroke="#dfd3b8" strokeWidth="1.5" />
          <rect x="15" y="45" width="10" height="6" rx="1" fill="#facc15" />
          <circle cx="20" cy="68" r="16" fill="url(#ornamentRed)" />
          <path d="M10,66 Q20,73 30,66" stroke="#facc15" strokeWidth="2" fill="none" />
          <circle cx="15" cy="61" r="3" fill="#ffffff" opacity="0.45" />
          <defs>
            <radialGradient id="ornamentRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="60%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <div className="hidden lg:block fixed top-0 right-5 w-10 origin-top christmas-ornament-sway-delay">
        <svg viewBox="0 0 40 108" className="w-full h-auto drop-shadow-[0_4px_10px_rgba(34,197,94,0.4)]">
          <line x1="20" y1="0" x2="20" y2="58" stroke="#dfd3b8" strokeWidth="1.5" />
          <rect x="15" y="55" width="10" height="6" rx="1" fill="#facc15" />
          <circle cx="20" cy="78" r="16" fill="url(#ornamentGreen)" />
          <path d="M10,76 Q20,83 30,76" stroke="#facc15" strokeWidth="2" fill="none" />
          <circle cx="15" cy="71" r="3" fill="#ffffff" opacity="0.45" />
          <defs>
            <radialGradient id="ornamentGreen" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="60%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Bottom-Left Snowdrift + Christmas Tree & Gift Box */}
      <svg
        viewBox="0 0 260 110"
        className="fixed bottom-0 left-0 w-36 sm:w-56 h-auto opacity-90 drop-shadow-[0_-2px_10px_rgba(186,230,253,0.3)]"
      >
        <path
          d="M0,110 L0,60 C30,56 52,70 82,80 C112,90 140,84 176,94 C206,102 236,102 260,110 Z"
          fill="url(#snowDriftLeft)"
        />
        <rect x="33" y="70" width="8" height="14" fill="#78350f" />
        <polygon points="37,16 14,48 60,48" fill="#15803d" />
        <polygon points="37,30 10,62 64,62" fill="#166534" />
        <polygon points="37,44 6,75 68,75" fill="#14532d" />
        <polygon
          points="37,7 39,13 45,13 40,17 42,23 37,19 32,23 34,17 29,13 35,13"
          fill="#facc15"
          className="christmas-bulb"
        />
        <circle cx="32" cy="40" r="2.6" fill="#ef4444" className="christmas-bulb" />
        <circle cx="44" cy="46" r="2.6" fill="#facc15" className="christmas-bulb" />
        <circle cx="25" cy="57" r="2.8" fill="#38bdf8" className="christmas-bulb" />
        <circle cx="47" cy="60" r="2.8" fill="#ef4444" className="christmas-bulb" />
        <circle cx="36" cy="68" r="2.8" fill="#facc15" className="christmas-bulb" />
        <rect x="64" y="72" width="18" height="16" rx="1.5" fill="#dc2626" />
        <rect x="71" y="72" width="4" height="16" fill="#facc15" />
        <rect x="64" y="78" width="18" height="3.5" fill="#facc15" />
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
        <path
          d="M260,110 L260,58 C228,56 205,72 176,80 C146,88 116,84 84,94 C52,103 24,102 0,110 Z"
          fill="url(#snowDriftRight)"
        />
        <circle cx="216" cy="76" r="14" fill="#f8fafc" />
        <circle cx="216" cy="56" r="10" fill="#ffffff" />
        <rect x="206" y="63" width="20" height="4.5" rx="2" fill="#dc2626" />
        <rect x="220" y="65" width="4" height="10" rx="1.5" fill="#dc2626" />
        <circle cx="212.5" cy="54" r="1.4" fill="#0f172a" />
        <circle cx="219.5" cy="54" r="1.4" fill="#0f172a" />
        <polygon points="216,56 224,57.5 216,59" fill="#f97316" />
        <polygon points="207,48 225,48 219,33" fill="#dc2626" />
        <rect x="205" y="46.5" width="22" height="4" rx="2" fill="#ffffff" />
        <circle cx="219" cy="32.5" r="3" fill="#ffffff" />
        <rect x="180" y="75" width="17" height="14" rx="1.5" fill="#16a34a" />
        <rect x="186.5" y="75" width="3.5" height="14" fill="#fef08a" />
        <rect x="180" y="80" width="17" height="3" fill="#fef08a" />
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
