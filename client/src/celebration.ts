type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  circle: boolean;
  alpha: number;
};

const COLORS = ['#91f4fb', '#78dce5', '#82e8ef', '#ffffff', '#f4bd5e', '#397c83'];

export function launchConfettiBurst(origin?: HTMLElement | null) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.scale(dpr, dpr);

  const rect = origin?.getBoundingClientRect();
  const rowRect = origin?.closest('.sheet-problem')?.getBoundingClientRect();
  const originX = rowRect ? rowRect.left + Math.min(rowRect.width * 0.72, rowRect.width - 60) : rect ? rect.left + rect.width / 2 : width / 2;
  const originY = rect ? rect.top + rect.height / 2 : height / 2;

  const particles: Particle[] = Array.from({ length: 34 }, (_, index) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 3.2 + Math.random() * 5.2;
    return {
      x: originX + (Math.random() - 0.5) * 70,
      y: originY + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 5 + Math.random() * 5,
      color: COLORS[index % COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.28,
      circle: index % 3 === 0,
      alpha: 1
    };
  });

  const start = performance.now();
  const duration = 950;

  function frame(now: number) {
    const elapsed = now - start;
    ctx!.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy += 0.22;
      p.rotation += p.vRot;
      p.alpha = Math.max(0, 1 - Math.max(0, elapsed - 380) / (duration - 380));

      ctx!.save();
      ctx!.globalAlpha = p.alpha;
      ctx!.translate(p.x, p.y);
      ctx!.rotate(p.rotation);
      ctx!.fillStyle = p.color;
      if (p.circle) {
        ctx!.beginPath();
        ctx!.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        ctx!.fill();
      } else {
        ctx!.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      }
      ctx!.restore();
    }

    if (elapsed < duration) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(frame);
}
