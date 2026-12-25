/* =========================================================
   component/pages/RoadmapPage.js — 学习路线视图 (#/learning-path/roadmap)
   支持每篇章独立从 01 开始排序 + 大于 2 个章节按钮默认折叠、点击展开
   ========================================================= */
import React, { Fragment, useState } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, pad2 } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;
const PLAN_ICONS = ['compass', 'calendar', 'map'];
const COLLAPSE_THRESHOLD = 2;

function StageChapterButton({ topic, localIndex, done }) {
  return h(
    Link,
    {
      className: `stage-chapter${done ? ' is-done' : ''}`,
      to: `/topic/${topic.id}`,
      style: { '--c': topic.accent, '--soft': topic.soft }
    },
    h('span', { className: 'stage-chapter-no' }, pad2(localIndex + 1)),
    h(
      'span',
      { className: 'stage-chapter-copy' },
      h(
        'strong',
        null,
        topic.title,
        done && h('span', { className: 'stage-done-pill' }, h(Icon, { name: 'check' }), '已学')
      ),
      h('small', null, topic.subtitle)
    ),
    h('span', { className: 'stage-chapter-meta' }, h(Icon, { name: 'clock' }), ` ${topic.minutes} 分钟${topic.level ? ` · ${topic.level}` : ''}`),
    h(Icon, { name: 'chevronRight' })
  );
}

function StageChapterGroup({ stageId, chapters, topicProgress }) {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = chapters.length > COLLAPSE_THRESHOLD;
  const visibleChapters = canCollapse ? chapters.slice(0, COLLAPSE_THRESHOLD) : chapters;
  const extraChapters = canCollapse ? chapters.slice(COLLAPSE_THRESHOLD) : [];
  const hiddenCount = extraChapters.length;

  return h(
    'div',
    { className: `stage-chapters-wrap${canCollapse ? (expanded ? ' is-expanded' : ' is-collapsed') : ''}` },
    h(
      'div',
      { className: 'stage-chapters' },
      visibleChapters.map((t, idx) =>
        h(StageChapterButton, {
          key: t.id,
          topic: t,
          localIndex: idx,
          done: topicProgress(t).done
        })
      )
    ),
    canCollapse && h(
      'div',
      {
        id: `stage-extra-${stageId}`,
        className: `stage-chapters-collapse${expanded ? ' open' : ''}`,
        'aria-hidden': String(!expanded)
      },
      h(
        'div',
        { className: 'stage-chapters-collapse-inner' },
        h(
          'div',
          { className: 'stage-chapters stage-chapters-extra' },
          extraChapters.map((t, idx) =>
            h(StageChapterButton, {
              key: t.id,
              topic: t,
              localIndex: COLLAPSE_THRESHOLD + idx,
              done: topicProgress(t).done
            })
          )
        )
      )
    ),
    canCollapse && h(
      'button',
      {
        type: 'button',
        className: `stage-collapse-btn${expanded ? ' expanded' : ''}`,
        'aria-expanded': String(expanded),
        'aria-controls': `stage-extra-${stageId}`,
        onClick: () => setExpanded((v) => !v)
      },
      h(
        'span',
        { className: 'stage-collapse-label' },
        expanded
          ? `收起其余 ${hiddenCount} 个章节`
          : `展开其余 ${hiddenCount} 个章节（03 – ${pad2(chapters.length)}）`
      ),
      h(
        'span',
        { className: 'stage-collapse-pill' },
        expanded ? '收起' : `+${hiddenCount}`,
        h(Icon, { name: 'chevronDown', className: 'stage-collapse-chev' })
      )
    )
  );
}

export function RoadmapPage() {
  const { course, topicProgress } = useApp();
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
    h('div', { className: 'roadmap-tip' }, h(Icon, { name: 'bulb' }), h('div', null, h('b', null, '怎么用这条路线？'), ' 每章建议按“读讲解 → 跑代码实验 → 做练习 → 完成章节标记”的顺序。每个篇章下按 01 起独立编号，超过两章默认折叠，点击即可展开全部。')),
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
        h(StageChapterGroup, { stageId: m.id, chapters: list, topicProgress })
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
      h('div', { className: 'home-cta-actions' }, h(Link, { className: 'btn btn-lime btn-lg', to: '/practice/labs' }, '打开代码实验室 ', h(Icon, { name: 'arrowRight' })))
    )
  );
}
