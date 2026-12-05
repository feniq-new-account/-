// Deterministic "1 ball vs 50 rings" simulation. Same code in node (tuning, sound events) and in the page (drawing).
// A frame depends only on t: the whole run is precomputed at a fixed step, then sampled.
(function (root) {
  const CX = 540, CY = 1010;                // ring centre on the 1080×1920 frame
  function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

  function simulate(o = {}) {
    const P = Object.assign({
      N: 50, R0: 150, GAP_STEP: 24,          // innermost ring radius on screen, spacing between rings
      BALL: 16, G: 1500,                     // ball radius (px), gravity (px/s²)
      SPIN: 1.1, SPIRAL: 0.32,              // ring spin (rad/s), gap offset per ring (rad) — the gaps make a spiral arm
      GAP0: 0.95, GAP1: 0.62,               // gap width (rad) for the first and the last ring — it gets harder
      KICK: 1.015, VMAX: 1650, VMIN: 900,   // energy per bounce, speed caps
      SHRINK: 0.45,                          // seconds for the rings to close in after a break
      seed: 1, DT: 1 / 600, TMAX: 75, HOLD: 3.5,
    }, o);
    const rnd = mulberry32(P.seed);
    let x = 0, y = -20, vx = 260 + rnd() * 220, vy = -150;   // ball, relative to the centre
    let broken = 0, zoomFrom = 0, zoomT = -9;                 // rings broken so far; zoom animation from → broken
    const events = [], breaks = [];
    const gapW = i => P.GAP0 + (P.GAP1 - P.GAP0) * (i / (P.N - 1));
    const zoomAt = t => { const u = Math.min(1, (t - zoomT) / P.SHRINK); const e = 1 - Math.pow(1 - u, 3); return zoomFrom + (broken - zoomFrom) * e; };
    const radius = (i, t) => P.R0 + (i - zoomAt(t)) * P.GAP_STEP;
    const gapAng = (i, t) => i * P.SPIRAL + t * P.SPIN;
    const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

    const SAMPLE = 1 / 60, samples = [];
    let t = 0, nextS = 0, escapedAt = null, lastBounce = -1, passing = false;
    while (t < P.TMAX) {
      if (t >= nextS) { samples.push([x, y, broken, zoomAt(t)]); nextS += SAMPLE; }
      if (escapedAt !== null && t > escapedAt + P.HOLD) break;
      vy += P.G * P.DT; x += vx * P.DT; y += vy * P.DT;
      if (broken < P.N) {
        const R = radius(broken, t), d = Math.hypot(x, y);
        const ang = Math.atan2(y, x), half = gapW(broken) / 2 - Math.asin(Math.min(1, P.BALL / Math.max(R, 1)));
        const inGap = Math.abs(angDiff(ang, gapAng(broken, t))) < half;
        if (d + P.BALL <= R) passing = false;
        else if (inGap || passing) {
          passing = true;
          if (d - P.BALL > R) {
            // through the gap: the ring shatters, the rest close in
            events.push({ t, type: 'break', ring: broken, ang: gapAng(broken, t) });
            breaks.push(t); passing = false;
            zoomFrom = zoomAt(t); broken++; zoomT = t;
            if (broken === P.N) escapedAt = t;
          }
        } else {
          // reflect on the ring wall (inside), push back, add a touch of energy
          const nx = x / d, ny = y / d, vn = vx * nx + vy * ny;
          if (vn > 0) { vx -= 2 * vn * nx; vy -= 2 * vn * ny; vx *= P.KICK; vy *= P.KICK;
            const sp = Math.hypot(vx, vy), cl = Math.max(P.VMIN, Math.min(P.VMAX, sp)); vx *= cl / sp; vy *= cl / sp;
            if (t - lastBounce > 0.03) { events.push({ t, type: 'bounce', ring: broken, v: Math.min(1, sp / P.VMAX) }); lastBounce = t; } }
          const k = (R - P.BALL) / d; x *= k; y *= k;
        }
      }
      t += P.DT;
    }
    return { P, samples, events, breaks, escapedAt, end: t, CX, CY };
  }

  function sample(run, t) {
    const i = Math.max(0, Math.min(run.samples.length - 1, t * 60));
    const a = Math.floor(i), b = Math.min(run.samples.length - 1, a + 1), f = i - a;
    const A = run.samples[a], B = run.samples[b];
    return { x: A[0] + (B[0] - A[0]) * f, y: A[1] + (B[1] - A[1]) * f, broken: A[2], zoom: A[3] + (B[3] - A[3]) * f };
  }

  const api = { simulate, sample, CX, CY };
  if (typeof module !== 'undefined') module.exports = api; else root.SIM = api;
})(this);
