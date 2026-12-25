/* =========================================================
   component/Topbar.js — 顶部导航栏（精简图标搜索 + 登录入口按钮）
   ========================================================= */
import React, { Fragment, useState, useEffect } from 'react';
import { useRouter, Link } from '../Router/index.js';
import { useApp } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function ReadingProgress() {
  const { route } = useRouter();
  const [pct, setPct] = useState(0);
  const active = route.name === 'topic';

  useEffect(() => {
    function update() {
      if (!active) {
        setPct(0);
        return;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      setPct(value);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [active, route.param]);

  return h(
    'div',
    { className: `reading-progress${active ? ' active' : ''}`, id: 'reading-progress', 'aria-hidden': 'true' },
    h('i', { style: { width: `${pct.toFixed(1)}%` } })
  );
}

function maskAccount(acc) {
  const s = String(acc || '');
  if (s.includes('@')) {
    const [name, domain] = s.split('@');
    return `${name.slice(0, 3)}${name.length > 3 ? '…' : ''}@${domain}`;
  }
  if (s.length >= 11) {
    return `${s.slice(0, 3)}****${s.slice(-4)}`;
  }
  return s;
}

export function Topbar() {
  const { route } = useRouter();
  const {
    course,
    mobileNavOpen,
    setMobileNavOpen,
    setSearchOpen,
    setLoginModalOpen,
    authUser,
    logoutAccount
  } = useApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  let crumbContent;
  if (!route.isValid) {
    crumbContent = h(
      Fragment,
      null,
      h('span', { className: 'crumb-parent' }, 'ML 研习手册'),
      h('span', { className: 'sep' }, '/'),
      h('strong', null, '页面走丢了')
    );
  } else if (route.name === 'topic') {
    const topic = course.TOPIC_MAP[route.param];
    crumbContent = h(
      Fragment,
      null,
      h(Link, { className: 'crumb-parent', to: '/learning-path' }, '学习路径'),
      h('span', { className: 'sep' }, '/'),
      h(Link, { className: 'crumb-parent', to: '/learning-path/tutorials' }, '全部教程'),
      h('span', { className: 'sep' }, '/'),
      h('strong', null, topic ? (topic.shortTitle || topic.title) : '章节不存在')
    );
  } else {
    const meta = route.meta || { crumbParent: 'ML 研习手册', label: '学习首页' };
    crumbContent = h(
      Fragment,
      null,
      meta.crumbParentPath
        ? h(Link, { className: 'crumb-parent', to: meta.crumbParentPath }, meta.crumbParent)
        : h('span', { className: 'crumb-parent' }, meta.crumbParent),
      h('span', { className: 'sep' }, '/'),
      h('strong', null, meta.label)
    );
  }

  return h(
    'header',
    { className: `topbar${scrolled ? ' scrolled' : ''}`, id: 'topbar' },
    h(
      'div',
      { className: 'topbar-inner' },
      h(
        'button',
        {
          className: 'menu-btn',
          id: 'menu-btn',
          type: 'button',
          'aria-label': '打开导航菜单',
          'aria-controls': 'sidebar',
          'aria-expanded': String(mobileNavOpen),
          onClick: () => setMobileNavOpen((open) => !open)
        },
        h(Icon, { name: 'menu', strokeWidth: 1.9 })
      ),
      h('div', { className: 'crumb', id: 'crumb', 'aria-label': '当前位置' }, crumbContent),
      h('div', { className: 'topbar-spacer' }),
      h(
        'button',
        {
          className: 'search-trigger search-icon-only',
          id: 'search-trigger',
          type: 'button',
          title: '搜索教程、代码、概念（Ctrl + K）',
          'aria-label': '搜索教程、代码、概念与练习',
          onClick: () => {
            setMobileNavOpen(false);
            setSearchOpen(true);
          }
        },
        h(Icon, { name: 'search', strokeWidth: 2 })
      ),
      authUser
        ? h(
          'div',
          { className: 'auth-user-pill' },
          h('span', { className: 'auth-user-name', title: authUser.account }, h(Icon, { name: 'user', strokeWidth: 1.9 }), h('span', null, maskAccount(authUser.account))),
          h(
            'button',
            {
              type: 'button',
              className: 'auth-logout-btn',
              title: '退出登录',
              'aria-label': '退出登录',
              onClick: logoutAccount
            },
            h(Icon, { name: 'logOut', strokeWidth: 1.9 })
          )
        )
        : h(
          'button',
          {
            type: 'button',
            className: 'auth-trigger-btn',
            id: 'login-trigger',
            onClick: () => {
              setMobileNavOpen(false);
              setSearchOpen(false);
              setLoginModalOpen(true);
            }
          },
          h(Icon, { name: 'user', strokeWidth: 1.9 }),
          h('span', null, '登录')
        )
    )
  );
}
