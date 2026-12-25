/* =========================================================
   component/Sidebar.js — 侧边栏组件（对接 Router/ 侧边栏路由跳转）
   ========================================================= */
import React, { Fragment } from 'react';
import { SIDEBAR_GROUPS, Link, NavLink } from '../Router/index.js';
import { useApp, pad2 } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function Sidebar() {
  const { course, progress, topicProgress, setMobileNavOpen } = useApp();
  const { TOPICS, TOPIC_MAP, LABS, PROJECTS } = course;

  const lastTopic = progress.lastTopic && TOPIC_MAP[progress.lastTopic]
    ? TOPIC_MAP[progress.lastTopic]
    : TOPICS[0];

  const handleCloseMobile = () => setMobileNavOpen(false);

  let resumeCard = null;
  if (lastTopic) {
    const p = topicProgress(lastTopic);
    const isFresh = !progress.lastTopic;
    resumeCard = h(
      Link,
      { className: 'side-resume', to: `/topic/${lastTopic.id}`, onClick: handleCloseMobile },
      h(
        'div',
        { className: 'side-resume-top' },
        h('span', null, isFresh ? '从这里开始' : (p.done ? '已学完 · 可回顾' : '接着上次学')),
        h('span', null, '↗')
      ),
      h('strong', null, `${pad2(Number(lastTopic.number))} · ${lastTopic.shortTitle || lastTopic.title}`),
      h('small', null, p.mastery > 0 ? `本章进度 ${p.mastery}%` : `约 ${lastTopic.minutes || 35} 分钟`),
      h('div', { className: 'side-meter' }, h('i', { style: { '--p': `${p.mastery}%` } }))
    );
  }

  return h(
    'aside',
    { className: 'sidebar', id: 'sidebar', 'aria-label': '主导航' },
    h(
      'div',
      { className: 'sidebar-inner' },
      h(
        Link,
        { className: 'brand', to: '/home', 'aria-label': 'ML 研习手册首页', onClick: handleCloseMobile },
        h('span', { className: 'brand-mark' }, h('span', null, 'ML')),
        h('span', { className: 'brand-text' }, h('strong', null, 'ML 研习手册'), h('small', null, '从零到实战 · 边学边写'))
      ),
      SIDEBAR_GROUPS.map((group, groupIndex) =>
        h(
          Fragment,
          { key: group.id },
          groupIndex > 0 && h('div', { className: 'side-rule', style: { marginTop: '16px', marginBottom: '14px' } }),
          h('div', { className: 'nav-label' }, group.label),
          h(
            'nav',
            { className: 'side-nav', 'aria-label': group.label },
            group.items.map((item) =>
              h(
                NavLink,
                {
                  key: item.name,
                  className: 'nav-link',
                  to: item.path,
                  navKey: item.name,
                  onClick: handleCloseMobile
                },
                h(Icon, { name: item.icon, strokeWidth: 1.8 }),
                h('span', null, item.label)
              )
            )
          )
        )
      ),
      h('div', { className: 'side-rule' }),
      h(
        'div',
        { className: 'side-recent' },
        h('div', { className: 'side-recent-label' }, '继续学习 / CONTINUE'),
        h('div', { id: 'side-recent' }, resumeCard)
      ),
      h(
        'div',
        { className: 'sidebar-foot' },
        h('b', null, `${TOPICS.length} 章`),
        ` · ${LABS.length} 个代码实验 · ${PROJECTS.length} 个项目`,
        h('br'),
        '从 Python 基础到 Transformer 与 MLOps'
      )
    )
  );
}
