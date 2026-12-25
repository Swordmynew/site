/* =========================================================
   component/pages/LearningPathPage.js — 学习路径父路由布局与概览页
   子路由：/learning-path/roadmap（学习路线）、/learning-path/tutorials（全部教程）
   ========================================================= */
import React, { Fragment } from 'react';
import { Link, Outlet, useRouter } from '../../Router/index.js';
import { useApp } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

const SUB_TABS = [
  { name: 'learning-path', to: '/learning-path', label: '学习路径概览', icon: 'compass' },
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
      { className: 'subroute-tabs', 'aria-label': '学习路径子路由导航' },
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
        h('p', null, '把「学习路线」与「全部教程」收拢在同一学习脉络下：先按路线把握 6 个阶段的先后顺序，再进入全部教程逐章深读与打卡。')
      ),
      h(
        'div',
        { className: 'mode-head-side' },
        h('span', { className: 'chip accent' }, h(Icon, { name: 'layers' }), ` 已学完 ${stats.completed} / ${TOPICS.length} 章`)
      )
    ),
    h(
      'div',
      { className: 'hub-route-grid' },
      h(
        Link,
        { className: 'hub-route-card hub-primary', to: '/learning-path/roadmap' },
        h(
          'div',
          { className: 'hub-card-top' },
          h('span', { className: 'hub-icon' }, h(Icon, { name: 'map' })),
          h('span', { className: 'chip accent' }, '子路由 · /learning-path/roadmap')
        ),
        h('h2', null, '学习路线'),
        h('p', null, `按 ${MODULES.length} 个阶段循序渐进排布，内置 ${STUDY_PLANS.length} 套学习节奏计划与 ${FAQS.length} 个零基础常见问题，适合规划整体进度。`),
        h(
          'div',
          { className: 'hub-card-meta' },
          h('span', null, `${MODULES.length} 大篇章`),
          h('span', null, `${STUDY_PLANS.length} 套计划`),
          h('span', null, `${FAQS.length} 个 FAQ`)
        ),
        h('div', { className: 'hub-card-cta' }, '进入学习路线 ', h(Icon, { name: 'arrowRight' }))
      ),
      h(
        Link,
        { className: 'hub-route-card hub-secondary', to: '/learning-path/tutorials' },
        h(
          'div',
          { className: 'hub-card-top' },
          h('span', { className: 'hub-icon' }, h(Icon, { name: 'layers' })),
          h('span', { className: 'chip accent' }, '子路由 · /learning-path/tutorials')
        ),
        h('h2', null, '全部教程'),
        h('p', null, `浏览全部 ${TOPICS.length} 章、${DATA.meta.sectionCount || 173} 节教科书体精讲，支持按阶段筛选章节并实时查看每章掌握进度。`),
        h(
          'div',
          { className: 'hub-card-meta' },
          h('span', null, `${TOPICS.length} 章教程`),
          h('span', null, `${DATA.meta.sectionCount || 173} 节精讲`),
          h('span', null, `总进度 ${stats.mastery}%`)
        ),
        h('div', { className: 'hub-card-cta' }, '浏览全部教程 ', h(Icon, { name: 'arrowRight' }))
      )
    ),
    h(
      'section',
      { style: { marginTop: '36px' }, 'aria-labelledby': 'lp-stages-title' },
      h(
        'div',
        { className: 'section-head', style: { marginTop: 0 } },
        h('div', null, h('div', { className: 'eyebrow' }, '6 Stages Overview'), h('h2', { id: 'lp-stages-title' }, '六个阶段一览'), h('p', null, '点击任意阶段可进入「学习路线」展开该篇章下的全部章节按钮。')),
        h(Link, { className: 'btn btn-outline btn-sm', to: '/learning-path/roadmap' }, '前往学习路线 ', h(Icon, { name: 'arrowRight' }))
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
