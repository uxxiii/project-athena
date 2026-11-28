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
  kind: "snowball" | "flake";
  rotation: number;
  rotSpeed: number;
}

/**
 * Site-wide Winter Theme Overlay:
 * - Smooth HTML5 canvas with falling snowflakes & glowing snowballs
 * - Soft snowdrift piles collected in the bottom-left & bottom-right corners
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

    const count = width < 640 ? 48 : 88;
    const particles: SnowParticle[] = Array.from({ length: count }, (_, i) => {
      const isFlake = i % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isFlake ? 3.5 + Math.random() * 4.5 : 1.8 + Math.random() * 4.2,
        speedY: isFlake ? 0.45 + Math.random() * 0.75 : 0.65 + Math.random() * 1.45,
        speedX: (Math.random() - 0.5) * 0.35,
        swing: 0.4 + Math.random() * 1.2,
        swingSpeed: 0.008 + Math.random() * 0.018,
        phase: Math.random() * Math.PI * 2,
        opacity: isFlake ? 0.5 + Math.random() * 0.4 : 0.35 + Math.random() * 0.55,
        kind: isFlake ? "flake" : "snowball",
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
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

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Falling Snowflakes & Snowballs Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Subtle Frost Top Edge Shimmer */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-sky-200/40 via-white/75 to-sky-200/40 shadow-[0_0_12px_rgba(186,230,253,0.45)]" />

      {/* Bottom-Left Collected Snowdrift & Snowballs */}
      <svg
        viewBox="0 0 260 72"
        className="fixed bottom-0 left-0 w-44 sm:w-64 h-auto opacity-85 drop-shadow-[0_-2px_10px_rgba(186,230,253,0.35)]"
      >
        <path
          d="M0,72 L0,22 C30,18 52,32 82,42 C112,52 140,46 176,56 C206,64 236,64 260,72 Z"
          fill="url(#snowDriftLeft)"
        />
        <circle cx="30" cy="48" r="8" fill="#f8fafc" opacity="0.95" />
        <circle cx="48" cy="54" r="5.5" fill="#e0f2fe" opacity="0.9" />
        <circle cx="18" cy="58" r="6" fill="#ffffff" opacity="0.9" />
        <defs>
          <linearGradient id="snowDriftLeft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.72" />
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom-Right Collected Snowdrift & Snowballs */}
      <svg
        viewBox="0 0 260 72"
        className="fixed bottom-0 right-0 w-44 sm:w-64 h-auto opacity-85 drop-shadow-[0_-2px_10px_rgba(186,230,253,0.35)]"
      >
        <path
          d="M260,72 L260,20 C228,18 205,34 176,42 C146,50 116,46 84,56 C52,65 24,64 0,72 Z"
          fill="url(#snowDriftRight)"
        />
        <circle cx="228" cy="48" r="8.5" fill="#f8fafc" opacity="0.95" />
        <circle cx="210" cy="55" r="5.5" fill="#e0f2fe" opacity="0.9" />
        <circle cx="242" cy="58" r="5" fill="#ffffff" opacity="0.9" />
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
