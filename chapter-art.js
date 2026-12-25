'use strict';

// Coordinates are in the same perspective space as the opening NumPy volume.
// Construct the sample data once per chapter, then animate only its geometry.
function createFolioArt(scene, plot, values) {
  const { sin, cos, exp, sqrt, PI, abs, hypot } = Math;
  const turn = 2 * PI;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  const mix = (a, b, u) => a + (b - a) * u;
  const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  // Fixed samples keep an illustration stable as a reader scrolls back to it.
  let seed = 1349;
  function sample() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const normal = () => (sample() + sample() + sample() - 1.5) * 2;
  function cloud(count, sx, sy, sz) {
    return series(count, () => [normal() * sx, normal() * sy, normal() * sz]);
  }
  function segment(a, b, alpha = 0.5, radius = 0.023, pulse = -1) {
    const [x, y, z] = a;
    const dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z;
    const count = Math.ceil(hypot(dx, dy, dz) * 48);
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const light = Math.max(0, 1 - abs(pulse - u) * 9);
      plot(x + u * dx, y + u * dy, z + u * dz, radius + 0.055 * light, alpha + light);
    }
  }
  // A Fibonacci sphere gives the nodes a continuous silhouette at every angle.
  const sphere = series(132, (i) => {
    const y = 1 - (2 * i + 1) / 132,
      r = sqrt(1 - y * y);
    return [r * cos(i * 2.4), y, r * sin(i * 2.4)];
  });
  function node([x, y, z], r, alpha = 0.75) {
    for (const [a, b, c] of sphere) {
      plot(x + r * a, y + r * b, z + r * c, 0.024 + r * 0.08, alpha * (0.6 + 0.4 * c));
    }
    plot(x, y, z, r * 1.8, alpha * 0.55);
    plot(x, y, z, r * 5.4, alpha * 0.076);
  }
  function ring([x, y, z], r, tilt = 0, alpha = 0.72) {
    const n = Math.ceil(280 * r);
    for (let i = 0; i < n; i++) {
      const a = (turn * i) / n;
      plot(x + r * cos(a), y + r * sin(a) * cos(tilt), z + r * sin(a) * sin(tilt), 0.029, alpha);
    }
  }
  function surface(nx, nz, fn) {
    for (let i = 0; i <= nx; i++) {
      for (let j = 0; j <= nz; j++) fn((2 * i) / nx - 1, (2 * j) / nz - 1);
    }
  }
  function tree(x, y, scale, t, depth) {
    const draw = (p, level) => {
      node(p, (level === depth ? 0.105 : 0.145) * scale);
      if (level === depth) return;
      for (const side of [-1, 1]) {
        const q = [p[0] + (side * scale * 0.99) / 2 ** level, p[1] + scale * 0.68, side * 0.23];
        segment(p, q, 0.65, 0.037, t - level);
        draw(q, level + 1);
      }
    };
    draw([x, y, 0], 0);
  }

  const scenes = {
    // The six parts of the syllabus open into a stack of indexed pages.
    tutorials() {
      const selected = values[0];
      return (t) => {
        const sweep = (t * 0.72 + 1) % 7;
        for (let i = 0; i < 6; i++) {
          const focus = selected < 0 ? exp(-2 * (sweep - i - 0.5) ** 2) : Number(i === selected);
          const v = (i - 2.5) * 0.34 - 0.21 * focus;
          surface(58, 23, (x, z) => {
            const edge = abs(x) === 1 || abs(z) === 1;
            const curl = sin(2.05 * x + 1.2 * z + t * 0.68 + i * 0.43);
            plot(
              1.33 * x - z * 0.51,
              v + x * 0.27 + z * 0.23 + curl * (0.13 + 0.12 * focus),
              z * 0.81 + focus * 0.16,
              edge ? 0.039 : 0.025,
              (edge ? 0.49 : 0.24) + 0.5 * focus
            );
          });
        }
      };
    },

    // Code flows into the two strokes of a terminal prompt, then down the cursor.
    labs() {
      const prompt = [];
      for (const [a, b] of [
        [
          [-1.38, -0.94],
          [-0.26, 0]
        ],
        [
          [-0.26, 0],
          [-1.38, 0.94]
        ],
        [
          [0.02, 0.93],
          [1.49, 0.93]
        ]
      ]) {
        surface(57, 7, (u, v) => {
          const x = mix(a[0], b[0], (u + 1) / 2);
          const y = mix(a[1], b[1], (u + 1) / 2);
          prompt.push([
            x - v * (b[1] - a[1]) * 0.088,
            y + v * (b[0] - a[0]) * 0.088,
            0.23 * cos((v * PI) / 2)
          ]);
        });
      }
      return (t) => {
        const yaw = 0.15 + 0.33 * sin(0.83 * t);
        for (const [x, y, z] of prompt) {
          const glow = exp(-6 * (x - 1.55 * sin(t * 1.7)) ** 2);
          for (const side of [-1, 1]) {
            plot(
              x * cos(yaw) + side * z * sin(yaw),
              y - 0.13 * x - 0.055,
              side * z * cos(yaw) - x * sin(yaw),
              0.032 + 0.018 * glow,
              0.48 + 0.32 * glow
            );
          }
        }
        for (let k = 0; k < 20; k++) {
          const y = k * 0.117 - 1.27;
          for (let j = 0; j < 160; j++) {
            const x = ((j / 160 + t * 0.23 + k * 0.37) % 1) * 3.78 - 1.89;
            const amp = 0.5 + 0.5 * sin(k * 2.5 + x * 4 - t * 4);
            plot(
              x,
              y - x * 0.13 + 0.08 * cos(2 * x + t + k * 0.28),
              -0.54,
              0.018 + 0.024 * amp,
              0.14 + 0.41 * amp
            );
          }
        }
      };
    },

    // Three project tracks approach a shared corner and lock into an assembly.
    projects() {
      const blocks = [
        [-0.51, 0.53, -0.51],
        [0.51, 0.53, -0.51],
        [-0.51, -0.49, -0.51],
        [-0.51, 0.53, 0.51]
      ];
      return (t) => {
        const yaw = 0.68 + 0.14 * sin(t * 0.6);
        const gap = 0.12 + 0.43 * ease(0.5 - 0.5 * cos(1.32 * t));
        blocks.forEach(([x, y, z], i) => {
          const shift = i === 0 ? 0 : gap;
          const dx = x + (i === 1 ? shift : 0),
            dy = y - (i === 2 ? shift : 0),
            dz = z + (i === 3 ? shift : 0);
          function face(a, b, c, edge) {
            const X = dx + a * 0.47,
              Y = dy + b * 0.47,
              Z = dz + c * 0.47;
            const depth = Z * cos(yaw) - X * sin(yaw);
            const light = exp(-10 * (Y - sin(t * 1.85)) ** 2);
            plot(
              X * cos(yaw) + Z * sin(yaw),
              Y * 0.91 - depth * 0.42 + 0.05,
              depth * 0.91 + Y * 0.42,
              edge ? 0.04 : 0.029,
              (edge ? 0.75 : 0.36) + 0.42 * light
            );
          }
          surface(20, 20, (a, b) => {
            const edge = abs(a) === 1 || abs(b) === 1;
            face(a, b, 1, edge);
            face(-1, a, b, edge);
            face(a, -1, b, edge);
          });
        });
      };
    },

    // Radial ripples follow an incoming answer all the way to the centre.
    quiz() {
      return (t) => {
        const hit = (t * 0.47 + 0.29) % 1;
        const tilt = 0.51 + 0.16 * sin(t * 0.68);
        for (let k = 1; k <= 48; k++) {
          const r = k * 0.028;
          const glow = exp(-120 * (r - 1.7 * hit) ** 2);
          const n = Math.ceil(188 * r);
          for (let i = 0; i < n; i++) {
            const a = (turn * i) / n;
            const x = r * cos(a),
              y = r * sin(a);
            const z = 0.09 * cos(4 * a + 2 * t) * r + 0.18 * glow;
            plot(
              x * cos(tilt) + z * sin(tilt),
              y,
              -x * sin(tilt) + z * cos(tilt),
              0.027 + 0.023 * glow,
              k % 9 === 0 ? 0.92 : 0.28 + 0.59 * glow
            );
          }
        }
        node([0, 0, 0], 0.145 + 0.071 * exp(-14 * hit));
        const tip = [1.51 * (1 - hit), -1.03 * (1 - hit), 0.68 * (1 - hit)];
        segment([1.52, -1.05, 0.68], tip, 0.71, 0.032);
        node(tip, 0.072);
      };
    },

    // A deck fans out and the top card rotates between recall and reveal.
    cards() {
      const back = values[0];
      return (t) => {
        const rotation =
          (back ? PI : 0) + PI * ease(((t % 6) - 2.45) / 0.95) - PI * ease(((t % 6) - 4.8) / 0.93);
        for (let k = 3; k >= 0; k--) {
          const angle = -0.19 + 0.21 * k + 0.072 * sin(t * 0.68 + k);
          const flip = k === 0 ? rotation - 0.4 : -0.4;
          const C = cos(angle),
            S = sin(angle);
          function paper(x, y, r, alpha) {
            const X = x * cos(flip);
            plot(
              X * C - y * S + (k - 1.5) * 0.32,
              X * S + y * C - 0.06 * k + 0.13,
              -x * sin(flip) - k * 0.26,
              r,
              alpha
            );
          }
          surface(34, 46, (a, b) => {
            const edge = abs(a) === 1 || abs(b) === 1;
            const x = 0.77 * a,
              y = 1.045 * b;
            const light = exp(-20 * (y - 0.9 * sin(t * 1.2 + k)) ** 2);
            paper(x, y, edge ? 0.047 : 0.026, (edge ? 0.9 : 0.26 + light * 0.34) / (1 + k * 0.16));
          });
          for (let row = 0; row < 5; row++) {
            const count = row === 4 ? 28 : 52;
            for (let i = 0; i < count; i++) paper(-0.53 + i * 0.02, -0.26 + row * 0.19, 0.039, 0.83);
          }
          for (let i = 0; i < 116; i++)
            paper(0.11 * cos(i * 0.055) - 0.42, 0.11 * sin(i * 0.055) - 0.67, 0.034, 0.8);
        }
      };
    },

    // Look up a summation: one scan line lights the corresponding terms.
    cheatsheet() {
      const corners = [
        [0.98, -0.78],
        [0.98, -1.16],
        [-1.01, -1.16],
        [-0.03, 0],
        [-1.01, 1.16],
        [0.98, 1.16],
        [0.98, 0.78]
      ];
      return (t) => {
        const angle = 0.44 * sin(0.72 * t + .54);
        const scan = 1.23 * sin(1.24 * t + .7);
        for (let i = 1; i < corners.length; i++) {
          const [x, y] = corners[i - 1],
            [u, v] = corners[i];
          const length = hypot(u - x, v - y);
          surface(Math.ceil(length * 29), 9, (a, b) => {
            const X = mix(x, u, (a + 1) * 0.5),
              Y = mix(y, v, (a + 1) * 0.5);
            const glow = exp(-50 * (Y - scan) ** 2);
            plot(
              X * cos(angle) + b * 0.38 * sin(angle),
              Y - X * 0.1,
              b * 0.38 * cos(angle) - X * sin(angle),
              0.036 + 0.017 * glow,
              0.61 + 0.36 * glow
            );
          });
        }
        for (let j = -7; j <= 7; j++) {
          segment(
            [-1.56, j * 0.185, -0.64],
            [1.56, j * 0.185, -0.64],
            0.18,
            0.024,
            (t * 0.31 + j * 0.077 + 2) % 1
          );
        }
        segment([-1.56, scan, 0.42], [1.56, scan, 0.42], 0.76, 0.028, (t * 0.62) % 1);
      };
    },

    // Each ray records one chapter. The brighter length follows actual mastery.
    progress() {
      const samples = cloud(1980, 0.42, 0.42, 0.42).filter(([x, y, z]) => hypot(x, y, z) < 0.68);
      return (t) => {
        for (const [x, y, z] of samples) {
          const phi = t * 0.3;
          plot(x * cos(phi) - z * sin(phi), y, x * sin(phi) + z * cos(phi), 0.047, 0.59);
        }
        for (let i = 0; i < values.length; i++) {
          const a = (turn * i) / values.length - PI / 2;
          const light = exp(-56 * (1 - cos(a - t * 0.8)));
          for (let j = -4; j <= 4; j++) {
            const b = a + j * 0.013;
            for (let k = 0; k <= 29; k++) {
              const r = 0.86 + k * 0.015;
              const value = k < values[i] * 0.3;
              plot(r * cos(b), r * sin(b), j * 0.015, 0.034, value ? 0.82 + light * 0.24 : 0.145);
            }
          }
          plot(0.74 * cos(a), 0.74 * sin(a), 0, 0.057, 0.73 + light);
        }
        ring([0, 0, 0], 1.43);
        ring([0, 0, 0], 1.47, 0, 0.32);
        node([1.43 * cos(t * 0.8), 1.43 * sin(t * 0.8), 0], 0.049);
      };
    },


    // 02 · A negative gradient follows the slope of a quadratic bowl.
    t19() {
      return (t) => {
        const a = 0.47 * t;
        const loss = (x, z) => 0.88 - 0.63 * (x * x + z * z) + 0.29 * x * z;
        function project(x, z, r, b) {
          plot(
            x * cos(a) + z * sin(a),
            loss(x, z) + 0.22 * (z * cos(a) - x * sin(a)),
            0.59 * (z * cos(a) - x * sin(a)),
            r,
            b
          );
        }
        for (let i = 1; i <= 42; i++) {
          const r = i / 26;
          for (let j = 0; j < 190; j++) {
            const u = (turn * j) / 190;
            project(r * cos(u), r * sin(u), 0.026, i % 6 ? 0.42 : 0.94);
          }
        }
        for (let i = 0; i < 140; i++) {
          const u = ((t * 0.24) % 1) - i / 360;
          if (u < 0) break;
          const r = 1.55 * (1 - ease(u));
          project(r * cos(0.18 + u), r * sin(0.18 + u), i ? 0.05 : 0.16, 1 - i / 160);
        }
      };
    },

    // 03 · Labelled examples, a learned boundary and a moving test sample.
    t01() {
      const data = cloud(1850, 0.54, 0.32, 0.38);
      return (t) => {
        const boundary = (x) => 0.36 * sin(1.9 * x + 0.32 * sin(t));
        for (const [x, y, z] of data) {
          const side = x > 0 ? 1 : -1;
          const u = x * 0.94 + side * 0.44;
          const v = boundary(u) + side * (0.13 + abs(y) * 1.25);
          plot(u, v, z, 0.043, side > 0 ? 0.7 : 0.46);
        }
        surface(142, 22, (x, z) => plot(1.82 * x, boundary(1.82 * x) + z * 0.08, z * 0.58, 0.023, 0.67));
        const x = 1.15 * cos(t * 0.73),
          y = 0.75 * sin(t * 0.73);
        node([x, y, 0.46], 0.13);
        ring([x, y, 0.46], 0.24 + 0.035 * cos(3 * t));
      };
    },

    // 04 · Least squares and the individual residuals.
    t02() {
      const data = cloud(255, 0.72, 0.36, 0.21).filter(([x]) => abs(x) < 1.63);
      const slope =
        data.reduce((s, [x, y]) => s + x * (y - 0.52 * x), 0) / data.reduce((s, [x]) => s + x * x, 0);
      return (t) => {
        const m = mix(slope, 0.24, (0.5 + 0.5 * cos(t * 1.14)) ** 3);
        for (const [x, y, z] of data) {
          const v = y - 0.52 * x;
          segment([x, v, z], [x, m * x, 0], 0.23, 0.022);
          plot(x, v, z, 0.072, 0.9);
        }
        surface(176, 13, (x, z) => plot(1.82 * x, 1.82 * x * m + 0.035 * z, 0.06 * z, 0.032, 0.76));
        node([1.56 * sin(t), 1.56 * sin(t) * m, 0], 0.076);
      };
    },

    // 05 · Conditional densities. The boundary sits at equal weighted density.
    t03() {
      return (t) => {
        const shift = 0.41 * sin(t * 0.8);
        for (const side of [-1, 1]) {
          surface(123, 34, (x, z) => {
            const d = 1.85 * x - side * 0.65;
            const bell = exp(-1.65 * d * d + side * shift);
            plot(
              1.85 * x,
              0.77 - 1.49 * bell + 0.34 * z,
              z * 0.72,
              0.028,
              0.47 + 0.25 * cos(4 * z + side * t)
            );
          });
        }
        const threshold = -shift / (2 * 1.65 * 0.65);
        surface(72, 8, (y, z) => plot(threshold, y * 1.24, z * 0.49, 0.026, 0.72));
        node([threshold, 0.77 - 1.49 * exp(-1.65 * (threshold - 0.65) ** 2 + shift), 0], 0.086);
      };
    },

    // 06 · Distances and the five closest samples change with the query.
    t04() {
      const data = cloud(225, 0.97, 0.83, 0.28).filter(([x, y]) => hypot(x / 1.74, y / 1.36) < 1);
      return (t) => {
        const query = [0.95 * sin(0.86 * t), 0.7 * cos(1.24 * t), 0];
        const ranked = data
          .map((point) => ({ point, d: hypot(point[0] - query[0], point[1] - query[1], point[2]) }))
          .sort((a, b) => a.d - b.d);
        const radius = ranked[4].d;
        for (let i = 0; i < ranked.length; i++) {
          const { point } = ranked[i];
          plot(...point, i < 5 ? 0.149 : 0.083, i < 5 ? 1 : 0.63);
          if (i < 5) segment(query, point, 0.75, 0.029, (t * 0.91) % 1);
        }
        for (let i = 0; i < 11; i++) ring(query, radius, (i * PI) / 11, i ? 0.32 : 0.96);
        node(query, 0.087);
      };
    },

    // 07 · A different fifth of the same sample matrix is held out in each round.
    t05() {
      return (t) => {
        const phase = t * 0.76;
        for (let k = 0; k < 5; k++) {
          const lift = clamp(1 - abs(((phase + 7.5 - k) % 5) - 2.5) * 1.32);
          surface(10, 36, (x, y) => {
            const u = (k - 2) * 0.705 + 0.292 * x;
            plot(
              u + 0.055 * y,
              0.76 * y + 0.32 - lift * 0.69 + 0.15 * u,
              0.17 * y + 0.42 * lift,
              0.051 + 0.019 * lift,
              0.4 + 0.57 * lift
            );
          });
        }
      };
    },

    // 08 · The sigmoid compresses a continuum of scores into probabilities.
    t06() {
      return (t) => {
        const slope = 4.2 + 1.55 * sin(t * 0.8);
        const logistic = (x) => 1.12 - 2.24 / (1 + exp(-slope * x));
        surface(156, 35, (x, z) => {
          const y = logistic(x * 1.8);
          plot(x * 1.8, y + z * 0.24, z * 0.72, 0.029, 0.51 + 0.32 * cos(4 * z - t));
        });
        for (const h of [-1.12, 1.12]) segment([-1.87, h, 0], [1.87, h, 0], 0.43);
        const x = 1.51 * sin(t * 0.72);
        segment([x, 1.15, 0], [x, logistic(x), 0], 0.76, 0.032);
        node([x, logistic(x), 0], 0.09);
      };
    },

    // 09 · Mean displacement and scatter vary independently around the target.
    t10() {
      const data = cloud(900, 1, 1, 0.45);
      return (t) => {
        for (let i = 1; i <= 6; i++) ring([0, 0, 0], i * 0.236, 0.36, 0.6);
        const bias = 0.69 * sin(t * 0.7),
          spread = 0.21 + 0.145 * cos(t);
        for (const [x, y, z] of data) plot(bias + spread * x, spread * y, spread * z, 0.048, 0.68);
        segment([0, 0, 0], [bias, 0, 0], 1, 0.04);
        node([bias, 0, 0], 0.074);
      };
    },

    // 10 · Lloyd steps. Points stay put while assignments and means change.
    t07() {
      const data = cloud(860, 0.34, 0.33, 0.12).map(([x, y, z], i) => {
        const a = (turn * i) / 3 - 0.43;
        return [x + 1.07 * cos(a), y + 0.92 * sin(a), z];
      });
      const steps = [];
      let centers = [
        [-0.25, 0.85, 0],
        [0.32, 0.66, 0],
        [1.32, 0.18, 0]
      ];
      for (let step = 0; step < 6; step++) {
        const groups = centers.map(() => []);
        for (const p of data) {
          const distances = centers.map((c) => hypot(p[0] - c[0], p[1] - c[1]));
          groups[distances.indexOf(Math.min(...distances))].push(p);
        }
        const means = groups.map((g) => [0, 1, 2].map((j) => g.reduce((s, p) => s + p[j], 0) / g.length));
        steps.push({ centers, groups, means });
        centers = means;
      }
      return (t) => {
        const u = (t * 1.3) % 7;
        const { centers, groups, means } = steps[Math.min(5, Math.floor(u))];
        groups.forEach((g, i) => {
          const c = centers[i].map((v, j) => mix(v, means[i][j], ease(u % 1)));
          for (const p of g) {
            segment(p, c, 0.18, 0.021);
            plot(...p, 0.054, 0.79);
          }
          node(c, 0.091);
          ring(c, 0.156 + 0.022 * cos(4 * t));
        });
      };
    },

    // 11 · Orthogonal projection onto the axis of largest variance.
    t16() {
      const cloud3d = cloud(1850, 0.77, 0.39, 0.36);
      return (t) => {
        const spread = 0.5 + 0.49 * cos(t * 1.18);
        segment([-1.75, 0.91, 0], [1.75, -0.91, 0], 1, 0.044);
        for (let i = 0; i < cloud3d.length; i++) {
          const [x, y, z] = cloud3d[i];
          const a = 0.89 * x,
            b = -0.46 * x;
          const p = [a + 0.46 * y * spread, b + 0.89 * y * spread, z * spread];
          if (i % 9 === 0) segment(p, [a, b, 0], 0.32, 0.017);
          plot(...p, 0.044, 0.68);
        }
      };
    },

    t14() {
      return (t) => tree(0, -1.21, 1.12, t % 4, 3);
    },

    // 13 · Three predictors send their votes to a common output.
    t15() {
      return (t) => {
        const output = [0, 1, 0];
        for (let i = -1; i <= 1; i++) {
          const root = [i * 1.18, -0.25, 0];
          tree(root[0], -1.19, 0.56, (t + i + 1) % 3, 2);
          segment(root, output, 0.7, 0.036, (t + i * 0.24 + 2) % 2);
        }
        node(output, 0.24 + 0.05 * sin(t * 4));
        ring(output, 0.35, 1.25);
      };
    },

    // 14 · The closest examples touch the two supporting planes.
    t25() {
      const data = cloud(1250, 0.57, 0.46, 0.38);
      return (t) => {
        const slope = -0.39 + 0.095 * sin(t * 0.55);
        for (const [x, y, z] of data) {
          const side = y > 0 ? 1 : -1;
          plot(x, slope * x + side * (0.41 + abs(y)), z, 0.046, 0.67);
        }
        for (const bias of [-0.41, 0, 0.41]) {
          surface(105, 14, (x, z) =>
            plot(1.57 * x, slope * 1.57 * x + bias, z * 0.68, 0.026, bias ? 0.32 : 0.83)
          );
        }
        for (let i = -2; i <= 2; i++) {
          const x = i * 0.51;
          const y = slope * x + (i % 2 ? 0.41 : -0.41);
          ring([x, y, 0], 0.09);
          plot(x, y, 0, 0.106, 1);
        }
      };
    },

    // 15 · Activations go forward and the error signal travels back.
    t08() {
      const layers = [4, 6, 5, 3].map((n, i) =>
        series(n, (j) => [(i - 1.5) * 0.94, (j - (n - 1) / 2) * 0.431, 0.24 * cos(j * 1.3)])
      );
      return (t) => {
        const signal = 1.5 - 1.6 * cos(1.38 * t + 0.82);
        layers.forEach((layer, k) => {
          for (const p of layer) {
            if (k > 0) for (const q of layers[k - 1]) segment(q, p, 0.41, 0.025, signal - k + 1);
            node(p, 0.087 + 0.05 * exp(-15 * (signal - k) ** 2));
          }
        });
      };
    },

    // 16 · A tensor, a fork in the computation graph and the backward pass.
    t20() {
      const vertices = [
        [-1.39, 0, 0],
        [-0.61, -0.79, 0.1],
        [-0.61, 0.79, -0.1],
        [0.51, 0, 0.25],
        [1.46, 0, 0]
      ];
      const edges = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4]
      ];
      return (t) => {
        const pass = 1.5 - 1.5 * cos(t * 1.37);
        for (const [i, j] of edges)
          segment(vertices[i], vertices[j], 0.65, 0.04, pass - [0, 1, 1, 2, 3][i]);
        vertices.forEach(([x, y, z], i) => {
          const a = t * 0.44 + i;
          const r = (i === 0 ? 0.29 : 0.23) + 0.08 * exp(-10 * (pass - Math.round(i * 0.72)) ** 2);
          surface(10, 10, (u, v) => {
            for (const s of [-1, 1]) {
              plot(
                x + r * (u * cos(a) - s * sin(a)),
                y + r * (v * 0.93 + u * 0.32),
                z + r * (s * cos(a) + u * sin(a)),
                0.042,
                0.75
              );
            }
          });
        });
      };
    },

    // 17 · Iterates oscillate across a narrow valley with decreasing step sizes.
    t21() {
      return (t) => {
        function valley(x, z, r, b) {
          const y = 0.86 - 0.28 * x * x - 0.84 * z * z;
          plot(x + 0.31 * z, y + 0.21 * z, z * 0.61, r, b);
        }
        surface(94, 60, (x, z) => valley(1.66 * x, 1.06 * z, 0.023, 0.35 + 0.2 * cos(17 * z)));
        const phase = (t * 0.19 + 0.24) % 1;
        let last;
        for (let i = 0; i <= 240; i++) {
          const u = (i * phase) / 240;
          const x = 1.65 * (1 - u) ** 1.8,
            z = 0.98 * cos(33 * u) * (1 - u) ** 2;
          valley(x, z, 0.057, 0.99);
          last = [x, z];
        }
        valley(...last, 0.24, 1);
      };
    },

    // 18 · A shared 3 x 3 kernel scans the grid. Each patch produces one feature.
    t09() {
      return (t) => {
        const angle = 0.53 + 0.13 * sin(0.57 * t);
        function plane(u, v, d) {
          return [
            1.54 * u * cos(angle) + d * sin(angle),
            v * 1.06 + u * 0.31 - d * 0.38,
            d * cos(angle) - u * sin(angle)
          ];
        }
        const scan = (Math.floor(t * 6) + 20) % 63;
        const a = scan % 9,
          b = Math.floor(scan / 9);
        surface(60, 48, (x, y) => {
          const edge = exp(-48 * (x - 0.42 * sin(y * 4)) ** 2);
          plot(...plane(x, y, -0.51), 0.041, 0.41 + 0.58 * edge);
        });
        for (let j = 0; j < 7; j++)
          for (let i = 0; i < 9; i++) {
            const u = (i - 4) / 5,
              v = (j - 3) / 4;
            const out = plane(u, v, 0.83);
            plot(...out, 0.094, j * 9 + i <= scan ? 0.81 : 0.31);
            if (i === a && j === b) {
              for (let row = -1; row <= 1; row++)
                for (let col = -1; col <= 1; col++) {
                  const p = plane(u + col * 0.175, v + row * 0.204, -0.36);
                  node(p, 0.075);
                  segment(p, out, 0.51, 0.026, (t * 6) % 1);
                }
              node(out, 0.11);
            }
          }
      };
    },

    // 19 · Attention weights control the brightness and thickness of each arc.
    t22() {
      return (t) => {
        const query = Math.floor(t * 0.81) % 10;
        for (let i = 0; i < 10; i++) {
          const x = (i - 4.5) * 0.339;
          const weight = 0.5 + 0.5 * cos((i - query) * 1.72 + 0.5 * t);
          node([x, 0.55, 0], i === query ? 0.13 : 0.054 + 0.04 * weight);
          if (i === query) continue;
          const start = (query - 4.5) * 0.339;
          for (let j = 0; j < 162; j++) {
            const u = j / 162,
              height = sin(PI * u);
            const burst = exp(-160 * (u - ((t * 0.81) % 1)) ** 2);
            plot(
              mix(x, start, u),
              0.55 - height * (0.28 + 0.49 * abs(x - start)),
              0.38 * height * sin(i * 3),
              0.022 + 0.027 * weight + 0.045 * burst,
              0.2 + 0.61 * weight + burst
            );
          }
        }
      };
    },

    // 20 · Forward noising and reverse reconstruction of two spiral arms.
    t23() {
      const data = cloud(5700, 0.67, 0.65, 0.62);
      return (t) => {
        const noise = (0.5 + 0.5 * sin(t * 0.82 - 0.88)) ** 2;
        data.forEach(([x, y, z], i) => {
          const radius = 1.61 * sqrt(i / data.length);
          const a = radius * 3.55 + PI * (i % 2) + t * 0.33 + 0.12 * z;
          plot(
            mix(radius * cos(a), x, noise),
            mix(0.75 * radius * sin(a), y, noise),
            mix(0.52 * radius * sin(a) + z * 0.14, z, noise),
            0.024 + 0.019 * (1 + sin(i * 3.81)),
            0.56
          );
        });
      };
    },

    // 21 · Only the current state and its possible transitions light up.
    t11() {
      const states = [
        [-1.44, 0.12, 0],
        [-0.52, -0.95, 0],
        [0.52, -0.72, 0.3],
        [-0.28, 0.19, 0.5],
        [0.31, 1, 0],
        [1.46, 0.07, 0]
      ];
      const edges = [
        [0, 1],
        [0, 3],
        [1, 2],
        [1, 3],
        [2, 5],
        [3, 2],
        [3, 4],
        [4, 5],
        [5, 0]
      ];
      const walk = [0, 1, 3, 2, 5, 0, 3, 4, 5];
      return (t) => {
        const phase = t * 0.88,
          current = walk[Math.floor(phase) % walk.length];
        const next = walk[(Math.floor(phase) + 1) % walk.length];
        states.forEach((p, i) => node(p, i === current ? 0.188 : 0.119));
        for (const [i, j] of edges) {
          const active = i === current && j === next;
          const arc = i === 5 ? 0.76 : 0.19;
          for (let k = 0; k <= 120; k++) {
            const u = k / 120;
            const [x, y, z] = states[i].map((v, m) => mix(v, states[j][m], u));
            const pulse = active ? exp(-145 * (u - (phase % 1)) ** 2) : 0;
            plot(x, y + arc * sin(u * PI), z, 0.029 + 0.09 * pulse, i === current ? 0.92 : 0.3);
          }
        }
      };
    },

    // 22 · Each sweep backs the terminal value up by one grid step.
    t12() {
      return (t) => {
        const phase = (t * 2.45 + 4) % 17;
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 7; j++) {
            const d = 8 - i + j,
              value = ease(phase - d) * 0.89 ** d;
            const x = (i - 4) * 0.29 + (j - 3) * 0.186,
              y = 0.12 + (j - 3) * 0.176 - (i - 4) * 0.068;
            const peak = [x, y - value, 0];
            segment([x, y, 0], peak, 0.69, 0.039);
            ring(peak, 0.106, 1.1, 0.28 + value);
            node(peak, 0.052 + 0.041 * value, 0.43 + value);
          }
      };
    },

    // 23 · The short policy runs beside the cliff; the longer one keeps away.
    t13() {
      const safe = [
        [-1.57, 0.84, 0],
        [-1.57, -0.94, 0],
        [1.57, -0.94, 0],
        [1.57, 0.84, 0]
      ];
      const short = [safe[0], [-1.57, 0.42, 0], [1.57, 0.42, 0], safe[3]];
      return (t) => {
        surface(99, 12, (x, y) => plot(1.37 * x, 0.84 + y * 0.162, 0, 0.034, 0.43 + 0.2 * cos(30 * x)));
        surface(11, 5, (x, y) => plot(x * 1.57, 1.05 * y, 0, 0.057, 0.46));
        for (const path of [safe, short]) {
          for (let j = 0; j < 3; j++) segment(path[j], path[j + 1], 0.87, 0.035);
          const height = -path[1][1] + 0.84;
          let d = (t * 1.39) % (height * 2 + 3.14);
          const x = clamp((d - height) / 3.14) * 3.14 - 1.57;
          const y = 0.84 - Math.min(height, d, 2 * height + 3.14 - d);
          node([x, y, 0], 0.123);
        }
        ring(safe[3], 0.18);
      };
    },

    // 24 · Monitor the production distribution against a reference distribution.
    t24() {
      const data = cloud(2400, 0.42, 0.49, 0.23);
      return (t) => {
        const shift = 0.95 - 0.82 * cos(t * 0.82);
        for (const [x, y, z] of data) {
          plot(x - 0.72, y, z, 0.039, 0.43);
          plot(x - 0.72 + shift, y + 0.15 * sin(t), z + 0.12, 0.039, 0.55);
        }
        const scanner = 1.48 * sin(0.76 * t);
        for (let i = 0; i < 23; i++) {
          const a = (turn * i) / 23;
          for (let j = 0; j < 121; j++) {
            const b = (turn * j) / 121;
            plot(scanner + 0.1 * cos(a), 1.2 * sin(b) + 0.09 * sin(a), 0.83 * cos(b), 0.026, 0.47);
          }
        }
      };
    },

    // 25 · Balance and oversight: two populations suspended from the same beam.
    t17() {
      const dots = cloud(750, 0.17, 0.13, 0.21);
      return (t) => {
        const tilt = 0.19 * sin(0.95 * t);
        segment([-1.46, -0.54 - tilt, 0], [1.46, -0.54 + tilt, 0], 1, 0.041);
        segment([0, -1.13, 0], [0, 1.05, 0], 0.83, 0.04);
        node([0, -0.54, 0], 0.121);
        ring([0, -0.54, 0], 0.23);
        for (const side of [-1, 1]) {
          const x = side * 1.21,
            y = 0.63 + side * tilt * 0.83;
          const anchor = [x, y - 1.17, 0];
          for (let i = 0; i < 3; i++) {
            const a = (turn * i) / 3;
            segment(anchor, [x + 0.51 * cos(a), y + 0.16 * sin(a), 0.5 * sin(a)], 0.65, 0.025);
          }
          for (let i = 1; i <= 12; i++)
            ring([x, y + 0.17 * (1 - (i / 12) ** 2), 0], 0.044 * i, 1.26, 0.62);
          for (const [a, b, c] of dots) plot(x + a, y - 0.04 + b, c, 0.032, 0.63);
        }
        for (let i = 1; i <= 7; i++) ring([0, 1.08, 0], i * 0.09, 1.26);
      };
    }
  };
  return scenes[scene]();
}
