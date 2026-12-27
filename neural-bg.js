/**
 * ============================================================================
 *  AMBIENT NEURAL CANVAS BACKGROUND
 *  Interactive particle mesh with cursor proximity links & click synaptic pulses
 * ============================================================================
 */
(() => {
  const canvas = document.getElementById("neural-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let pulses = [];
  let mouse = { x: -9999, y: -9999, active: false };
  let primaryRGB = "0, 240, 255";
  let secondaryRGB = "0, 255, 157";

  function syncThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    primaryRGB = styles.getPropertyValue("--accent-rgb").trim() || "0, 240, 255";
    secondaryRGB = styles.getPropertyValue("--accent-2-rgb").trim() || "0, 255, 157";
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(82, Math.max(28, Math.floor((width * height) / 21000)));
    particles = [];
    for (let i = 0; i < targetCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.9 + 1.0,
        alt: Math.random() > 0.72
      });
    }
  }

  function spawnPulse(x, y) {
    pulses.push({ x, y, r: 8, maxR: 260, alpha: 0.75 });
    for (const p of particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 190) {
        const force = (1 - dist / 190) * 1.8;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = pulses.length - 1; i >= 0; i--) {
      const ring = pulses[i];
      ring.r += 4.6;
      ring.alpha *= 0.945;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${primaryRGB}, ${ring.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (ring.r >= ring.maxR || ring.alpha < 0.02) {
        pulses.splice(i, 1);
      }
    }

    const linkDist = Math.min(165, Math.max(115, width * 0.11));

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;

        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 0.75) {
          p.vx *= 0.97;
          p.vy *= 0.97;
        }

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const d = Math.hypot(dx, dy);
        if (d < linkDist) {
          const alpha = (1 - d / linkDist) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${primaryRGB}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      if (mouse.active) {
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 185) {
          const alpha = (1 - md / 185) * 0.45;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${secondaryRGB}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.alt
        ? `rgba(${secondaryRGB}, 0.65)`
        : `rgba(${primaryRGB}, 0.58)`;
      ctx.fill();
    }

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });
  window.addEventListener("pointerleave", () => { mouse.active = false; });

  window.addEventListener("click", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (["input", "textarea", "button", "a", "canvas"].includes(tag)) return;
    if (e.target.closest(".terminal-window, .palette-box, .case-drawer, .hud-nav")) return;
    spawnPulse(e.clientX, e.clientY);
  });

  window.NEURAL_BG = {
    syncTheme: syncThemeColors,
    pulseCenter: () => spawnPulse(width * 0.5, height * 0.45),
    burst: () => {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          spawnPulse(width * (0.25 + Math.random() * 0.5), height * (0.25 + Math.random() * 0.5));
        }, i * 160);
      }
    }
  };

  syncThemeColors();
  resize();
  draw();
})();
