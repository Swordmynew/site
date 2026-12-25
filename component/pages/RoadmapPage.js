/* =========================================================
   component/pages/RoadmapPage.js — 学习路线视图 (#/roadmap)
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../../Router/index.js';
import { useApp } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;
const PLAN_ICONS = ['compass', 'calendar', 'map'];

export function RoadmapPage() {
  const { course } = useApp();
  const { MODULES, TOPICS, TOPIC_MAP, LABS, STUDY_PLANS, FAQS } = course;

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Roadmap · 6 stages'), h('h1', null, '从零到实战的学习路线'), h('p', null, '先学写代码和数学直觉，再建模、做实验、进入深度学习，最后把模型部署到真实世界。每一步都建立在前一步之上。')),
      h('div', { className: 'mode-head-side' }, h(Link, { className: 'btn btn-primary', to: `/topic/${TOPICS[0].id}` }, '从第一课开始 ', h(Icon, { name: 'arrowRight' })))
    ),
    h('div', { className: 'roadmap-tip' }, h(Icon, { name: 'bulb' }), h('div', null, h('b', null, '怎么用这条路线？'), ' 每章建议按“读讲解 → 跑代码实验 → 做练习 → 完成章节标记”的顺序。时间紧可按阶段跳读，但进入深度学习篇前，请确保完成基础篇的线性回归、逻辑回归与梯度下降。')),
    MODULES.map((m) => {
      const list = TOPICS.filter((t) => t.module === m.id);
      const mins = list.reduce((sum, t) => sum + (t.minutes || 0), 0);
      const labCount = LABS.filter((l) => l._topic && l._topic.module === m.id).length;
      return h(
        'section',
        { className: 'stage-block', id: `stage-${m.id}`, key: m.id },
        h(
          'div',
          { className: 'stage-head' },
          h('div', { className: 'stage-no' }, m.number),
          h('div', { className: 'stage-intro' }, h('div', { className: 'eyebrow' }, m.english), h('h2', null, m.label), h('p', null, m.description), h('div', { className: 'stage-outcome' }, h(Icon, { name: 'target' }), h('span', null, h('b', null, '学完你会：'), m.outcome))),
          h('div', { className: 'stage-side' }, h('span', { className: 'chip accent' }, `${list.length} 章教程`), h('span', { className: 'chip' }, `${labCount} 个代码实验`), h('span', { className: 'chip' }, h(Icon, { name: 'clock' }), ` 约 ${Math.round(mins / 6) / 10} 小时阅读`))
        ),
        h(
          'div',
          { className: 'stage-chapters' },
          list.map((t) =>
            h(
              Link,
              { key: t.id, className: 'stage-chapter', to: `/topic/${t.id}`, style: { '--c': t.accent, '--soft': t.soft } },
              h('span', { className: 'stage-chapter-no' }, t.number),
              h('span', { className: 'stage-chapter-copy' }, h('strong', null, t.title), h('small', null, t.subtitle)),
              h('span', { className: 'stage-chapter-meta' }, h(Icon, { name: 'clock' }), ` ${t.minutes} 分钟${t.level ? ` · ${t.level}` : ''}`),
              h(Icon, { name: 'chevronRight' })
            )
          )
        )
      );
    }),
    h(
      'section',
      { className: 'plans-section', id: 'study-plans', 'aria-labelledby': 'plans-title' },
      h('div', { className: 'section-head' }, h('div', null, h('div', { className: 'eyebrow' }, 'Study plans · 选一个节奏'), h('h2', { id: 'plans-title' }, '三种节奏，选适合自己的那一个'), h('p', null, '计划是路标，不是打卡任务。慢一点、在实验上多停一会儿，通常比赶完章节更有收获。'))),
      h(
        'div',
        { className: 'plan-grid' },
        STUDY_PLANS.map((plan, pi) =>
          h(
            'details',
            { key: plan.id, className: `plan-card${pi === 0 ? ' open' : ''}`, open: pi === 0 },
            h('summary', null, h('span', { className: 'plan-icon' }, h(Icon, { name: PLAN_ICONS[pi % 3] })), h('span', { className: 'plan-summary-copy' }, h('strong', null, plan.name), h('small', null, plan.audience)), h('span', { className: 'plan-badge' }, plan.badge), h(Icon, { name: 'chevronDown', className: 'plan-chev' })),
            h(
              'div',
              { className: 'plan-body' },
              h('p', { className: 'plan-desc' }, plan.summary),
              h(
                'ol',
                { className: 'plan-steps' },
                plan.steps.map((step, si) =>
                  h(
                    'li',
                    { className: 'plan-step', key: si },
                    h('div', { className: 'plan-period' }, step.period),
                    h(
                      'div',
                      { className: 'plan-step-body' },
                      h('strong', null, step.title),
                      h('p', null, step.detail),
                      h('div', { className: 'plan-topics' }, step.topicIds.map((id) => { const t = TOPIC_MAP[id]; return t ? h(Link, { key: id, to: `/topic/${t.id}` }, `${t.number} · ${t.shortTitle || t.title}`) : null; }))
                    )
                  )
                )
              )
            )
          )
        )
      )
    ),
    h(
      'section',
      { className: 'faq-section', 'aria-labelledby': 'faq-title' },
      h('div', { className: 'section-head' }, h('div', null, h('div', { className: 'eyebrow' }, 'Beginner FAQ'), h('h2', { id: 'faq-title' }, '刚开始，你可能会问'), h('p', null, '这些是零基础学习者最常遇到的疑惑；如果仍然卡住，把问题具体到某一章、某一节或某个报错。'))),
      h('div', { className: 'faq-list' }, FAQS.map((f, i) => h('details', { className: 'faq-item', key: i }, h('summary', null, h('span', null, f.q), h(Icon, { name: 'chevronDown' })), h('p', null, f.a))))
    ),
    h(
      'div',
      { className: 'home-cta' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Practice makes progress'), h('h2', null, '看懂不算会，写出来才算。'), h('p', null, `${LABS.length} 个实验从 NumPy 基础一路覆盖到反向传播、自注意力、强化学习与公平性审计；每个实验都给出目标、代码、实际输出和进阶挑战。`)),
      h('div', { className: 'home-cta-actions' }, h(Link, { className: 'btn btn-lime btn-lg', to: '/labs' }, '打开代码实验室 ', h(Icon, { name: 'arrowRight' })))
    )
  );
}
