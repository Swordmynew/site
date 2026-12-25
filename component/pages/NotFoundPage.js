/* =========================================================
   component/pages/NotFoundPage.js — 404 兜底视图
   ========================================================= */
import React from 'react';
import { Link } from '../../Router/index.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function NotFoundPage() {
  return h(
    'section',
    { className: 'deck-finished', style: { marginTop: '35px' } },
    h('div', { className: 'finish-icon' }, h(Icon, { name: 'search' })),
    h('h2', null, '没有找到这条学习路径'),
    h('p', null, '可能是链接写错了，或者这个章节已经移动。回到学习首页，从学习路线重新开始吧。'),
    h('div', { className: 'finish-actions' }, h(Link, { className: 'btn btn-primary', to: '/home' }, h(Icon, { name: 'home' }), ' 返回学习首页'))
  );
}
