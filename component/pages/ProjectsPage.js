/* =========================================================
   component/pages/ProjectsPage.js — 项目实战视图 (#/projects)
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../../Router/index.js';
import { useApp } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function ProjectsPage() {
  const { course } = useApp();
  const { PROJECTS, TOPIC_MAP } = course;

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Portfolio projects · 3 tracks'), h('h1', null, '项目实战'), h('p', null, '学习最难的部分是“从教程走到自己能做”。这里有三个循序渐进的完整项目：每一项目标、步骤、数据集、交付物和自评量规都写清楚。')),
      h('div', { className: 'mode-head-side' }, h(Link, { className: 'btn btn-outline', to: '/practice/labs' }, '先做代码实验 ', h(Icon, { name: 'arrowRight' })))
    ),
    h('div', { className: 'project-intro-tip' }, h(Icon, { name: 'target' }), h('span', null, h('b', null, '建议：'), '不要只看步骤。先独立完成一个最小基线，再逐步改进；每个项目都保留实验日志与错误分析，这比最终分数更值钱。')),
    PROJECTS.map((p, idx) => {
      const topics = p.topicIds.map((id) => TOPIC_MAP[id]).filter(Boolean);
      return h(
        'article',
        { className: 'project-card', key: p.id },
        h(
          'div',
          { className: 'project-card-head' },
          h('div', { className: 'project-number' }, p.number),
          h('div', { className: 'project-title-wrap' }, h('div', { className: 'project-kicker' }, `Capstone project · ${p.level}`), h('h2', null, p.title), h('p', null, p.subtitle)),
          h('div', { className: 'project-chip-stack' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'clock' }), ` ${p.duration}`), h('span', { className: 'chip' }, p.level))
        ),
        h('p', { className: 'project-brief' }, p.brief),
        h('div', { className: 'project-skills' }, p.skills.map((s, si) => h('span', { className: 'chip', key: si }, s))),
        h('div', { className: 'project-dataset' }, h(Icon, { name: 'info' }), h('span', null, h('b', null, '数据建议：'), p.dataset)),
        h(
          'details',
          { className: 'project-details', open: idx === 0 },
          h('summary', null, h('span', null, '查看项目步骤、交付物与评分标准'), h(Icon, { name: 'chevronDown' })),
          h(
            'div',
            { className: 'project-details-body' },
            h(
              'div',
              { className: 'project-columns' },
              h('div', null, h('h3', null, '建议步骤'), h('ol', { className: 'project-steps' }, p.steps.map((s, i) => h('li', { key: i }, h('span', { className: 'project-step-no' }, i + 1), h('div', null, h('strong', null, s.title), h('p', null, s.detail)))))),
              h('div', null, h('h3', null, '你需要交付'), h('ul', { className: 'project-deliverables' }, p.deliverables.map((d, i) => h('li', { key: i }, d))), h('h3', { style: { marginTop: '22px' } }, '可选延伸'), h('p', { className: 'project-extension' }, p.extension))
            ),
            h('div', { className: 'project-rubric-wrap' }, h('h3', null, '自评量规'), h('div', { className: 'table-scroll' }, h('table', { className: 'project-rubric' }, h('thead', null, h('tr', null, h('th', null, '评价维度'), h('th', null, '占比'))), h('tbody', null, p.rubric.map((r, i) => h('tr', { key: i }, h('td', null, r.criterion), h('td', null, `${r.weight}%`))))))),
            h('div', { className: 'project-related' }, h('span', null, '相关章节：'), topics.map((t) => h(Link, { key: t.id, to: `/topic/${t.id}` }, `${t.number} · ${t.shortTitle || t.title}`)))
          )
        )
      );
    })
  );
}
