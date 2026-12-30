"use client";

import { useEffect, useRef } from "react";

interface BubbleParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  phase: number;
  swingSpeed: number;
  opacity: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rot: number;
  rotSpeed: number;
  color: string;
  opacity: number;
  kind: "star" | "ribbon";
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
}

const MARQUEE_COLORS = [
  { fill: "#dfd3b8", glow: "rgba(223, 211, 184, 0.95)" },
  { fill: "#facc15", glow: "rgba(250, 204, 21, 0.95)" },
  { fill: "#f8fafc", glow: "rgba(248, 250, 252, 0.9)" },
  { fill: "#c084fc", glow: "rgba(192, 132, 252, 0.9)" },
];

const FIREWORK_PALETTES = [
  ["#fef08a", "#facc15", "#dfd3b8", "#ffffff"],
  ["#dfd3b8", "#c084fc", "#e879f9", "#ffffff"],
  ["#fda4af", "#facc15", "#dfd3b8", "#fef9c3"],
];

/**
 * Site-wide New Year 2027 Celebration Overlay:
 * - Rocket-launched HTML5 Canvas fireworks with glowing motion trails & twinkling glitter
 * - Rising champagne bubbles + drifting metallic gold/silver starlight & confetti
 * - 3D beveled metallic star & 2027 medallions, 3D champagne bottle & flutes, 3D 2027 crest
 * - Listens for `athena:launch-fireworks` custom event for interactive salvo bursts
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

    const bubbleCount = width < 640 ? 24 : 44;
    const bubbles: BubbleParticle[] = Array.from({ length: bubbleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.4,
      speedY: 0.5 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      swingSpeed: 0.015 + Math.random() * 0.02,
      opacity: 0.25 + Math.random() * 0.45,
    }));

    const confettiCount = width < 640 ? 26 : 48;
    const confettiColors = ["#dfd3b8", "#facc15", "#f8fafc", "#c084fc", "#fda4af"];
    const confetti: ConfettiParticle[] = Array.from({ length: confettiCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 3 + Math.random() * 3.6,
      speedY: 0.35 + Math.random() * 0.65,
      speedX: (Math.random() - 0.5) * 0.35,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      color: confettiColors[i % confettiColors.length],
      opacity: 0.35 + Math.random() * 0.45,
      kind: i % 3 === 0 ? "star" : "ribbon",
    }));

    const rockets: Rocket[] = [];
    const sparks: FireworkSpark[] = [];

    const explode = (cx: number, cy: number, count = 56) => {
      if (sparks.length > 420) return;
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      // Outer chrysanthemum ring + inner glitter ring
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const isInner = i % 3 === 0;
        const speed = isInner ? 1.2 + Math.random() * 2.0 : 2.6 + Math.random() * 3.6;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: isInner ? 1.4 + Math.random() * 1.4 : 1.8 + Math.random() * 2.0,
          alpha: 1,
          decay: isInner ? 0.014 + Math.random() * 0.01 : 0.01 + Math.random() * 0.01,
          color: palette[i % palette.length],
          twinkle: isInner || Math.random() > 0.55,
          trail: [],
        });
      }
    };

    const launchRocket = (targetX?: number, targetY?: number) => {
      const startX = targetX ? targetX + (Math.random() - 0.5) * 60 : width * (0.15 + Math.random() * 0.7);
      const destY = targetY ?? height * (0.12 + Math.random() * 0.3);
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      rockets.push({
        x: startX,
        y: height + 10,
        targetY: destY,
        vx: targetX ? (targetX - startX) * 0.025 : (Math.random() - 0.5) * 1.2,
        vy: -(8.5 + Math.random() * 3.5),
        color: palette[0],
        trail: [],
      });
    };

    // Opening 2-rocket celebration + ambient interval
    const t1 = window.setTimeout(() => launchRocket(width * 0.28, height * 0.22), 350);
    const t2 = window.setTimeout(() => launchRocket(width * 0.74, height * 0.2), 750);
    const interval = window.setInterval(() => {
      launchRocket();
    }, 3200);

    const handleSalvo = () => {
      [0.2, 0.38, 0.52, 0.68, 0.82].forEach((pos, idx) => {
        window.setTimeout(() => {
          launchRocket(width * pos, height * (0.14 + (idx % 2) * 0.12));
        }, idx * 180);
      });
    };
    window.addEventListener("athena:launch-fireworks", handleSalvo);

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, select, textarea, iframe")) {
        return;
      }
      launchRocket(e.clientX, Math.min(e.clientY, height * 0.65));
    };
    window.addEventListener("click", handleClick);

    const drawStar = (x: number, y: number, r: number, rot: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r * 1.4 : r * 0.42;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Rising champagne bubbles
      for (const b of bubbles) {
        b.phase += b.swingSpeed;
        b.y -= b.speedY;
        b.x += Math.sin(b.phase) * 0.35;
        if (b.y < -10) {
          b.y = height + 10;
          b.x = Math.random() * width;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(223, 211, 184, ${b.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = `rgba(254, 249, 195, ${b.opacity * 0.35})`;
        ctx.fill();
        ctx.restore();
      }

      // Drifting gold & starlight confetti
      for (const c of confetti) {
        c.y += c.speedY;
        c.x += c.speedX;
        c.rot += c.rotSpeed;
        if (c.y > height + 12) {
          c.y = -12;
          c.x = Math.random() * width;
        }
        if (c.x > width + 12) c.x = -12;
        if (c.x < -12) c.x = width + 12;

        if (c.kind === "star") {
          drawStar(c.x, c.y, c.size, c.rot, c.color, c.opacity);
        } else {
          ctx.save();
          ctx.globalAlpha = c.opacity;
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.size / 2, -c.size * 0.3, c.size, c.size * 0.6);
          ctx.restore();
        }
      }

      // Rising firework rockets with trails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(254, 240, 138, ${(t + 1) / r.trail.length * 0.6})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r.x, r.y, width < 640 ? 38 : 58);
          rockets.splice(i, 1);
        }
      }

      // Firework sparks with glowing trails & glitter
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 6) s.trail.shift();

        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.042;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? 0.55 + 0.45 * Math.sin(s.alpha * 38) : 1;
        ctx.save();
        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t++) {
            ctx.lineTo(s.trail[t].x, s.trail[t].y);
          }
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = s.alpha * 0.45 * flicker;
          ctx.lineWidth = s.size * 0.85;
          ctx.stroke();
        }

        ctx.globalAlpha = s.alpha * flicker;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(interval);
      window.removeEventListener("resize", setSize);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("athena:launch-fireworks", handleSalvo);
    };
  }, []);

  const bulbs = Array.from({ length: 28 }, (_, i) => i);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Fireworks, Champagne Bubbles & Gold Confetti Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Top Champagne-Gold Marquee String Lights */}
      <div className="fixed top-0 left-0 right-0 h-9 overflow-hidden">
        <svg
          viewBox="0 0 1200 22"
          preserveAspectRatio="none"
          className="w-full h-4 opacity-60"
        >
          <path
            d="M0,2 Q75,18 150,2 T300,2 T450,2 T600,2 T750,2 T900,2 T1050,2 T1200,2"
            fill="none"
            stroke="#dfd3b8"
            strokeWidth="1.8"
          />
        </svg>
        <div className="flex items-start justify-between px-2 sm:px-5 -mt-3">
          {bulbs.map((idx) => {
            const c = MARQUEE_COLORS[idx % MARQUEE_COLORS.length];
            const delay = `${(idx % 4) * 0.42}s`;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center ${idx % 2 === 1 ? "hidden sm:flex" : "flex"}`}
              >
                <div className="w-[3px] h-[4px] bg-[#dfd3b8]/70" />
                <div
                  className="w-2 h-2.5 rounded-full newyear-twinkle"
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

      {/* Hanging 3D Faceted Starlight & 2027 Metallic Medallions (Desktop Sides) */}
      <div className="hidden lg:block fixed top-0 left-5 w-11 origin-top newyear-ornament-sway">
        <svg viewBox="0 0 44 102" className="w-full h-auto drop-shadow-[0_6px_14px_rgba(250,204,21,0.4)]">
          <defs>
            <linearGradient id="starFacetA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#dfd3b8" />
            </linearGradient>
            <linearGradient id="starFacetB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#713f12" />
            </linearGradient>
          </defs>
          <line x1="22" y1="0" x2="22" y2="46" stroke="#dfd3b8" strokeWidth="1.2" />
          <g className="origin-[22px_62px] newyear-3d-spin">
            <polygon points="22,44 26,58 22,62" fill="url(#starFacetA)" />
            <polygon points="22,44 18,58 22,62" fill="url(#starFacetB)" />
            <polygon points="40,62 26,58 22,62" fill="url(#starFacetA)" />
            <polygon points="40,62 26,66 22,62" fill="url(#starFacetB)" />
            <polygon points="22,80 26,66 22,62" fill="url(#starFacetB)" />
            <polygon points="22,80 18,66 22,62" fill="url(#starFacetA)" />
            <polygon points="4,62 18,58 22,62" fill="url(#starFacetA)" />
            <polygon points="4,62 18,66 22,62" fill="url(#starFacetB)" />
            <circle cx="22" cy="62" r="3" fill="#fef08a" />
          </g>
        </svg>
      </div>

      <div className="hidden lg:block fixed top-0 right-5 w-12 origin-top newyear-ornament-sway-delay">
        <svg viewBox="0 0 48 112" className="w-full h-auto drop-shadow-[0_6px_14px_rgba(223,211,184,0.45)]">
          <defs>
            <linearGradient id="coinRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#dfd3b8" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <line x1="24" y1="0" x2="24" y2="54" stroke="#dfd3b8" strokeWidth="1.2" />
          <g className="origin-[24px_74px] newyear-3d-spin">
            <circle cx="24" cy="74" r="17" fill="#140b24" stroke="url(#coinRim)" strokeWidth="3" />
            <circle cx="24" cy="74" r="13" fill="none" stroke="#facc15" strokeWidth="0.8" strokeDasharray="2 2" />
            <text
              x="24"
              y="77.5"
              textAnchor="middle"
              fill="#fef08a"
              fontSize="9"
              fontWeight="900"
              fontFamily="monospace"
            >
              2027
            </text>
          </g>
        </svg>
      </div>

      {/* Bottom-Right 3D Extruded 2027 Starburst Crest */}
      <svg
        viewBox="0 0 190 120"
        className="fixed bottom-0 right-0 w-32 sm:w-48 h-auto opacity-90 drop-shadow-[0_6px_18px_rgba(250,204,21,0.35)] newyear-3d-float"
      >
        <g transform="translate(122, 64)">
          <ellipse cx="0" cy="0" rx="38" ry="13" fill="none" stroke="rgba(223,211,184,0.5)" strokeWidth="1.3" transform="rotate(-22)" />
          <ellipse cx="0" cy="0" rx="38" ry="13" fill="none" stroke="rgba(250,204,21,0.5)" strokeWidth="1.3" transform="rotate(22)" />
          <line x1="0" y1="-30" x2="0" y2="30" stroke="#dfd3b8" strokeWidth="1.4" opacity="0.7" />
          <line x1="-30" y1="0" x2="30" y2="0" stroke="#dfd3b8" strokeWidth="1.4" opacity="0.7" />
          <circle cx="0" cy="-30" r="2.8" fill="#fef08a" className="newyear-twinkle" />
          <circle cx="30" cy="0" r="2.8" fill="#dfd3b8" className="newyear-twinkle" />
          <circle cx="-30" cy="0" r="2.8" fill="#c084fc" className="newyear-twinkle" />
          <circle cx="0" cy="30" r="2.8" fill="#f8fafc" className="newyear-twinkle" />
          {/* 3D Extruded Back Layer */}
          <circle cx="3" cy="3" r="18" fill="#92400e" />
          <circle cx="0" cy="0" r="18" fill="#140b24" stroke="#fef08a" strokeWidth="2.4" />
          <text
            x="0"
            y="4.5"
            textAnchor="middle"
            fill="#fef08a"
            fontSize="10.5"
            fontWeight="900"
            fontFamily="monospace"
          >
            2027
          </text>
        </g>
      </svg>
    </div>
  );
}
