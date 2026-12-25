/* =========================================================
   component/pages/ProgressPage.js — 学习档案视图 (#/progress)
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, formatTime } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function ProgressPage() {
  const { course, progress, stats, topicProgress, exportProgress, resetProgress } = useApp();
  const { TOPICS, LABS, ALL_CARDS } = course;

  let headline = '从第一课开始，把每一步都算数。';
  if (stats.mastery >= 82) headline = '学得很扎实，去项目里检验一下。';
  else if (stats.mastery >= 45) headline = '节奏不错，继续读、写、练。';
  else if (stats.completed > 0) headline = '已经开始了，保持这个节奏。';

  const donePct = TOPICS.length ? Math.round((stats.completed / TOPICS.length) * 100) : 0;
  const labsPct = LABS.length ? Math.round((stats.labsDone / LABS.length) * 100) : 0;
  const cardsPct = ALL_CARDS.length ? Math.round((stats.cardsKnown / ALL_CARDS.length) * 100) : 0;
  const recentAttempts = (progress.attempts || []).slice(0, 8);

  return h(
    Fragment,
    null,
    h('div', { className: 'mode-head' }, h('div', null, h('div', { className: 'eyebrow' }, 'Your learning notes'), h('h1', null, '学习档案'), h('p', null, '所有进度只保存在这台设备的浏览器里。它像学习手账，帮你记下已经走过哪里、下一步可以做什么。')), h('div', { className: 'mode-head-side' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'sparkles' }), ` 总学习进度 ${stats.mastery}%`))),
    h(
      'div',
      { className: 'progress-top' },
      h('section', { className: 'mastery-panel' }, h('div', { className: 'ring', style: { '--p': stats.mastery } }, h('div', null, h('strong', null, `${stats.mastery}%`), h('small', null, '总学习进度'))), h('div', { className: 'mastery-copy' }, h('div', { className: 'eyebrow' }, 'Your learning journey'), h('h2', null, headline), h('p', null, `总学习进度是 ${TOPICS.length} 章进度的平均。每章 = 已学完 35% + 概念卡片 35% + 练习答对比例 30%；代码实验完成情况单独记录。`))),
      h(
        'section',
        { className: 'metric-panel', 'aria-label': '四项学习指标' },
        h('div', { className: 'metric-line' }, h('span', { className: 'metric-ico' }, h(Icon, { name: 'files' })), h('div', { className: 'metric-info' }, h('div', { className: 'metric-info-top' }, h('span', null, '已学完章节'), h('b', null, `${stats.completed} / ${TOPICS.length}`)), h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${donePct}%` } })))),
        h('div', { className: 'metric-line' }, h('span', { className: 'metric-ico' }, h(Icon, { name: 'code' })), h('div', { className: 'metric-info' }, h('div', { className: 'metric-info-top' }, h('span', null, '已完成代码实验'), h('b', null, `${stats.labsDone} / ${LABS.length}`)), h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${labsPct}%` } })))),
        h('div', { className: 'metric-line' }, h('span', { className: 'metric-ico' }, h(Icon, { name: 'cards' })), h('div', { className: 'metric-info' }, h('div', { className: 'metric-info-top' }, h('span', null, '已记住概念卡片'), h('b', null, `${stats.cardsKnown} / ${ALL_CARDS.length}`)), h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${cardsPct}%` } })))),
        h('div', { className: 'metric-line' }, h('span', { className: 'metric-ico' }, h(Icon, { name: 'target' })), h('div', { className: 'metric-info' }, h('div', { className: 'metric-info-top' }, h('span', null, '练习答对比例'), h('b', null, stats.accuracy == null ? '暂无练习' : `${stats.accuracy}%`)), h('div', { className: 'progress-track' }, h('i', { style: { '--p': `${stats.accuracy || 0}%` } }))))
      )
    ),
    h(
      'section',
      { className: 'progress-panel' },
      h('div', { className: 'panel-head' }, h('h2', null, '各章进度'), h('small', null, '章节进度 / 概念卡片 / 练习答对比例')),
      TOPICS.map((t) => {
        const p = topicProgress(t);
        return h(
          Link,
          { key: t.id, className: 'progress-topic', to: `/topic/${t.id}`, style: { '--c': t.accent } },
          h('span', { className: 'progress-topic-no' }, t.number),
          h('span', { className: 'progress-topic-name' }, `${t.shortTitle || t.title}${p.done ? ' ✓' : ''}`),
          h('span', { className: 'progress-mini mini-mastery', title: '章节学习进度' }, h('span', { className: 'progress-track' }, h('i', { style: { '--p': `${p.mastery}%` } })), h('span', null, `${p.mastery}%`)),
          h('span', { className: 'progress-mini mini-cards', title: '概念卡片' }, h('span', { className: 'progress-track' }, h('i', { style: { '--p': `${p.cardsPct}%` } })), h('span', null, `${p.cardsKnown}/${p.cardsTotal}`)),
          h('span', { className: 'progress-mini mini-quiz', title: '练习答对比例' }, h('span', { className: 'progress-track' }, h('i', { style: { '--p': `${p.quizAcc == null ? 0 : p.quizAcc}%` } })), h('span', null, p.quizAcc == null ? '—' : `${p.quizAcc}%`))
        );
      })
    ),
    h(
      'div',
      { className: 'activity-layout' },
      h(
        'section',
        { className: 'progress-panel', style: { marginBottom: 0 } },
        h('div', { className: 'panel-head' }, h('h2', null, '最近练习'), h('small', null, progress.attempts.length ? `最近 ${Math.min(8, progress.attempts.length)} 次` : '')),
        recentAttempts.length > 0
          ? h('ul', { className: 'attempt-list' }, recentAttempts.map((a, i) => {
            const pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
            return h('li', { key: `${a.at}-${i}` }, h('span', { className: 'attempt-ico' }, h(Icon, { name: a.mode === 'wrong' ? 'refresh' : 'target' })), h('div', { className: 'attempt-main' }, h('strong', null, a.label || '练习'), h('small', null, formatTime(a.at))), h('span', { className: `attempt-score ${pct >= 80 ? 'good' : pct < 60 ? 'low' : ''}` }, `${a.score} / ${a.total}`));
          }))
          : h('div', { className: 'empty-inline' }, '还没有完成过一组练习。', h(Link, { className: 'text-link', to: '/quiz' }, '现在去练习场 →'))
      ),
      h(
        'aside',
        { className: 'data-card' },
        h('h3', null, '把学习手账握在自己手里'),
        h('p', null, '进度默认保存在浏览器 local storage 中，不会跨设备同步。你可以导出为 JSON 做备份；换浏览器后导入功能暂未提供，导出文件可留作记录。'),
        h('div', { className: 'data-actions' }, h('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: exportProgress }, h(Icon, { name: 'download' }), ' 导出记录'), h('button', { type: 'button', className: 'btn btn-danger btn-sm', onClick: resetProgress }, h(Icon, { name: 'refresh' }), ' 重置进度')),
        h('div', { className: 'tip-box', style: { marginTop: '15px' } }, h(Icon, { name: 'info' }), h('div', null, '进度只是学习导航，不是能力评判。能独立讲清一个概念、从零写出代码、完成一个项目，才是更可靠的“学会了”。'))
      )
    )
  );
}
