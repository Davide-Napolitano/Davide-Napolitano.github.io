/* A small, dependency-free field of light. The canvas is purely decorative. */
(() => {
  'use strict';

  const canvas = document.getElementById('signal-orb');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const color = '198,255,107';
  let width = 1;
  let height = 1;
  let size = 1;
  let frame = 0;
  let visible = true;
  let disposed = false;
  let lastTime = 0;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;

  // Fibonacci sampling keeps the surface evenly distributed at every angle.
  const particles = Array.from({ length: 1180 }, (_, i) => {
    const y = 1 - (i / 1179) * 2;
    const r = Math.sqrt(1 - y * y);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    return {
      x: Math.cos(angle) * r,
      y,
      z: Math.sin(angle) * r,
      size: i % 23 === 0 ? 1.5 : i % 5 === 0 ? 0.95 : 0.65,
      phase: i * 0.173,
    };
  });

  const paused = () => reducedMotion.matches || document.documentElement.classList.contains('motion-paused');

  function rotate(x, y, z, angleY, angleX) {
    const tx = x * Math.cos(angleY) + z * Math.sin(angleY);
    const tz = -x * Math.sin(angleY) + z * Math.cos(angleY);
    return {
      x: tx,
      y: y * Math.cos(angleX) - tz * Math.sin(angleX),
      z: y * Math.sin(angleX) + tz * Math.cos(angleX),
    };
  }

  function project(point, radius) {
    const perspective = 3.8 / (3.8 - point.z * 0.25);
    return {
      x: width * 0.5 + point.x * radius * perspective,
      y: height * 0.5 + point.y * radius * perspective,
      z: point.z,
      perspective,
    };
  }

  function curve(points, opacity, lineWidth = 0.55) {
    ctx.strokeStyle = `rgba(${color},${opacity})`;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    points.forEach((p, i) => {
      if (!i) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const radius = size * 0.307;
    const time = elapsed * 0.00013;
    const angleY = -0.45 + time + driftX * 0.18;
    const angleX = -0.29 + driftY * 0.12;
    const centerX = width * 0.5;
    const centerY = height * 0.5;

    // The atmosphere is deliberately faint; the wire structure carries the form.
    const atmosphere = ctx.createRadialGradient(centerX, centerY, radius * 0.5, centerX, centerY, radius * 1.37);
    atmosphere.addColorStop(0, `rgba(${color},0.005)`);
    atmosphere.addColorStop(0.68, `rgba(${color},0.018)`);
    atmosphere.addColorStop(0.77, `rgba(${color},0.04)`);
    atmosphere.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = atmosphere;
    ctx.fillRect(0, 0, width, height);

    // Offset orbital tracks act like a fine architectural frame around the core.
    for (let ring = 0; ring < 3; ring++) {
      const path = [];
      const ringRadius = radius * (1.34 + ring * 0.055);
      for (let j = 0; j <= 160; j++) {
        const t = j / 160 * TAU;
        const point = rotate(Math.cos(t), Math.sin(t), 0, 0.45 + ring * 0.1, 1.11 + ring * 0.035);
        // A slight z-axis cant makes the orbit read as a diagonal ribbon.
        const cant = -0.38;
        const x = point.x * Math.cos(cant) - point.y * Math.sin(cant);
        point.y = point.x * Math.sin(cant) + point.y * Math.cos(cant);
        point.x = x;
        path.push(project(point, ringRadius));
      }
      curve(path, ring === 1 ? 0.34 : 0.12, ring === 1 ? 0.75 : 0.5);

      const dotAngle = time * (0.65 + ring * 0.2) + ring * 2.1;
      const dot = rotate(Math.cos(dotAngle), Math.sin(dotAngle), 0, 0.45 + ring * 0.1, 1.11 + ring * 0.035);
      const dx = dot.x * Math.cos(-0.38) - dot.y * Math.sin(-0.38);
      dot.y = dot.x * Math.sin(-0.38) + dot.y * Math.cos(-0.38);
      dot.x = dx;
      const p = project(dot, ringRadius);
      ctx.fillStyle = `rgba(${color},0.85)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, ring === 1 ? 2.4 : 1.45, 0, TAU);
      ctx.fill();
    }

    // Meridians and parallels, with their far halves rendered at lower contrast.
    for (let kind = 0; kind < 2; kind++) {
      const count = kind ? 14 : 20;
      for (let line = 0; line < count; line++) {
        const back = [];
        const front = [];
        const latitude = ((line + 1) / (count + 1)) * Math.PI;
        const longitude = line / count * TAU;
        for (let j = 0; j <= 100; j++) {
          const t = j / 100 * TAU;
          const point = kind
            ? rotate(Math.cos(t) * Math.sin(latitude), Math.cos(latitude), Math.sin(t) * Math.sin(latitude), angleY, angleX)
            : rotate(Math.cos(longitude) * Math.sin(t), Math.cos(t), Math.sin(longitude) * Math.sin(t), angleY, angleX);
          const p = project(point, radius);
          // Put a break between disjoint visible arcs rather than joining them.
          const collection = p.z > 0 ? front : back;
          if (collection.length && collection[collection.length - 1].index !== j - 1) collection.push(null);
          collection.push({ ...p, index: j });
        }
        for (const [segments, opacity] of [[back, 0.045], [front, kind ? 0.23 : 0.15]]) {
          ctx.beginPath();
          let started = false;
          for (const p of segments) {
            if (!p) { started = false; continue; }
            if (started) ctx.lineTo(p.x, p.y);
            else { ctx.moveTo(p.x, p.y); started = true; }
          }
          ctx.strokeStyle = `rgba(${color},${opacity})`;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }
    }

    // A field of softly twinkling surface points provides detail without noise.
    for (const particle of particles) {
      const point = rotate(particle.x, particle.y, particle.z, angleY, angleX);
      const p = project(point, radius);
      const near = (point.z + 1) * 0.5;
      const shimmer = 0.84 + 0.16 * Math.sin(time * 2 + particle.phase);
      const opacity = (0.08 + near * near * 0.77) * shimmer;
      ctx.fillStyle = `rgba(${color},${opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, particle.size * (0.6 + near * 0.55) * Math.max(0.75, size / 600), 0, TAU);
      ctx.fill();
    }

    // Fine ticks on opposite edges bring a little instrument-panel precision.
    ctx.strokeStyle = `rgba(${color},0.24)`;
    ctx.lineWidth = 0.7;
    for (let i = -3; i <= 3; i++) {
      const y = centerY + i * 8;
      const length = i === 0 ? 12 : 5;
      ctx.beginPath();
      ctx.moveTo(centerX - radius * 1.5, y);
      ctx.lineTo(centerX - radius * 1.5 + length, y);
      ctx.moveTo(centerX + radius * 1.5 - length, y);
      ctx.lineTo(centerX + radius * 1.5, y);
      ctx.stroke();
    }
  }

  function tick(timestamp) {
    frame = 0;
    if (disposed || !visible || document.hidden || paused()) return;
    if (lastTime) elapsed += Math.min(timestamp - lastTime, 50);
    lastTime = timestamp;
    driftX += (pointerX - driftX) * 0.035;
    driftY += (pointerY - driftY) * 0.035;
    render();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    if (disposed) return;
    render();
    if (visible && !document.hidden && !paused()) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    size = Math.min(width, height);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    sync();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '60px' });
  intersectionObserver.observe(canvas);
  const mutationObserver = new MutationObserver(sync);
  mutationObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const pointer = (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', pointer, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  window.addEventListener('pagehide', () => {
    disposed = true;
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    mutationObserver.disconnect();
    window.removeEventListener('pointermove', pointer);
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
  }, { once: true });
  resize();
})();
