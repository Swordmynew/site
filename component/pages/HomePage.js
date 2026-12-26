/* =========================================================
   component/pages/HomePage.js — 学习首页视图 (#/home)
   ========================================================= */
import React, { useEffect, useRef } from 'react';
import { Link } from '../../Router/index.js';
import { useApp } from '../courseStore.js';
import { Icon, useHighlightCode } from '../Icon.js';
import { TopicCard } from '../TopicCard.js';

const h = React.createElement;

const HERO_CODE = [
  'import numpy as np',
  '',
  'X, y = load_data()',
  'w = np.zeros((2, 1))',
  '',
  'for step in range(100):',
  '    loss, grad = mse_and_grad(X, y, w)',
  '    w = w - 0.05 * grad',
  '',
  'print(f"loss = {loss:.4f}")'
].join('\n');

export function HomePage() {
  const { course, progress, stats, recordHomeVisit } = useApp();
  const { DATA, TOPICS, TOPIC_MAP, MODULES, LABS, PROJECTS } = course;
  const containerRef = useRef(null);
  useHighlightCode(containerRef, []);

  // 仅在访问学习首页 (/home) 时记录一次网站访问次数
  useEffect(() => {
    recordHomeVisit();
  }, [recordHomeVisit]);

  const nextTopic = progress.lastTopic && TOPIC_MAP[progress.lastTopic]
    ? TOPIC_MAP[progress.lastTopic]
    : TOPICS[0];
  const isStarted = Boolean(progress.lastTopic);
  const featured = ['t18', 't02', 't06', 't08', 't20', 't22']
    .map((id) => TOPIC_MAP[id])
    .filter(Boolean);

  return h(
    'div',
    { ref: containerRef },
    h(
      'section',
      { className: 'hero hero-learn' },
      h(
        'div',
        { className: 'hero-copy' },
        h('div', { className: 'hero-kicker' }, h('i'), 'Learn by building · 零基础友好'),
        h('h1', null, '从零开始，', h('br'), '系统学会', h('span', { className: 'mark' }, '机器学习与深度学习'), '。'),
        h('p', { className: 'hero-desc' }, '不是先背结论，而是先写代码、看懂直觉，再一步步理解模型。沿着 ', h('strong', null, `${TOPICS.length} 章教程、${LABS.length} 个代码实验和 ${PROJECTS.length} 个项目`), '，把公式变成真正会用的能力。'),
        h(
          'div',
          { className: 'hero-actions' },
          h(Link, { className: 'btn btn-primary btn-lg', to: `/topic/${TOPICS[0].id}` }, isStarted ? '回到学习进度 ' : '从第一课开始 ', h(Icon, { name: 'arrowRight' })),
          h(Link, { className: 'btn btn-ghost btn-lg', to: '/learning-path/roadmap' }, h(Icon, { name: 'compass' }), ' 查看完整学习路线')
        ),
        h(
          'div',
          { className: 'hero-proof' },
          h('span', null, h(Icon, { name: 'checkCircle' }), ' 不需要先学完高数'),
          h('span', null, h(Icon, { name: 'checkCircle' }), ' 关键概念都有可运行代码'),
          h('span', null, h(Icon, { name: 'checkCircle' }), ' 完全离线可用')
        )
      ),
      h(
        'div',
        { className: 'hero-art learn-art', 'aria-hidden': 'true' },
        h(
          'div',
          { className: 'code-window' },
          h('div', { className: 'code-window-top' }, h('span', { className: 'code-dots' }, h('i'), h('i'), h('i')), h('span', { className: 'code-file' }, 'gradient_descent.py'), h('span', { className: 'code-lang' }, 'Python')),
          h('pre', null, h('code', { className: 'language-python' }, HERO_CODE)),
          h('div', { className: 'code-runbar' }, h('span', null, h('i'), ' 运行成功'), h('span', null, 'loss 14.2 → 0.06'))
        ),
        h('div', { className: 'learn-float float-one' }, h(Icon, { name: 'play' }), ' 边学，边写'),
        h('div', { className: 'learn-float float-two' }, h(Icon, { name: 'rocket' }), ' 做出第一个模型')
      )
    ),
    h(
      'div',
      { className: 'stats-row', 'aria-label': '学习网站内容统计' },
      h('div', { className: 'stat-card' }, h('span', { className: 'stat-icon' }, h(Icon, { name: 'files' })), h('div', null, h('strong', null, TOPICS.length), h('span', null, '章系统教程 · 6 个阶段'))),
      h('div', { className: 'stat-card' }, h('span', { className: 'stat-icon lime' }, h(Icon, { name: 'code' })), h('div', null, h('strong', null, LABS.length), h('span', null, '个可运行代码实验'))),
      h('div', { className: 'stat-card' }, h('span', { className: 'stat-icon orange' }, h(Icon, { name: 'rocket' })), h('div', null, h('strong', null, PROJECTS.length), h('span', null, '个从零到交付的项目'))),
      h('div', { className: 'stat-card' }, h('span', { className: 'stat-icon green' }, h(Icon, { name: 'layers' })), h('div', null, h('strong', null, DATA.meta.sectionCount || 0), h('span', null, '节精讲 · 从直觉到推导')))
    ),
    h(
      'div',
      { className: 'dashboard-row' },
      h(
        'div',
        { className: 'resume-card' },
        h('div', { className: 'ring', style: { '--p': stats.mastery } }, h('div', null, h('strong', null, `${stats.mastery}%`), h('small', null, '总学习进度'))),
        h(
          'div',
          { className: 'resume-info' },
          h('div', { className: 'mini-label' }, isStarted ? 'Continue learning' : 'Your first step'),
          h('h3', null, `${isStarted ? '继续学习：' : '从这一章开始：'}${nextTopic.title}`),
          h('p', null, isStarted ? `已学完 ${stats.completed}/${TOPICS.length} 章 · 完成 ${stats.labsDone}/${LABS.length} 个实验 · 练习 ${stats.answered} 题` : `第 ${nextTopic.number} 章 · ${nextTopic.level} · 约 ${nextTopic.minutes} 分钟。零基础从这里开始。`),
          h(Link, { className: 'btn btn-primary btn-sm', to: `/topic/${nextTopic.id}` }, isStarted ? '接着学这一章 ' : '打开第一课 ', h(Icon, { name: 'arrowRight' }))
        )
      ),
      h(Link, { className: 'quick-tile lime-tile', to: '/practice/labs' }, h('div', { className: 'quick-tile-top' }, h('strong', null, '把公式，', h('br'), '变成能跑的代码。'), h(Icon, { name: 'code' })), h('div', null, h('div', { className: 'quick-arrow' }, '代码实验室 ', h(Icon, { name: 'arrowRight' })), h('small', null, `${LABS.length} 个实验 · 已完成 ${stats.labsDone} 个`))),
      h(Link, { className: 'quick-tile orange-tile', to: '/practice/projects' }, h('div', { className: 'quick-tile-top' }, h('strong', null, '用一个项目，', h('br'), '检验真的学会。'), h(Icon, { name: 'rocket' })), h('div', null, h('div', { className: 'quick-arrow' }, '项目实战 ', h(Icon, { name: 'arrowRight' })), h('small', null, '表格 · 视觉 · 文本 三条路线')))
    ),
    h(
      'section',
      { 'aria-labelledby': 'journey-title', style: { marginTop: '46px' } },
      h(
        'div',
        { className: 'section-head' },
        h('div', null, h('div', { className: 'eyebrow' }, 'Your learning path'), h('h2', { id: 'journey-title' }, '一条清晰的成长路线'), h('p', null, '不必一开始就啃最难的内容。六个阶段，每一步都告诉你“为什么学、先学什么、学完能做什么”。')),
        h(Link, { className: 'btn btn-outline btn-sm', to: '/learning-path/roadmap' }, '完整路线与建议节奏 ', h(Icon, { name: 'arrowRight' }))
      ),
      h(
        'div',
        { className: 'journey-grid' },
        MODULES.map((m) => {
          const list = TOPICS.filter((t) => t.module === m.id);
          const hours = Math.round(list.reduce((sum, t) => sum + (t.minutes || 0), 0) / 6) / 10;
          return h(
            Link,
            { key: m.id, className: 'journey-card', to: '/learning-path/roadmap' },
            h('div', { className: 'journey-top' }, h('span', { className: 'journey-no' }, m.number), h('span', { className: 'journey-en' }, m.english)),
            h('h3', null, m.label),
            h('p', null, m.description),
            h('div', { className: 'journey-foot' }, h('span', null, `${list.length} 章 · 约 ${hours} 小时`), h(Icon, { name: 'arrowRight' }))
          );
        })
      )
    ),
    h(
      'section',
      { 'aria-labelledby': 'featured-title', style: { marginTop: '50px' } },
      h(
        'div',
        { className: 'section-head' },
        h('div', null, h('div', { className: 'eyebrow' }, 'Start with these'), h('h2', { id: 'featured-title' }, '刚开始，先读这几章'), h('p', null, '从写出第一段 NumPy 代码，到训练第一个神经网络；每一章都配了能直接运行的小实验。')),
        h(Link, { className: 'text-link', to: '/learning-path/tutorials' }, `查看全部 ${TOPICS.length} 章教程 `, h(Icon, { name: 'arrowRight' }))
      ),
      h('div', { className: 'topic-grid' }, featured.map((topic) => h(TopicCard, { key: topic.id, topic })))
    ),
    h(
      'section',
      { className: 'home-cta' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Learn → Build → Show'), h('h2', null, '最好的学习方式，是马上动手。'), h('p', null, '读到不会的地方，回到对应小节；学完一个模型，就在实验里从零实现它。最后选一个项目，把整个流程独立走一遍。')),
      h('div', { className: 'home-cta-actions' }, h(Link, { className: 'btn btn-lime btn-lg', to: '/practice/labs' }, h(Icon, { name: 'code' }), ' 去代码实验室'), h(Link, { className: 'btn btn-ghost btn-lg', to: '/practice/projects' }, h(Icon, { name: 'rocket' }), ' 浏览实战项目'))
    )
  );
}
