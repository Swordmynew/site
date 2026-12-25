/* =========================================================
   component/pages/LearningPathPage.js — 学习路径父路由布局与概览页
   ========================================================= */
import React, { Fragment } from 'react';
import { Link, Outlet, useRouter } from '../../Router/index.js';
import { useApp } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

const SUB_TABS = [
  { name: 'learning-path', to: '/learning-path', label: '路径概览', icon: 'compass' },
  { name: 'roadmap', to: '/learning-path/roadmap', label: '学习路线', icon: 'map' },
  { name: 'tutorials', to: '/learning-path/tutorials', label: '全部教程', icon: 'layers' }
];

export function LearningPathLayout() {
  const { route } = useRouter();

  return h(
    Fragment,
    null,
    h(
      'nav',
      { className: 'subroute-tabs', 'aria-label': '学习路径导航' },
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

export function LearningPathIndex() {
  const { course, stats, topicProgress } = useApp();
  const { DATA, MODULES, TOPICS, STUDY_PLANS, FAQS } = course;
  const sampleTags = ['Python 与 NumPy', '线性回归', '决策树', 'PyTorch', 'CNN', 'Transformer'];

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h(
        'div',
        null,
        h('div', { className: 'eyebrow' }, 'Learning Path · 学习路径'),
        h('h1', null, '学习路径'),
        h('p', null, '按阶段规划学习节奏，或直接进入教材目录逐章精读。两条入口配合使用，从零基础稳步过渡到深度学习与工程实践。')
      ),
      h(
        'div',
        { className: 'mode-head-side' },
        h('span', { className: 'chip accent' }, h(Icon, { name: 'layers' }), ` 已学完 ${stats.completed} / ${TOPICS.length} 章`)
      )
    ),
    h(
      'div',
      { className: 'lp-feature-grid' },
      /* 卡片一：学习路线 */
      h(
        Link,
        { className: 'lp-feature-card lp-roadmap-card', to: '/learning-path/roadmap' },
        h(
          'div',
          { className: 'lp-card-head' },
          h('span', { className: 'lp-card-icon' }, h(Icon, { name: 'map' })),
          h('span', { className: 'lp-card-badge' }, '推荐先看 · 路线规划')
        ),
        h('h2', null, '学习路线'),
        h('p', null, `把 ${TOPICS.length} 章内容拆成 ${MODULES.length} 个递进篇章，附 ${STUDY_PLANS.length} 套学习节奏计划与 ${FAQS.length} 个零基础常见答疑，帮你明确先学什么、后学什么。`),
        h(
          'div',
          { className: 'lp-stage-rail', 'aria-hidden': 'true' },
          MODULES.map((m) =>
            h('span', { key: m.id, className: 'lp-stage-node' }, h('b', null, m.number), m.label.replace(/篇$/, ''))
          )
        ),
        h(
          'div',
          { className: 'lp-card-foot' },
          h(
            'div',
            { className: 'lp-card-metrics' },
            h('span', null, h(Icon, { name: 'compass' }), ` ${MODULES.length} 大篇章`),
            h('span', null, h(Icon, { name: 'calendar' }), ` ${STUDY_PLANS.length} 套学习计划`),
            h('span', null, h(Icon, { name: 'bulb' }), ` ${FAQS.length} 个新手 FAQ`)
          ),
          h('span', { className: 'lp-card-cta' }, '查看学习路线 ', h(Icon, { name: 'arrowRight' }))
        )
      ),

      /* 卡片二：全部教程 */
      h(
        Link,
        { className: 'lp-feature-card lp-tutorials-card', to: '/learning-path/tutorials' },
        h(
          'div',
          { className: 'lp-card-head' },
          h('span', { className: 'lp-card-icon accent-blue' }, h(Icon, { name: 'layers' })),
          h('span', { className: 'lp-card-badge soft-blue' }, '系统教材 · 自由查阅')
        ),
        h('h2', null, '全部教程'),
        h('p', null, `覆盖 ${TOPICS.length} 章、${DATA.meta.sectionCount || 173} 节教科书体精讲，支持按学习阶段快速筛选章节，随时查看每章掌握度与实验配置。`),
        h(
          'div',
          { className: 'lp-progress-box' },
          h(
            'div',
            { className: 'lp-progress-top' },
            h('span', null, '当前整体学习进度'),
            h('strong', null, `${stats.mastery}% · ${stats.completed}/${TOPICS.length} 章`)
          ),
          h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${stats.mastery}%` } })),
          h(
            'div',
            { className: 'lp-topic-tags' },
            sampleTags.map((tag) => h('span', { key: tag }, tag))
          )
        ),
        h(
          'div',
          { className: 'lp-card-foot' },
          h(
            'div',
            { className: 'lp-card-metrics' },
            h('span', null, h(Icon, { name: 'files' }), ` ${TOPICS.length} 章精讲`),
            h('span', null, h(Icon, { name: 'sigma' }), ` ${DATA.meta.formulaCount || 245} 条公式`)
          ),
          h('span', { className: 'lp-card-cta' }, '浏览全部教程 ', h(Icon, { name: 'arrowRight' }))
        )
      )
    ),
    h(
      'section',
      { style: { marginTop: '38px' }, 'aria-labelledby': 'lp-stages-title' },
      h(
        'div',
        { className: 'section-head', style: { marginTop: 0 } },
        h('div', null, h('div', { className: 'eyebrow' }, '6 Stages Overview'), h('h2', { id: 'lp-stages-title' }, '六个阶段一览'), h('p', null, '按阶段循序推进，每学完一章都会自动累计你的学习进度。')),
        h(Link, { className: 'btn btn-outline btn-sm', to: '/learning-path/roadmap' }, '进入学习路线 ', h(Icon, { name: 'arrowRight' }))
      ),
      h(
        'div',
        { className: 'journey-grid' },
        MODULES.map((m) => {
          const list = TOPICS.filter((t) => t.module === m.id);
          const doneCount = list.filter((t) => topicProgress(t).done).length;
          return h(
            Link,
            { key: m.id, className: 'journey-card', to: '/learning-path/roadmap' },
            h('div', { className: 'journey-top' }, h('span', { className: 'journey-no' }, m.number), h('span', { className: 'journey-en' }, m.english)),
            h('h3', null, m.label),
            h('p', null, m.description),
            h('div', { className: 'journey-foot' }, h('span', null, `${list.length} 章 · 已完成 ${doneCount} 章`), h(Icon, { name: 'arrowRight' }))
          );
        })
      )
    )
  );
}
