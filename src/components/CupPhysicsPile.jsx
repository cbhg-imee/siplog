import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import DrinkIcon from './DrinkIcon';

const H = 250;
const MAX = 180;

// Lightweight custom 2D physics: circles with gravity, wall/floor bounce, and iterative pair resolution.
export default function CupPhysicsPile({ drinks, filter, setFilter }) {
  const box = useRef(null);
  const els = useRef([]);
  const [w, setW] = useState(360);
  const [replay, setReplay] = useState(0);
  const shown = drinks.slice(0, MAX);
  const n = shown.length;
  const r = Math.max(11, Math.min(27, Math.sqrt((w * H * 0.45) / (Math.max(n, 1) * Math.PI * 1.15))));

  useEffect(() => {
    const el = box.current;
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = Math.min(45, 1400 / Math.max(n, 1));
    const bodies = shown.map((_, i) => ({ x: r + Math.random() * (w - 2 * r), y: -r * 2, vx: (Math.random() - 0.5) * 2, vy: 0, a: Math.random() * 6 - 3, va: 0, at: i * gap, live: false }));
    let t = 0, raf, calm = 0;
    const draw = () => bodies.forEach((b, i) => { const el = els.current[i]; if (el) el.style.transform = `translate(${b.x - r}px,${b.y - r * 1.1}px) rotate(${b.a}deg)`; });
    const step = (dt) => {
      t += dt;
      let energy = 0, pending = false;
      for (const b of bodies) {
        if (!b.live) { if (t >= b.at) b.live = true; else { pending = true; continue; } }
        b.vy += 0.55; b.x += b.vx; b.y += b.vy; b.a += b.va;
        if (b.x < r) { b.x = r; b.vx *= -0.4; }
        if (b.x > w - r) { b.x = w - r; b.vx *= -0.4; }
        if (b.y > H - r) { b.y = H - r; b.vy *= -0.32; b.vx *= 0.9; b.va = b.vx * 2; if (Math.abs(b.vy) < 0.6) b.vy = 0; }
        b.vx *= 0.995; b.va *= 0.97;
      }
      for (let k = 0; k < 3; k++) for (let i = 0; i < bodies.length; i++) {
        const p = bodies[i]; if (!p.live) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const q = bodies[j]; if (!q.live) continue;
          const dx = q.x - p.x, dy = q.y - p.y, min = r * 1.8, d2 = dx * dx + dy * dy;
          if (d2 < min * min && d2 > 0.0001) {
            const d = Math.sqrt(d2), o = (min - d) / 2, nx = dx / d, ny = dy / d;
            p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
            const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
            if (rv < 0) { const imp = rv * 0.55; p.vx += nx * imp; p.vy += ny * imp; q.vx -= nx * imp; q.vy -= ny * imp; p.va += nx; q.va -= nx; }
          }
        }
      }
      for (const b of bodies) if (b.live) energy += Math.abs(b.vx) + Math.abs(b.vy);
      calm = !pending && energy < bodies.length * 0.35 ? calm + 1 : 0;
    };
    if (reduce) { for (let i = 0; i < 900 && calm < 30; i++) step(16); draw(); return; }
    const loop = () => { step(16); draw(); if (calm < 45) raf = requestAnimationFrame(loop); };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [drinks, w, r, replay]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="card pile-card">
      <div className="row between">
        <div className="seg-control small">
          {['all', 'coffee', 'matcha'].map((f) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>)}
        </div>
        <button className="icon-btn" onClick={() => setReplay((x) => x + 1)} aria-label="Drop the cups again"><RotateCcw size={18} /></button>
      </div>
      <div ref={box} className="pile" style={{ height: H }}>
        {n === 0 && <p className="empty pile-empty">No cups in this period yet.</p>}
        {shown.map((d, i) => (
          <div key={d.id + replay} ref={(el) => (els.current[i] = el)} className="pile-cup" style={{ width: r * 2, transform: `translate(${w / 2}px,-100px)` }}>
            <DrinkIcon drinkType={d.drinkType} temperature={d.temperature} category={d.category} size={r * 2} />
          </div>
        ))}
      </div>
      {drinks.length > MAX && <p className="hint">Showing {MAX} of {drinks.length} cups.</p>}
    </section>
  );
}
