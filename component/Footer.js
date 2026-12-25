/* =========================================================
   component/Footer.js — 页脚、全局提示 Toast 与回到顶部按钮
   ========================================================= */
import React, { useState, useEffect } from 'react';
import { useApp } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function Footer() {
  return h(
    'footer',
    { className: 'page-footer' },
    h(
      'div',
      { className: 'container' },
      h('span', null, h('b', null, 'ML 研习手册'), ' · 从第一行 Python 到第一个深度学习项目。'),
      h('span', null, '以 COE 4SL4 课件为主线，补充先修、代码实验、项目与工程实践 · 仅用于学习')
    )
  );
}

export function Toast() {
  const { toastState } = useApp();
  const cls = ['toast', toastState.kind, toastState.visible ? 'show' : ''].filter(Boolean).join(' ');
  return h('div', { className: cls, id: 'toast', role: 'status', 'aria-live': 'polite' }, toastState.message);
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY >= 560);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  function handleClick() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  return h(
    'button',
    {
      type: 'button',
      className: 'back-to-top',
      id: 'back-to-top',
      'aria-label': '回到页面顶部',
      hidden: !visible,
      onClick: handleClick
    },
    h(Icon, { name: 'arrowUp', strokeWidth: 2 })
  );
}
