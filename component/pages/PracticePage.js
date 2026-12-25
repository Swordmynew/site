/* =========================================================
   component/pages/PracticePage.js — 动手实践父路由布局与概览页
   子路由：/practice/labs（代码实验）、/practice/projects（项目实战）
   ========================================================= */
import React, { Fragment } from 'react';
import { Link, Outlet, useRouter } from '../../Router/index.js';
import { useApp, pad2 } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

const SUB_TABS = [
  { name: 'practice', to: '/practice', label: '动手实践概览', icon: 'rocket' },
  { name: 'labs', to: '/practice/labs', label: '代码实验', icon: 'code' },
  { name: 'projects', to: '/practice/projects', label: '项目实战', icon: 'folder' }
];

export function PracticeLayout() {
  const { route } = useRouter();

  return h(
    Fragment,
    null,
    h(
      'nav',
      { className: 'subroute-tabs', 'aria-label': '动手实践子路由导航' },
      SUB_TABS.map((tab) =>
        h(
          Link,
          {
            key: tab.name,
            to: tab.to,
            className: `subroute-tab${route.name === tab.name ? ' active' : ''}`,
            'aria-current': route.name === tab.name ? 'page' : undefined
          },
          h(Icon, { name: tab.icon }),
          h('span', null, tab.label)
        )
      )
    ),
    h(Outlet)
  );
}

export function PracticeIndex() {
  const { course, stats } = useApp();
  const { LABS, PROJECTS } = course;
  const torchCount = LABS.filter((l) => String(l.code || '').includes('import torch')).length;
  const numpyCount = LABS.length - torchCount;
  const starterLabs = LABS.slice(0, 4);

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h(
        'div',
        null,
        h('div', { className: 'eyebrow' }, 'Hands-on Practice · 动手实践'),
        h('h1', null, '动手实践'),
        h('p', null, '看懂公式只是第一步，把算法写出来并在真实数据上跑通才算真正掌握。这里汇集了全部「代码实验」与端到端「项目实战」。')
      ),
      h(
        'div',
        { className: 'mode-head-side' },
        h('span', { className: 'chip accent' }, h(Icon, { name: 'code' }), ` 已完成 ${stats.labsDone} / ${LABS.length} 个实验`)
      )
    ),
    h(
      'div',
      { className: 'hub-route-grid' },
      h(
        Link,
        { className: 'hub-route-card hub-lime', to: '/practice/labs' },
        h(
          'div',
          { className: 'hub-card-top' },
          h('span', { className: 'hub-icon' }, h(Icon, { name: 'code' })),
          h('span', { className: 'chip accent' }, '子路由 · /practice/labs')
        ),
        h('h2', null, '代码实验'),
        h('p', null, `${LABS.length} 个可直接运行的 Python 实验（${numpyCount} 个纯 NumPy + ${torchCount} 个 PyTorch），全部附实测运行输出、源码下载与进阶挑战。`),
        h(
          'div',
          { className: 'hub-card-meta' },
          h('span', null, `${LABS.length} 个实验`),
          h('span', null, `${numpyCount} NumPy / ${torchCount} PyTorch`),
          h('span', null, `已完成 ${stats.labsDone} 个`)
        ),
        h('div', { className: 'hub-card-cta' }, '打开代码实验室 ', h(Icon, { name: 'arrowRight' }))
      ),
      h(
        Link,
        { className: 'hub-route-card hub-orange', to: '/practice/projects' },
        h(
          'div',
          { className: 'hub-card-top' },
          h('span', { className: 'hub-icon' }, h(Icon, { name: 'rocket' })),
          h('span', { className: 'chip accent' }, '子路由 · /practice/projects')
        ),
        h('h2', null, '项目实战'),
        h('p', null, `${PROJECTS.length} 条循序渐进的完整实战路线（表格分类、视觉 CNN、文本与小型 Transformer），配任务拆解、交付清单与自评量规。`),
        h(
          'div',
          { className: 'hub-card-meta' },
          h('span', null, `${PROJECTS.length} 个完整项目`),
          h('span', null, '入门 → 进阶'),
          h('span', null, '含交付与评分表')
        ),
        h('div', { className: 'hub-card-cta' }, '浏览实战项目 ', h(Icon, { name: 'arrowRight' }))
      )
    ),
    h(
      'section',
      { style: { marginTop: '36px' }, 'aria-labelledby': 'practice-quick-title' },
      h(
        'div',
        { className: 'section-head', style: { marginTop: 0 } },
        h('div', null, h('div', { className: 'eyebrow' }, 'Start Coding'), h('h2', { id: 'practice-quick-title' }, '推荐先跑这几个入门实验'), h('p', null, '从 NumPy 向量化到梯度下降与线性回归，先跑通前 4 个实验建立代码手感。')),
        h(Link, { className: 'btn btn-outline btn-sm', to: '/practice/labs' }, `查看全部 ${LABS.length} 个实验 `, h(Icon, { name: 'arrowRight' }))
      ),
      h(
        'div',
        { className: 'hub-mini-grid' },
        starterLabs.map((lab, i) =>
          h(
            Link,
            { key: lab.id, className: 'hub-mini-card', to: `/topic/${lab.topicId}?lab=${lab.id}` },
            h('div', { className: 'hub-mini-no' }, `LAB ${pad2(i + 1)}`),
            h('strong', null, lab.title),
            h('p', null, lab.summary),
            h('span', { className: 'hub-mini-foot' }, `${lab.level} · ${lab.duration}`)
          )
        )
      )
    )
  );
}
