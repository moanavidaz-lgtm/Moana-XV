(() => {
  const canvas = document.getElementById("shimmer-wall");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const DISC_RADIUS = 7.5;
  const GAP = 3.2;
  const STEP = DISC_RADIUS * 2 + GAP;
  const PALETTE = [
    "#23262d", "#3a3f4a", "#565d6b", "#778091",
    "#9ba4b5", "#c2cad8", "#e2e8f2", "#f8fbff"
  ];

  let discs = [];
  let w = 0, h = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    discs = [];
    const cols = Math.ceil(w / STEP) + 1;
    const rows = Math.ceil(h / STEP) + 1;

    for (let r = 0; r < rows; r++) {
      const offsetX = (r % 2) * (STEP * 0.5);
      for (let c = 0; c < cols; c++) {
        discs.push({
          x: c * STEP + offsetX - STEP * 0.5,
          y: r * STEP,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.4,
          flareSeed: Math.random(),
          tintPink: Math.random() < 0.16
        });
      }
    }
  }

  function drawStarFlare(x, y, radius, alpha, tintPink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 3.2);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    glow.addColorStop(0.35, tintPink ? "rgba(255, 60, 172, 0.35)" : "rgba(215, 235, 255, 0.25)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 2; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(-radius * 2.5, 0);
      ctx.lineTo(radius * 2.5, 0);
      ctx.moveTo(0, -radius * 2.5);
      ctx.lineTo(0, radius * 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(time) {
    const t = time * 0.001;
    ctx.fillStyle = "#0b0c10";
    ctx.fillRect(0, 0, w, h);

    const waveX = Math.cos(t * 0.55) * w * 0.45 + w * 0.5;
    const waveY = Math.sin(t * 0.4) * h * 0.35 + h * 0.45;
    const flares = [];

    for (let i = 0; i < discs.length; i++) {
      const d = discs[i];
      const dist = Math.hypot((d.x - waveX) * 0.7, (d.y - waveY) * 1.1);
      const wave = Math.exp(-(dist * dist) / (2 * 240 * 240));
      const shimmer = 0.5 + 0.5 * Math.sin(t * d.speed + d.phase);
      const level = Math.min(1, shimmer * 0.72 + wave * 0.65);

      const idx = Math.min(
        PALETTE.length - 1,
        Math.floor(level * (PALETTE.length - 1))
      );

      // Base metálica de cada lentejuela
      ctx.fillStyle = PALETTE[idx];
      ctx.beginPath();
      ctx.arc(d.x, d.y, DISC_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // Micro-destello individual en CADA lentejuela
      const specAlpha = 0.18 + level * 0.75;
      const specX = d.x - DISC_RADIUS * (0.25 + 0.2 * Math.sin(t * 1.7 + d.phase));
      const specY = d.y - DISC_RADIUS * (0.25 + 0.2 * Math.cos(t * 1.4 + d.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${specAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(specX, specY, DISC_RADIUS * (0.22 + level * 0.22), 0, Math.PI * 2);
      ctx.fill();

      // Destellos de estrella rotativos (subconjunto por frame para no saturar)
      const sparklePulse = 0.5 + 0.5 * Math.sin(t * 3.2 + d.phase * 2.1);
      if (d.flareSeed > 0.965 && sparklePulse > 0.72 && flares.length < 48) {
        flares.push({
          x: d.x,
          y: d.y,
          r: DISC_RADIUS * (0.7 + sparklePulse * 0.55),
          a: (sparklePulse - 0.65) * 2.2,
          tintPink: d.tintPink
        });
      }
    }

    for (const f of flares) {
      drawStarFlare(f.x, f.y, f.r, Math.min(0.9, f.a), f.tintPink);
    }

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(render);
})();