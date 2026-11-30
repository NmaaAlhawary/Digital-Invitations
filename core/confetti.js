/* Confetti burst when the invitation opens. Colours/delay come from INVITE.confetti. */
(function () {
  const cfg = window.INVITE.confetti;
  if (!cfg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = cfg.colors || ['#f4c95d', '#e86f8a', '#6fb3e8', '#8fd18f', '#ffffff'];

  document.addEventListener('invite:opening', () => setTimeout(burst, cfg.delay ?? 600));

  function burst() {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30';
    document.body.append(cv);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
    const ctx = cv.getContext('2d');
    const bits = Array.from({ length: cfg.count || 160 }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const v = (9 + Math.random() * 11) * dpr;
      return {
        x: W / 2, y: H * (cfg.originY ?? 0.55),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: (5 + Math.random() * 6) * dpr, h: (8 + Math.random() * 8) * dpr,
        r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        c: colors[(Math.random() * colors.length) | 0],
        round: Math.random() < 0.3,
      };
    });
    const t0 = performance.now();
    (function frame(t) {
      const life = (t - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, life - 2.6) / 1.2);
      for (const b of bits) {
        b.vy += 0.32 * dpr; b.vx *= 0.985; b.vy *= 0.985;
        b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c;
        if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.w / 2, 0, 7); ctx.fill(); }
        else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.r * 2)));
        ctx.restore();
      }
      if (life < 3.8) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
})();
