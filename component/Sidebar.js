/* =========================================================
   component/Sidebar.js — 侧边栏组件（支持父级菜单点击展开与收拢）
   ========================================================= */
import React, { Fragment, useState, useEffect } from 'react';
import { SIDEBAR_GROUPS, Link, NavLink, useRouter } from '../Router/index.js';
import { useApp, pad2 } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function Sidebar() {
  const { route, navigate, isRouteActive } = useRouter();
  const { course, progress, topicProgress, setMobileNavOpen } = useApp();
  const { TOPICS, TOPIC_MAP, LABS, PROJECTS } = course;

  const [openMenus, setOpenMenus] = useState(() => ({
    'learning-path': route.activeNav === 'learning-path',
    practice: route.activeNav === 'practice'
  }));

  // 通过页面内链接或浏览器地址跳转到对应分组路由时，自动展开该父菜单
  useEffect(() => {
    if (route.activeNav === 'learning-path' || route.activeNav === 'practice') {
      setOpenMenus((prev) => (prev[route.activeNav] ? prev : { ...prev, [route.activeNav]: true }));
    }
  }, [route.activeNav]);

  const lastTopic = progress.lastTopic && TOPIC_MAP[progress.lastTopic]
    ? TOPIC_MAP[progress.lastTopic]
    : TOPICS[0];

  const handleCloseMobile = () => setMobileNavOpen(false);

  function handleParentClick(event, item) {
    event.preventDefault();
    const currentlyOpen = Boolean(openMenus[item.name]);
    if (currentlyOpen) {
      // 已展开时点击则收拢子菜单
      setOpenMenus((prev) => ({ ...prev, [item.name]: false }));
      return;
    }
    // 未展开时点击则展开子菜单并跳转至父级页面
    setOpenMenus((prev) => ({ ...prev, [item.name]: true }));
    navigate(item.path);
  }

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
      h(
        NavLink,
        {
          className: 'side-blog-btn',
          to: '/blog',
          navKey: 'blog',
          onClick: handleCloseMobile
        },
        h(Icon, { name: 'blog', strokeWidth: 1.9 }),
        h('span', null, '个人博客'),
        h(Icon, { name: 'arrowRight', className: 'blog-arrow', strokeWidth: 2 })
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
            group.items.map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0;
              const parentActive = isRouteActive(item.name);
              const isOpen = hasChildren && Boolean(openMenus[item.name]);

              if (!hasChildren) {
                return h(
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
                );
              }

              return h(
                'div',
                { key: item.name, className: `nav-group${isOpen ? ' is-open' : ''}` },
                h(
                  'a',
                  {
                    href: `#${item.path}`,
                    className: `nav-link${parentActive ? ' active' : ''}`,
                    'data-nav': item.name,
                    'aria-expanded': String(isOpen),
                    'aria-current': parentActive ? 'page' : undefined,
                    onClick: (e) => handleParentClick(e, item)
                  },
                  h(Icon, { name: item.icon, strokeWidth: 1.8 }),
                  h('span', null, item.label),
                  h(Icon, { name: 'chevronDown', className: 'nav-caret', strokeWidth: 2 })
                ),
                h(
                  'div',
                  { className: `side-subnav-wrap${isOpen ? ' open' : ''}`, 'aria-hidden': String(!isOpen) },
                  h(
                    'div',
                    { className: 'side-subnav-inner' },
                    h(
                      'div',
                      { className: 'side-subnav', role: 'group', 'aria-label': `${item.label}子菜单` },
                      item.children.map((child) => {
                        const childActive = route.name === child.name;
                        return h(
                          Link,
                          {
                            key: child.name,
                            to: child.path,
                            className: `side-sublink${childActive ? ' active' : ''}`,
                            'data-subnav': child.name,
                            tabIndex: isOpen ? 0 : -1,
                            'aria-current': childActive ? 'page' : undefined,
                            onClick: handleCloseMobile
                          },
                          h('span', { className: 'sub-dot', 'aria-hidden': 'true' }),
                          h('span', null, child.label)
                        );
                      })
                    )
                  )
                )
              );
            })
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
