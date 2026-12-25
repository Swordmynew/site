/* =========================================================
   component/pages/LabsPage.js — 代码实验室视图 (#/labs)
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, moduleOf, pad2 } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function LabsPage() {
  const { course } = useApp();
  const { LABS, TOPIC_MAP } = course;
  const torchCount = LABS.filter((l) => String(l.code || '').includes('import torch')).length;

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h('div', null, h('div', { className: 'eyebrow' }, `Code playground · ${LABS.length} labs`), h('h1', null, '代码实验室'), h('p', null, '每个实验都能直接运行：先看目标与步骤，再复制或下载 Python 文件。所有实验的预期输出都来自实际运行，不是猜出来的。')),
      h('div', { className: 'mode-head-side' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'terminal' }), ` ${LABS.length} 个实验 · 全部可下载`))
    ),
    h('div', { className: 'lab-help' }, h(Icon, { name: 'info' }), h('span', null, `需要 Python 3。${LABS.length - torchCount} 个实验只需要 NumPy；${torchCount} 个 PyTorch 实验需 `, h('code', null, 'pip install torch'), '（CPU 即可）。建议先自己运行原始代码，再完成每张卡片里的挑战。')),
    h(
      'div',
      { className: 'lab-preview-grid' },
      LABS.map((lab, i) => {
        const t = lab._topic || TOPIC_MAP[lab.topicId];
        const m = t ? moduleOf(t) : { label: '拓展' };
        return h(
          'article',
          { key: lab.id, className: 'lab-preview', style: { '--c': (t && t.accent) || '#3158f5', '--soft': (t && t.soft) || '#edf1ff' } },
          h('div', { className: 'lab-preview-head' }, h('span', { className: 'lab-preview-no' }, `LAB ${pad2(i + 1)}`), h('span', { className: 'chip accent' }, m.label), lab.verified && h('span', { className: 'lab-verified' }, '已实测运行')),
          h('h2', null, lab.title),
          h('p', null, lab.summary),
          h('div', { className: 'lab-tags' }, h('span', { className: 'chip' }, lab.level), h('span', { className: 'chip' }, h(Icon, { name: 'clock' }), ` ${lab.duration}`), h('span', { className: 'chip' }, `第 ${(t && t.number) || ''} 章 · ${(t && (t.shortTitle || t.title)) || ''}`)),
          h(
            'div',
            { className: 'lab-preview-actions' },
            h(Link, { className: 'btn btn-dark btn-sm', to: `/topic/${lab.topicId}?lab=${lab.id}` }, '进入实验 ', h(Icon, { name: 'arrowRight' })),
            h('a', { className: 'btn btn-outline btn-sm', href: `assets/labs/${lab.filename}`, download: lab.filename }, h(Icon, { name: 'download' }), ' 下载 .py')
          )
        );
      })
    )
  );
}
