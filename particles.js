(() => {
  const canvas = document.querySelector('#cloud');
  const ctx = canvas.getContext('2d');
  const motion = document.querySelector('#motion');
  const change = document.querySelector('#change');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let frame = 0;
  let last = 0;
  let pending = 0;
  let time = 0;
  let blend = 0;
  let clustered = false;
  let scrollState = false;

  // Velocity lives in canvas space. A stroke deposits momentum along the
  // entire segment, including the gap between two fast pointer events.
  const grid = 96;
  const origin = (grid - 1) / 2;
  const cellsPerUnit = 36;
  const centerYRatio = .455;
  const flowX = new Float32Array(grid * grid);
  const flowY = new Float32Array(grid * grid);
  const nextX = new Float32Array(grid * grid);
  const nextY = new Float32Array(grid * grid);
  let pointer = null;
  let flowActive = false;
  function sample(field, x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const k = iy * grid + ix;
    const dx = x - ix;
    const dy = y - iy;
    return (1 - dy) * (field[k] * (1 - dx) + field[k + 1] * dx)
      + dy * (field[k + grid] * (1 - dx) + field[k + grid + 1] * dx);
  }
  function clearFlow() {
    flowActive = false;
    flowX.fill(0);
    flowY.fill(0);
  }
  function stroke(event) {
    if (paused || !visible) return;
    const rect = canvas.getBoundingClientRect();
    const unit = Math.min(rect.width / 2.04, rect.height / 1.49);
    const x = (event.clientX - rect.left - rect.width * .5) / unit;
    const y = (event.clientY - rect.top - rect.height * centerYRatio) / unit;
    const start = pointer;
    pointer = { x, y, at: event.timeStamp };
    if (!start || event.timeStamp - start.at > 180) return;
    const dx = x - start.x;
    const dy = y - start.y;
    const length = Math.hypot(dx, dy);
    if (length < .0001) return;
    const steps = Math.ceil(length / .035);
    const strength = length * 4.5 / steps;
    const vx = dx / length * strength;
    const vy = dy / length * strength;
    const radius = 6;
    for (let n = 1; n <= steps; n++) {
      const cx = origin + (start.x + dx * n / steps) * cellsPerUnit;
      const cy = origin + (start.y + dy * n / steps) * cellsPerUnit;
      const curl = .36 * sin(cx * .27 + cy * .19 + time * 2);
      for (let row = Math.max(1, Math.ceil(cy - radius)); row <= Math.min(grid - 2, cy + radius); row++) {
        for (let col = Math.max(1, Math.ceil(cx - radius)); col <= Math.min(grid - 2, cx + radius); col++) {
          const rx = (col - cx) / radius;
          const ry = (row - cy) / radius;
          const d = rx * rx + ry * ry;
          if (d >= 1) continue;
          const k = row * grid + col;
          const weight = (1 - d) ** 3;
          // The flanks curl back, leaving two rolling eddies behind the tip.
          const turn = (rx * vy - ry * vx) * 6;
          flowX[k] = (flowX[k] + weight * (vx + ry * turn - vy * curl)) / (1 + weight * strength);
          flowY[k] = (flowY[k] + weight * (vy - rx * turn + vx * curl)) / (1 + weight * strength);
        }
      }
    }
    flowActive = true;
  }
  // Trace the velocity backwards to transport each stroke as it fades.
  function advanceFlow(delta) {
    if (!flowActive) return;
    const decay = exp(-delta * 2.15);
    let peak = 0;
    const step = delta * cellsPerUnit * .28;
    for (let row = 1; row < grid - 1; row++) {
      for (let col = 1; col < grid - 1; col++) {
        const k = row * grid + col;
        const x = Math.min(grid - 1.01, Math.max(0, col - flowX[k] * step));
        const y = Math.min(grid - 1.01, Math.max(0, row - flowY[k] * step));
        nextX[k] = sample(flowX, x, y) * decay;
        nextY[k] = sample(flowY, x, y) * decay;
        peak = Math.max(peak, Math.abs(nextX[k]), Math.abs(nextY[k]));
      }
    }
    flowActive = peak > .003;
    flowX.set(nextX);
    flowY.set(nextY);
    if (!flowActive) clearFlow();
  }

  const { sin, cos, exp, sqrt, PI } = Math;
  const maxCount = 9600;
  const step = 1 / 30;
  let count;
  let scale;
  let seed = 622;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const normal = () => sqrt(-2 * Math.log(1 - random())) * cos(2 * PI * random());

  // Each school follows a wandering head. A short history of its 3D path
  // lets the tail follow a bend instead of turning with the whole flock.
  const history = 64;
  const schools = Array.from({ length: 4 }, () => ({
    path: new Float32Array(history * 3),
    turn: 0,
    pitch: 0,
    offset: 0
  }));
  let head = 0;
  let spread = 0;
  function swim(dt) {
    time += dt;
    head = (head + 1) % history;
    const angle = time * .83 + .48 * sin(time * .62);
    spread = .5 + .5 * sin(time * 1.48 - .9 + .65 * sin(time * .53));
    const heading = .27 * sin(time * .56) - .32;
    for (let i = 0; i < schools.length; i++) {
      const school = schools[i];
      // Damped random steering keeps neighbouring grains moving together.
      school.turn += .82 * sqrt(dt) * normal() - school.turn * dt * 1.45;
      school.pitch += .65 * sqrt(dt) * normal() - school.pitch * dt * 1.35;
      school.offset += (school.turn - school.offset) * dt * 2;
      const phase = angle + school.offset + i * (.21 + .53 * spread);
      const orbit = time * 1.36 + i * 1.67;
      const gap = .05 + .18 * spread;
      const x = .455 * sin(phase) + gap * cos(orbit);
      const y = .185 * sin(2 * phase + time * .38) + gap * .83 * sin(orbit) + school.pitch * .12;
      const z = .41 * cos(phase) + .26 * sin(orbit + angle);
      school.path.set([x, y + heading * x, z], 3 * head);
    }
  }

  const grains = [];
  const centers = [[-.51, .1], [.39, -.34], [.27, .35]];
  for (let i = 0; i < maxCount; i++) {
    const [cx, cy] = centers[i % 3];
    const dx = .14 * normal();
    const loose = random() ** 5;
    const width = .036 + .135 * loose;
    const stray = i % 21 === 0;
    grains.push({
      school: schools[i % schools.length],
      lag: Math.floor(random() * (history - 1)),
      routeX: cx + dx, routeY: cy + normal() * .105 - dx * .42, routeZ: normal() * .16,
      x: 0, y: 0, z: 0,
      orbit: random() * 2 * PI,
      rate: 1.1 + random() * .85,
      spread: width * (stray ? 2.1 : 1),
      offset: normal() * width,
      jitter: random(),
      radius: (stray ? 2.3 : .84) + random() ** 2 * 1.7,
      warm: random() < .064,
      sx: 0, sy: 0, vx: 0, vy: 0, alpha: 0, sprite: null
    });
  }

  // Transport grains along the path with different lag and inertia. Local
  // vortices loosen the school in bursts, then the current draws it back.
  function advanceSchool(dt) {
    swim(dt);
    const dispersion = .86 + spread ** 2 * 1.58;
    for (const g of grains) {
      const path = g.school.path;
      const k = (head + history - g.lag) % history * 3;
      const swirl = g.orbit + g.rate * time + g.lag * .07;
      const radius = g.spread * dispersion;
      const follow = 1 - exp(-dt * (3 + g.jitter * 6));
      const dx = path[k] - g.x;
      const dy = path[k + 1] - g.y;
      const dz = path[k + 2] - g.z;
      const roll = .065 * sin(g.x * 11 + g.z * 6 - time * 2);
      const curl = .059 * cos(g.y * 12 - g.z * 7 + time * 1.65);
      g.x += follow * (dx + g.offset * dispersion + radius * sin(swirl) - .39 * dy + curl);
      g.y += follow * (dy + radius * cos(swirl) + .35 * dz + .3 * dx + roll);
      g.z += follow * (dz + radius * sin(swirl * 1.6) - .38 * dy - curl * .55);
    }
  }
  // Start with a populated wake, including when reduced motion is enabled.
  for (let i = 0; i < history; i++) swim(step);
  for (let i = 0; i < 24; i++) advanceSchool(step);
  // Keep the opening composition stable, then let each visit take a new path.
  seed = Math.floor(Math.random() * 4294967296);

  // Cache shaded spheres by size and distance from the focal plane.
  const sprites = new Map();
  function grain(radius, blur, warm) {
    const r = Math.max(1, Math.round(radius));
    const b = Math.round(blur * 2);
    const key = (r * 128 + b) * 2 + Number(warm);
    if (sprites.has(key)) return sprites.get(key);
    const dot = document.createElement('canvas');
    const half = r + Math.ceil(b * .5) + 1;
    dot.width = dot.height = 2 * half;
    const pen = dot.getContext('2d');
    const paint = pen.createRadialGradient(half - r * .37, half - r * .4, 0, half, half, half);
    const edge = r / half;
    const focus = Math.max(0, 1 - b / r);
    paint.addColorStop(0, warm ? '#f8a375' : '#cacabd');
    paint.addColorStop(edge * .58, warm ? '#c05a2d' : '#5b5e56');
    paint.addColorStop(edge * .9, warm ? '#9c431d' : '#30322e');
    paint.addColorStop(edge + (1 - edge) * .6 * focus, warm ? '#953210c0' : '#21241dc0');
    paint.addColorStop(1, warm ? '#9b371300' : '#15161400');
    pen.fillStyle = paint;
    pen.fillRect(0, 0, dot.width, dot.height);
    sprites.set(key, dot);
    return dot;
  }

  // Paint back to front in depth slices so the closest grains occlude the rest.
  const layers = Array.from({ length: 64 }, () => []);
  function draw() {
    const { width, height } = canvas;
    const centerX = width * .5;
    const centerY = height * centerYRatio;
    const sizeScale = Math.max(.97, scale / 367);
    const yaw = .32 * sin(time * .76);
    const cosYaw = cos(yaw);
    const sinYaw = sin(yaw);
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < count; i++) {
      const g = grains[i];
      const depth = (g.z * cosYaw - g.x * sinYaw) * (1 - blend) + g.routeZ * blend;
      const lens = 1 / (1 - .55 * Math.min(.96, depth));
      const px = ((g.x * cosYaw + g.z * sinYaw) * (1 - blend) + g.routeX * blend) * lens;
      const py = (g.y * (1 - blend) + g.routeY * blend) * lens;
      let vx = 0;
      let vy = 0;
      if (flowActive) {
        const gx = px * cellsPerUnit + origin;
        const gy = py * cellsPerUnit + origin;
        if (gx > 0 && gx < grid - 1 && gy > 0 && gy < grid - 1) {
          const drag = .45 * lens * (.72 + .46 * g.jitter);
          vx = sample(flowX, gx, gy) * drag;
          vy = sample(flowY, gx, gy) * drag;
        }
      }
      const sx = centerX + (px + vx) * scale;
      const sy = centerY + (py + vy) * scale;
      const fade = Math.min(1, sx / (width * .13), (width - sx) / (width * .1),
        sy / (height * .14), (height * .91 - sy) / (height * .13));
      if (fade <= 0) continue;
      const warm = g.jitter < blend ? i % 3 === 1 : g.warm;
      const size = g.radius * sizeScale * lens;
      const blur = Math.max(0, Math.abs(depth - .13) - .21);
      const light = .8 + .2 * sin(7 * px - 3 * py + time);
      const alpha = fade * Math.min(1, .84 + depth * .7) * light / (1 + blur * 1.74);
      const sprite = grain(size, blur * size * 1.6, warm);
      const layer = Math.min(63, Math.max(0, Math.floor(32 + depth * 32)));
      g.sx = sx - sprite.width / 2;
      g.sy = sy - sprite.height / 2;
      g.vx = vx;
      g.vy = vy;
      g.alpha = alpha;
      g.sprite = sprite;
      layers[layer].push(g);
    }
    for (const layer of layers) {
      for (const dot of layer) {
        const { sprite, vx, vy } = dot;
        const steps = 1 + Math.floor(Math.min(1, (vx * vx + vy * vy) * 48) * 6);
        ctx.globalAlpha = dot.alpha / sqrt(steps);
        for (let j = 0; j < steps; j++) {
          const trail = .55 * scale * (j + dot.jitter) / steps;
          ctx.drawImage(sprite, dot.sx - vx * trail, dot.sy - vy * trail);
        }
      }
      layer.length = 0;
    }
    ctx.globalAlpha = 1;
  }
  // Keep path history at 30 samples/s even when a frame is late.
  function tick(now) {
    frame = 0;
    pending += Math.min((now - last) / 1000, .1);
    last = now;
    const steps = Math.floor((pending + .0001) / step);
    for (let i = 0; i < steps; i++) {
      advanceSchool(step);
      advanceFlow(step);
    }
    if (steps) {
      const elapsed = steps * step;
      pending -= elapsed;
      blend += (Number(clustered) - blend) * (1 - exp(-elapsed * 4));
      draw();
    }
    if (visible && !paused) frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    pointer = null;
    motion.classList.toggle('play', paused);
    motion.setAttribute('aria-label', paused ? '播放动画' : '暂停动画');
    if (visible && !paused) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function setShape(next) {
    clustered = next;
    change.querySelector('em').textContent = next ? 'Fig. 02' : 'Fig. 01';
    change.querySelector('span').textContent = next ? '聚类分布' : '数据流形';
    if (paused) {
      clearFlow();
      blend = Number(next);
      draw();
    }
  }
  motion.onclick = () => {
    paused = !paused;
    play();
  };
  reduced.onchange = () => {
    paused = reduced.matches;
    play();
  };
  change.onclick = () => setShape(!clustered);
  canvas.onpointerdown = canvas.onpointermove = stroke;
  canvas.onpointerleave = canvas.onpointercancel = () => { pointer = null; };
  function onScroll() {
    const next = window.scrollY > canvas.clientHeight * .32;
    if (next !== scrollState) {
      scrollState = next;
      if (!paused) setShape(next);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(() => {
    const ratio = Math.min(2, Math.max(devicePixelRatio, 1.45), 1350 / canvas.clientWidth);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    count = Math.min(maxCount, Math.round(canvas.width * canvas.height / 88));
    scale = Math.min(canvas.width / 2.04, canvas.height / 1.49);
    onScroll();
    draw();
  }).observe(canvas);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    play();
  }).observe(canvas);
})();
