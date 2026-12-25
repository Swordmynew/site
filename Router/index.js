/* =========================================================
   Router/index.js — 路由表视图分发（react-router-dom Routes）与标题同步
   ========================================================= */
import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useRouter } from './RouterContext.js';
import { DEFAULT_PATH } from './routes.js';

export { SIDEBAR_GROUPS, ROUTE_LIST, ROUTE_MAP, VALID_ROUTES, DEFAULT_PATH, normalizePath, parseLocation } from './routes.js';
export { RouterProvider, useRouter, Link, NavLink } from './RouterContext.js';

const h = React.createElement;

export function AppRouterView({ views, fallback: FallbackComponent, topicMap }) {
  const { route } = useRouter();

  useEffect(() => {
    if (!route.isValid) {
      document.title = '页面走丢了 · ML 研习手册';
      return;
    }
    if (route.name === 'topic') {
      const topic = topicMap && topicMap[route.param];
      document.title = topic
        ? `${topic.title} · ML 研习手册`
        : '章节不存在 · ML 研习手册';
      return;
    }
    document.title = (route.meta && route.meta.title) || 'ML 研习手册 · 从零学习机器学习与深度学习';
  }, [route.isValid, route.name, route.param, route.meta, topicMap]);

  const renderPage = (PageComp, key) => (PageComp ? h(PageComp, { route, key }) : null);

  return h(
    'div',
    { className: 'view view-enter', key: `${route.name}-${route.param || ''}` },
    h(
      'div',
      { className: 'container' },
      h(
        Routes,
        null,
        h(Route, { path: '/', element: h(Navigate, { to: DEFAULT_PATH, replace: true }) }),
        h(Route, { path: '/home', element: renderPage(views.home, 'home') }),
        h(Route, { path: '/roadmap', element: renderPage(views.roadmap, 'roadmap') }),
        h(Route, { path: '/tutorials', element: renderPage(views.tutorials, 'tutorials') }),
        h(Route, { path: '/labs', element: renderPage(views.labs, 'labs') }),
        h(Route, { path: '/projects', element: renderPage(views.projects, 'projects') }),
        h(Route, { path: '/quiz', element: renderPage(views.quiz, 'quiz') }),
        h(Route, { path: '/cheatsheet', element: renderPage(views.cheatsheet, 'cheatsheet') }),
        h(Route, { path: '/cards', element: renderPage(views.cards, 'cards') }),
        h(Route, { path: '/progress', element: renderPage(views.progress, 'progress') }),
        h(Route, { path: '/topic/:id', element: renderPage(views.topic, `topic-${route.param || ''}`) }),
        h(Route, { path: '*', element: FallbackComponent ? h(FallbackComponent, { route }) : null })
      )
    )
  );
}
