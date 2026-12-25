/* =========================================================
   component/TopicCard.js — 通用章节卡片组件
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../Router/index.js';
import { useApp, moduleOf } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function TopicCard({ topic }) {
  const { course, topicProgress } = useApp();
  const p = topicProgress(topic);
  const m = moduleOf(topic);
  const labCount = course.LABS.filter((l) => l.topicId === topic.id).length;

  const facts = [];
  if (labCount) facts.push(h('span', { key: 'lab' }, h('b', null, labCount), ' 个实验'));
  if (course.VISUAL_TOPICS.has(topic.id)) facts.push(h('span', { key: 'vis' }, '交互图解'));
  if (topic._pages > 0) facts.push(h('span', { key: 'pages' }, h('b', null, topic._pages), ' 页课件'));
  else facts.push(h('span', { key: 'ext' }, '原创拓展'));
  facts.push(h('span', { key: 'min' }, '约 ', h('b', null, topic.minutes || 35), ' 分钟'));

  return h(
    Link,
    {
      className: 'topic-card',
      to: `/topic/${topic.id}`,
      style: { '--c': topic.accent || '#3158f5', '--soft': topic.soft || '#edf1ff' }
    },
    h(
      'div',
      { className: 'topic-card-top' },
      h('span', { className: 'topic-index' }, `第 ${topic.number} 章 · ${m.label}`),
      h('span', { className: 'topic-family' }, topic.level || topic.family || '教程')
    ),
    p.done && h('span', { className: 'done-mark', title: '已学完本章' }, h(Icon, { name: 'check' })),
    h('h3', null, topic.title),
    h('p', { className: 'topic-sub' }, topic.subtitle),
    h(
      'div',
      { className: 'topic-card-foot' },
      h(
        'div',
        { className: 'topic-card-meta' },
        facts.map((el, i) => h(Fragment, { key: i }, i > 0 && h('span', { className: 'dot' }), el))
      ),
      h(
        'div',
        { className: 'topic-card-progress', title: '本章进度由已学完、概念卡片与练习情况综合计算' },
        h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${p.mastery}%` } })),
        h('span', null, `${p.mastery}%`)
      )
    )
  );
}
