/* =========================================================
   component/pages/TutorialsPage.js — 全部教程视图 (#/tutorials)
   ========================================================= */
import React, { Fragment } from 'react';
import { useApp } from '../courseStore.js';
import { Icon } from '../Icon.js';
import { TopicCard } from '../TopicCard.js';

const h = React.createElement;

export function TutorialsPage() {
  const { course, topicFilter, setTopicFilter } = useApp();
  const { DATA, TOPICS, MODULES } = course;
  const active = topicFilter || 'all';
  const filtered = TOPICS.filter((t) => active === 'all' || t.module === active);
  const filters = [
    { id: 'all', label: `全部教程 · ${TOPICS.length}` },
    ...MODULES.map((m) => ({ id: m.id, label: m.label }))
  ];

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Curriculum · 25 chapters'), h('h1', null, '全部教程'), h('p', null, '25 章按学习顺序编排：零基础先修 → 机器学习基础 → 经典模型 → 深度学习 → 强化学习 → 工程与责任。每一章都可以独立阅读与动手。')),
      h('div', { className: 'mode-head-side' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'layers' }), ` ${TOPICS.length} 章 · ${DATA.meta.sectionCount || 0} 节`))
    ),
    h(
      'div',
      { className: 'filter-row tutorial-filters', role: 'group', 'aria-label': '按学习阶段筛选教程' },
      filters.map((f) =>
        h('button', { key: f.id, type: 'button', className: `filter-chip${active === f.id ? ' active' : ''}`, 'aria-pressed': String(active === f.id), onClick: () => setTopicFilter(f.id) }, f.label)
      )
    ),
    h('p', { className: 'filter-summary' }, `正在显示 ${filtered.length} 章。${active === 'all' ? '建议按从上到下的顺序学习。' : '学完本章后，可在学习路线里回到主线。'}`),
    h('div', { className: 'topic-grid' }, filtered.map((topic) => h(TopicCard, { key: topic.id, topic })))
  );
}
