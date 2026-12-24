import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { BOARD_SIZE, VisualEffect } from '../game/types';

export interface EffectsCanvasHandle {
  spawn: (effects: VisualEffect[]) => void;
  clear: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rot: number;
  vRot: number;
  shape: 'diamond' | 'square' | 'spark';
}

interface Beam {
  horizontal: boolean;
  index: number;
  color: string;
  thickness: number;
  life: number;
  maxLife: number;
}

interface Shockwave {
  x: number;
  y: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Lightning {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

export const EffectsCanvas = forwardRef<EffectsCanvasHandle>(
  function EffectsCanvas(_, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const beamsRef = useRef<Beam[]>([]);
    const wavesRef = useRef<Shockwave[]>([]);
    const lightningsRef = useRef<Lightning[]>([]);
    const rafRef = useRef<number | null>(null);
    const lastTsRef = useRef<number>(0);

    const startLoop = () => {
      if (rafRef.current !== null) return;
      lastTsRef.current = performance.now();

      const tick = (ts: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTsRef.current) / 1000));
        lastTsRef.current = ts;

        const canvas = canvasRef.current;
        if (!canvas) {
          rafRef.current = null;
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          rafRef.current = null;
          return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w > 0 && h > 0) {
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          // Beams (layered glow instead of slow shadowBlur)
          beamsRef.current = beamsRef.current.filter((b) => {
            b.life -= dt;
            if (b.life <= 0) return false;
            const t = b.life / b.maxLife;
            const cellSize = w / BOARD_SIZE;
            ctx.save();
            const thick = cellSize * 0.42 * b.thickness * t;
            const glowThick = thick * 1.9;
            if (b.horizontal) {
              const cy = (b.index + 0.5) * cellSize;
              ctx.globalAlpha = t * 0.28;
              ctx.fillStyle = b.color;
              ctx.fillRect(0, cy - glowThick / 2, w, glowThick);
              ctx.globalAlpha = t * 0.9;
              ctx.fillRect(0, cy - thick / 2, w, thick);
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, cy - thick * 0.2, w, thick * 0.4);
            } else {
              const cx = (b.index + 0.5) * cellSize;
              ctx.globalAlpha = t * 0.28;
              ctx.fillStyle = b.color;
              ctx.fillRect(cx - glowThick / 2, 0, glowThick, h);
              ctx.globalAlpha = t * 0.9;
              ctx.fillRect(cx - thick / 2, 0, thick, h);
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(cx - thick * 0.2, 0, thick * 0.4, h);
            }
            ctx.restore();
            return true;
          });

          // Shockwaves
          wavesRef.current = wavesRef.current.filter((sw) => {
            sw.life -= dt;
            if (sw.life <= 0) return false;
            const progress = 1 - sw.life / sw.maxLife;
            const ease = 1 - Math.pow(1 - progress, 3);
            const radius = Math.max(4, sw.maxR * ease);
            ctx.save();
            ctx.globalAlpha = (1 - progress) * 0.85;
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = Math.max(1.5, 8 * (1 - progress));
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            return true;
          });

          // Prismatic lightning arcs (layered stroke instead of slow shadowBlur)
          lightningsRef.current = lightningsRef.current.filter((l) => {
            l.life -= dt;
            if (l.life <= 0) return false;
            const t = l.life / l.maxLife;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            const segs = 5;
            for (let i = 1; i < segs; i++) {
              const f = i / segs;
              const jx = (Math.random() - 0.5) * 14;
              const jy = (Math.random() - 0.5) * 14;
              ctx.lineTo(
                l.x1 + (l.x2 - l.x1) * f + jx,
                l.y1 + (l.y2 - l.y1) * f + jy,
              );
            }
            ctx.lineTo(l.x2, l.y2);
            ctx.globalAlpha = t * 0.34;
            ctx.strokeStyle = l.color;
            ctx.lineWidth = 8.5 * t;
            ctx.stroke();
            ctx.globalAlpha = t;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.6 * t;
            ctx.stroke();
            ctx.restore();
            return true;
          });

          // Faceted crystal shard particles
          particlesRef.current = particlesRef.current.filter((p) => {
            p.life -= dt;
            if (p.life <= 0) return false;
            p.vy += 420 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vRot * dt;
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            if (p.shape === 'diamond') {
              ctx.beginPath();
              ctx.moveTo(0, -p.size);
              ctx.lineTo(p.size * 0.72, 0);
              ctx.lineTo(0, p.size);
              ctx.lineTo(-p.size * 0.72, 0);
              ctx.closePath();
              ctx.fill();
            } else if (p.shape === 'square') {
              ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            return true;
          });
        }

        const hasActive =
          particlesRef.current.length > 0 ||
          beamsRef.current.length > 0 ||
          wavesRef.current.length > 0 ||
          lightningsRef.current.length > 0;

        if (hasActive) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    useImperativeHandle(ref, () => ({
      spawn(effects: VisualEffect[]) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;
        const cellW = w / BOARD_SIZE;
        const cellH = h / BOARD_SIZE;

        for (const fx of effects) {
          if (fx.kind === 'burst') {
            const cx = (fx.col + 0.5) * cellW;
            const cy = (fx.row + 0.5) * cellH;
            const count = fx.count ?? 7;
            for (let i = 0; i < count; i++) {
              const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
              const speed = (fx.big ? 160 : 105) * (0.55 + Math.random() * 0.9);
              particlesRef.current.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 65,
                size: (fx.big ? 5.5 : 4.2) * (0.65 + Math.random() * 0.7),
                life: 0.48 + Math.random() * 0.25,
                maxLife: 0.73,
                color: i % 3 === 0 ? '#FFFFFF' : fx.color,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 10,
                shape: i % 3 === 0 ? 'spark' : 'diamond',
              });
            }
          } else if (fx.kind === 'ice-shard') {
            const cx = (fx.col + 0.5) * cellW;
            const cy = (fx.row + 0.5) * cellH;
            for (let i = 0; i < 8; i++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 70 + Math.random() * 110;
              particlesRef.current.push({
                x: cx + (Math.random() - 0.5) * cellW * 0.5,
                y: cy + (Math.random() - 0.5) * cellH * 0.5,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 80,
                size: 3.5 + Math.random() * 3.5,
                life: 0.42 + Math.random() * 0.2,
                maxLife: 0.62,
                color: i % 2 === 0 ? '#E0F2FE' : '#7DD3FC',
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 12,
                shape: 'square',
              });
            }
          } else if (fx.kind === 'beam-h') {
            beamsRef.current.push({
              horizontal: true,
              index: fx.row,
              color: fx.color,
              thickness: fx.thickness ?? 1,
              life: 0.34,
              maxLife: 0.34,
            });
          } else if (fx.kind === 'beam-v') {
            beamsRef.current.push({
              horizontal: false,
              index: fx.col,
              color: fx.color,
              thickness: fx.thickness ?? 1,
              life: 0.34,
              maxLife: 0.34,
            });
          } else if (fx.kind === 'shockwave') {
            wavesRef.current.push({
              x: (fx.col + 0.5) * cellW,
              y: (fx.row + 0.5) * cellH,
              maxR: fx.radiusCells * cellW,
              color: fx.color,
              life: 0.42,
              maxLife: 0.42,
            });
          } else if (fx.kind === 'lightning') {
            lightningsRef.current.push({
              x1: (fx.from.col + 0.5) * cellW,
              y1: (fx.from.row + 0.5) * cellH,
              x2: (fx.to.col + 0.5) * cellW,
              y2: (fx.to.row + 0.5) * cellH,
              color: fx.color,
              life: 0.32,
              maxLife: 0.32,
            });
          }
        }

        const MAX_PARTICLES = 160;
        if (particlesRef.current.length > MAX_PARTICLES) {
          particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
        }

        startLoop();
      },
      clear() {
        particlesRef.current = [];
        beamsRef.current = [];
        wavesRef.current = [];
        lightningsRef.current = [];
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      },
    }));

    useEffect(() => {
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full rounded-[10px]"
        aria-hidden="true"
      />
    );
  },
);
