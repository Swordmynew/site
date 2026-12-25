/* =========================================================
   component/VisualLab.js — 3 个交互图解 React 组件
   ========================================================= */
import React, { Fragment, useState, useMemo } from 'react';
import { Icon } from './Icon.js';

const h = React.createElement;

function fmtNum(v, digits = 3) {
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v) >= 10000 || (Math.abs(v) > 0 && Math.abs(v) < 0.001)) return v.toExponential(2);
  return String(Number(v.toFixed(digits)));
}

function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function GradientVisual() {
  const [lr, setLr] = useState(0.1);
  const [w, setW] = useState(3);
  const [steps, setSteps] = useState(0);

  const W = 700, H = 260, margin = { l: 42, r: 18, t: 18, b: 32 };
  const xMin = -4, xMax = 4, yMax = 16;
  const mapX = (v) => margin.l + ((Math.max(xMin, Math.min(xMax, v)) - xMin) / (xMax - xMin)) * (W - margin.l - margin.r);
  const mapY = (v) => margin.t + (1 - Math.max(0, Math.min(yMax, v)) / yMax) * (H - margin.t - margin.b);

  const curve = useMemo(() => {
    let d = '';
    for (let i = 0; i <= 100; i++) {
      const xx = xMin + ((xMax - xMin) * i) / 100;
      d += `${i ? ' L' : 'M'} ${mapX(xx).toFixed(2)} ${mapY(xx * xx).toFixed(2)}`;
    }
    return d;
  }, []);

  const hist = [];
  let hw = 3;
  for (let i = 0; i < Math.min(steps, 30); i++) {
    if (Math.abs(hw) <= 4) hist.push(hw);
    hw = hw - lr * 2 * hw;
  }

  const visible = Math.abs(w) <= 4;
  const panelClass = !visible || (Number.isFinite(w) && w * w > 16)
    ? 'danger'
    : Math.abs(2 * w * lr) > Math.abs(w) ? 'warn' : 'ok';
  const verdict = !visible
    ? '已经跳出视野：学习率太大，参数震荡发散。'
    : steps === 0
      ? '从 w=3 开始。调好学习率，点“走一步”。'
      : Math.abs(w) < 0.05
        ? '已经接近谷底 w=0，损失几乎为 0。'
        : '还在下山。观察每一步 w 的变化，再看看 f(w)。';

  function advance(count) {
    let nextW = w;
    let nextSteps = steps;
    for (let i = 0; i < count && nextSteps < 60; i++) {
      nextW = nextW - lr * 2 * nextW;
      nextSteps += 1;
      if (!Number.isFinite(nextW)) {
        nextW = 1e12;
        break;
      }
    }
    setW(nextW);
    setSteps(nextSteps);
  }

  return h(
    'section',
    { className: 'visual-lab', 'aria-labelledby': 'gd-visual-title' },
    h(
      'div',
      { className: 'visual-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Interactive · 动动看'), h('h2', { id: 'gd-visual-title' }, '学习率怎样影响梯度下降？'), h('p', null, '蓝点是走过的位置，橙点是当前位置。目标是最小化 f(w)=w²，梯度为 2w。')),
      h('span', { className: 'chip accent' }, '交互图解')
    ),
    h(
      'div',
      { className: 'visual-body' },
      h(
        'div',
        { className: 'visual-chart' },
        h(
          'svg',
          { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '二次函数 w 平方的曲线和梯度下降的当前位置' },
          h('line', { x1: margin.l, y1: H - margin.b, x2: W - margin.r, y2: H - margin.b, stroke: '#d6d0c4' }),
          h('line', { x1: mapX(0), y1: margin.t, x2: mapX(0), y2: H - margin.b, stroke: '#e4ded3', strokeDasharray: '4 5' }),
          h('path', { d: curve, fill: 'none', stroke: '#3158f5', strokeWidth: '3.5', strokeLinecap: 'round' }),
          hist.map((v, i) =>
            h('circle', {
              key: i,
              cx: mapX(v).toFixed(1),
              cy: mapY(v * v).toFixed(1),
              r: i === hist.length - 1 ? 6 : 3.5,
              fill: i === hist.length - 1 ? '#ff7a59' : '#3158f5',
              stroke: '#fff',
              strokeWidth: i === hist.length - 1 ? 2.5 : 1.3,
              opacity: 0.35 + (0.65 * (i + 1)) / Math.max(1, hist.length)
            })
          ),
          h('circle', { cx: mapX(w).toFixed(1), cy: mapY(w * w).toFixed(1), r: 7, fill: '#ff7a59', stroke: '#fff', strokeWidth: 3 }),
          h('text', { x: Math.min(W - 100, Math.max(55, mapX(w) + 11)).toFixed(1), y: Math.max(28, mapY(w * w) - 9).toFixed(1), fill: '#c24e30', fontSize: 12, fontWeight: 800 }, `w = ${fmtNum(w, 2)}`),
          h('text', { x: W - 22, y: H - 9, textAnchor: 'end', fontSize: 11, fill: '#8a93a2' }, 'w'),
          h('text', { x: 10, y: 15, fontSize: 11, fill: '#8a93a2' }, 'f(w)')
        )
      ),
      h(
        'div',
        { className: 'visual-panel' },
        h(
          'div',
          { className: 'visual-control' },
          h('label', { htmlFor: 'gd-lr' }, '学习率 α = ', h('b', null, lr.toFixed(2))),
          h('input', {
            id: 'gd-lr',
            type: 'range',
            min: 0.01,
            max: 1.2,
            step: 0.01,
            value: lr,
            onChange: (e) => { setLr(Number(e.target.value)); setW(3); setSteps(0); }
          })
        ),
        h(
          'div',
          { className: 'visual-metrics three' },
          h('div', null, h('span', null, '当前 w'), h('strong', null, fmtNum(w, 3))),
          h('div', null, h('span', null, 'f(w)=w²'), h('strong', null, fmtNum(w * w, 3))),
          h('div', null, h('span', null, '梯度 2w'), h('strong', null, fmtNum(2 * w, 3)))
        ),
        h('div', { className: `visual-verdict ${panelClass}` }, h(Icon, { name: steps === 0 ? 'play' : (visible && Math.abs(w) < 0.05 ? 'checkCircle' : 'info') }), h('span', null, verdict)),
        h(
          'div',
          { className: 'visual-actions' },
          h('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => advance(1) }, h(Icon, { name: 'play' }), ' 走一步'),
          h('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: () => advance(5) }, '连续走 5 步'),
          h('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: () => { setW(3); setSteps(0); } }, h(Icon, { name: 'rotate' }), ' 重置')
        ),
        h('div', { className: 'visual-hint' }, h(Icon, { name: 'bulb' }), h('span', null, `已走 ${steps} 步。试试把 α 调到 0.9 以上：每一步会被放大，可能离开谷底。`))
      )
    )
  );
}

let _bvData = null;
function bvData() {
  if (_bvData) return _bvData;
  const rng = seededRandom(202501);
  const gauss = () => (rng() + rng() + rng() + rng() - 2) * 1.22474487139;
  const train = [], val = [];
  for (let i = 0; i < 26; i++) {
    const x = (i + 0.5) / 26;
    train.push({ x, y: Math.sin(2 * Math.PI * x) + 0.3 * gauss() });
  }
  for (let i = 0; i < 80; i++) {
    const x = (i + 0.5) / 80;
    val.push({ x, y: Math.sin(2 * Math.PI * x) + 0.3 * gauss() });
  }
  _bvData = { train, val };
  return _bvData;
}

function chebBasis(x, d) {
  const z = 2 * x - 1;
  const b = [1];
  if (d >= 1) b.push(z);
  for (let k = 2; k <= d; k++) b.push(2 * z * b[k - 1] - b[k - 2]);
  return b;
}

function solveLinear(A, rhs) {
  const n = rhs.length;
  const M = A.map((row, i) => [...row, rhs[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-14) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    const p = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= p;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      if (!f) continue;
      for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

function fitPolynomial(data, degree) {
  const n = degree + 1;
  const A = Array.from({ length: n }, () => Array(n).fill(0));
  const rhs = Array(n).fill(0);
  data.forEach((pt) => {
    const phi = chebBasis(pt.x, degree);
    for (let i = 0; i < n; i++) {
      rhs[i] += phi[i] * pt.y;
      for (let j = 0; j < n; j++) A[i][j] += phi[i] * phi[j];
    }
  });
  for (let i = 0; i < n; i++) A[i][i] += 1e-7;
  return solveLinear(A, rhs);
}

function polyPredict(coef, x) {
  if (!coef) return 0;
  const b = chebBasis(x, coef.length - 1);
  return b.reduce((s, v, i) => s + v * coef[i], 0);
}

function polyMse(coef, data) {
  return data.reduce((s, p) => s + (polyPredict(coef, p.x) - p.y) ** 2, 0) / data.length;
}

function BiasVarianceVisual() {
  const [deg, setDeg] = useState(3);
  const { train, val } = useMemo(() => bvData(), []);
  const coef = useMemo(() => fitPolynomial(train, deg), [train, deg]);
  const trainMse = useMemo(() => polyMse(coef, train), [coef, train]);
  const valMse = useMemo(() => polyMse(coef, val), [coef, val]);

  const W = 700, H = 300, m = { l: 42, r: 16, t: 18, b: 34 };
  const yMin = -2.35, yMax = 2.35;
  const mx = (x) => m.l + x * (W - m.l - m.r);
  const my = (y) => m.t + ((yMax - Math.max(yMin, Math.min(yMax, y))) / (yMax - yMin)) * (H - m.t - m.b);

  const { truth, fit } = useMemo(() => {
    let tPath = '', fPath = '';
    for (let i = 0; i <= 120; i++) {
      const x = i / 120;
      tPath += `${i ? ' L' : 'M'} ${mx(x).toFixed(2)} ${my(Math.sin(2 * Math.PI * x)).toFixed(2)}`;
      fPath += `${i ? ' L' : 'M'} ${mx(x).toFixed(2)} ${my(polyPredict(coef, x)).toFixed(2)}`;
    }
    return { truth: tPath, fit: fPath };
  }, [coef]);

  const verdict = deg <= 1
    ? ['high-bias', '高偏差：模型太简单，连真实波动都没有跟上（欠拟合）。']
    : deg >= 10
      ? ['high-variance', '高方差：曲线为了穿过每个训练点而剧烈弯曲（过拟合）。']
      : deg <= 7
        ? ['balanced', '复杂度较合适：既有足够弹性，又没有追逐每个噪声点。']
        : ['warn', '开始变复杂：训练误差继续降，但验证误差可能准备回升。'];

  return h(
    'section',
    { className: 'visual-lab', 'aria-labelledby': 'bv-visual-title' },
    h(
      'div',
      { className: 'visual-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Interactive · 动动看'), h('h2', { id: 'bv-visual-title' }, '模型复杂度怎样改变偏差与方差？'), h('p', null, '橙点是带噪声的训练数据，蓝线是当前多项式拟合，虚线是真实规律 sin(2πx)。拖动次数，比较训练误差与验证误差。')),
      h('span', { className: 'chip accent' }, '交互图解')
    ),
    h(
      'div',
      { className: 'visual-body' },
      h(
        'div',
        { className: 'visual-chart' },
        h(
          'svg',
          { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '不同多项式次数对带噪声正弦数据的拟合曲线' },
          h('line', { x1: m.l, y1: my(0), x2: W - m.r, y2: my(0), stroke: '#e2dcd1' }),
          h('path', { d: truth, fill: 'none', stroke: '#9b8d76', strokeWidth: '1.8', strokeDasharray: '5 5' }),
          h('path', { d: fit, fill: 'none', stroke: '#3158f5', strokeWidth: '3.2', strokeLinecap: 'round', strokeLinejoin: 'round' }),
          train.map((pt, i) => h('circle', { key: i, cx: mx(pt.x).toFixed(1), cy: my(pt.y).toFixed(1), r: 4, fill: '#ff7a59', stroke: '#fff', strokeWidth: 1.2 }))
        )
      ),
      h(
        'div',
        { className: 'visual-panel' },
        h(
          'div',
          { className: 'visual-control' },
          h('label', { htmlFor: 'bv-degree' }, '多项式次数 d = ', h('b', null, deg)),
          h('input', { id: 'bv-degree', type: 'range', min: 0, max: 12, step: 1, value: deg, onChange: (e) => setDeg(Number(e.target.value)) }),
          h('div', { className: 'range-ends' }, h('span', null, '常数（最简单）'), h('span', null, '12 次（最复杂）'))
        ),
        h('div', { className: 'visual-metrics two' }, h('div', null, h('span', null, '训练 MSE'), h('strong', null, trainMse.toFixed(trainMse < 0.1 ? 4 : 3))), h('div', null, h('span', null, '验证 MSE'), h('strong', null, valMse.toFixed(4)))),
        h('div', { className: `visual-verdict ${verdict[0]}` }, h(Icon, { name: deg <= 1 || deg >= 10 ? 'alert' : 'checkCircle' }), h('span', null, verdict[1])),
        h('div', { className: 'visual-hint' }, h(Icon, { name: 'bulb' }), h('span', null, '真正的目标是验证误差小，而不是训练误差最小。试试 d=1、d=3、d=12 的曲线差别。'))
      )
    )
  );
}

const ATTN_TOKENS = ['小猫', '追', '毛线球', '它', '很', '开心'];
const ATTN_SCORES = [
  [2.0, 1.2, 0.5, 0.2, 0.1, 0.0],
  [0.8, 1.8, 2.0, 0.5, 0.3, 0.1],
  [1.2, 1.5, 1.9, 0.4, 0.2, 0.1],
  [1.8, 0.6, 1.5, 1.2, 0.4, 0.2],
  [0.3, 0.4, 0.9, 1.4, 1.6, 0.6],
  [0.2, 0.3, 0.6, 1.1, 1.8, 1.5]
];

function attentionWeights(temp, masked) {
  return ATTN_SCORES.map((row, i) => {
    const vals = row.map((v, j) => (masked && j > i ? -Infinity : v / temp));
    const max = Math.max(...vals.filter(Number.isFinite));
    const ex = vals.map((v) => (Number.isFinite(v) ? Math.exp(v - max) : 0));
    const sum = ex.reduce((a, b) => a + b, 0);
    return ex.map((v) => v / sum);
  });
}

function AttentionVisual() {
  const [temp, setTemp] = useState(1);
  const [masked, setMasked] = useState(true);
  const weights = useMemo(() => attentionWeights(temp, masked), [temp, masked]);

  return h(
    'section',
    { className: 'visual-lab', 'aria-labelledby': 'attn-visual-title' },
    h(
      'div',
      { className: 'visual-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Interactive · 动动看'), h('h2', { id: 'attn-visual-title' }, '注意力权重与因果掩码'), h('p', null, '每一行是一个查询 token，每一列是它可关注的键。颜色越深，权重越大；每行权重和为 1。下面的分数是', h('b', null, '教学用固定示例'), '，不是训练好的模型。')),
      h('span', { className: 'chip accent' }, '交互图解')
    ),
    h(
      'div',
      { className: 'visual-body attention-layout' },
      h(
        'div',
        { className: 'attn-wrap' },
        h(
          'div',
          { className: 'attn-grid' },
          h('div', { className: 'attn-corner' }, '查询 ↓ / 键 →'),
          ATTN_TOKENS.map((t, i) => h('div', { className: 'attn-col', key: `col-${i}` }, t)),
          weights.map((row, i) =>
            h(
              Fragment,
              { key: `row-${i}` },
              h('div', { className: 'attn-rowlabel' }, ATTN_TOKENS[i]),
              row.map((w, j) => {
                const blocked = w === 0;
                const alpha = blocked ? 0 : 0.08 + w * 0.88;
                const color = w > 0.45 ? '#fff' : '#172847';
                return h(
                  'div',
                  {
                    key: `c-${i}-${j}`,
                    className: `attn-cell${blocked ? ' blocked' : ''}`,
                    style: { background: `rgba(49,88,245,${alpha.toFixed(2)})`, color },
                    title: `${ATTN_TOKENS[i]} 对 ${ATTN_TOKENS[j]} 的权重 ${w.toFixed(3)}`
                  },
                  blocked ? '×' : (w < 0.005 ? '<.01' : w.toFixed(2))
                );
              })
            )
          )
        )
      ),
      h(
        'div',
        { className: 'visual-panel' },
        h(
          'div',
          { className: 'visual-control' },
          h('label', { htmlFor: 'attn-temp' }, '温度 T = ', h('b', null, temp.toFixed(1))),
          h('input', { id: 'attn-temp', type: 'range', min: 0.4, max: 2.5, step: 0.1, value: temp, onChange: (e) => setTemp(Number(e.target.value)) }),
          h('div', { className: 'range-ends' }, h('span', null, '更尖锐（只看最相关）'), h('span', null, '更平滑（关注更分散）'))
        ),
        h('div', { className: 'visual-actions' }, h('button', { type: 'button', className: `btn ${masked ? 'btn-primary' : 'btn-outline'} btn-sm`, 'aria-pressed': String(masked), onClick: () => setMasked((m) => !m) }, masked ? '因果掩码：已开启' : '因果掩码：已关闭')),
        h('div', { className: `visual-verdict ${masked ? 'ok' : 'warn'}` }, h(Icon, { name: masked ? 'checkCircle' : 'info' }), h('span', null, masked ? '现在只能看自己和左侧；右上角 × 表示被禁止关注未来位置——GPT 类模型采用这种方式。' : '现在是双向注意力：每个位置都能看见整句——BERT 类编码器采用这种方式。')),
        h('div', { className: 'visual-hint' }, h(Icon, { name: 'bulb' }), h('span', null, '把温度调低，权重会集中到少数键上；调高则更平均。softmax 只改变权重分配，不学习 Q/K/V。'))
      )
    )
  );
}

export function VisualLab({ topicId }) {
  if (topicId === 't19') return h(GradientVisual);
  if (topicId === 't10') return h(BiasVarianceVisual);
  if (topicId === 't22') return h(AttentionVisual);
  return null;
}
