/* =========================================================
   Router/index.js — 路由表视图分发（支持 "/" 重定向与嵌套子路由）
   ========================================================= */
import React, { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useRouter } from './RouterContext.js';
import { DEFAULT_PATH } from './routes.js';

export { SIDEBAR_GROUPS, ROUTE_LIST, ROUTE_MAP, VALID_ROUTES, DEFAULT_PATH, normalizePath, parseLocation } from './routes.js';
export { RouterProvider, useRouter, Link, NavLink } from './RouterContext.js';
export { Outlet };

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
        /* 1. 根路径 "/" 自动重定向到 "/home" */
        h(Route, { path: '/', element: h(Navigate, { to: DEFAULT_PATH, replace: true }) }),
        h(Route, { path: '/home', element: renderPage(views.home, 'home') }),

        /* 2. 学习路径父路由及其子路由（学习路线 / 全部教程） */
        h(
          Route,
          { path: '/learning-path', element: renderPage(views.learningPathLayout, 'learning-path-layout') },
          h(Route, { index: true, element: renderPage(views.learningPathIndex, 'learning-path-index') }),
          h(Route, { path: 'roadmap', element: renderPage(views.roadmap, 'roadmap') }),
          h(Route, { path: 'tutorials', element: renderPage(views.tutorials, 'tutorials') })
        ),

        /* 3. 动手实践父路由及其子路由（代码实验 / 项目实战） */
        h(
          Route,
          { path: '/practice', element: renderPage(views.practiceLayout, 'practice-layout') },
          h(Route, { index: true, element: renderPage(views.practiceIndex, 'practice-index') }),
          h(Route, { path: 'labs', element: renderPage(views.labs, 'labs') }),
          h(Route, { path: 'projects', element: renderPage(views.projects, 'projects') })
        ),

        /* 兼容旧路径重定向至新子路由 */
        h(Route, { path: '/roadmap', element: h(Navigate, { to: '/learning-path/roadmap', replace: true }) }),
        h(Route, { path: '/tutorials', element: h(Navigate, { to: '/learning-path/tutorials', replace: true }) }),
        h(Route, { path: '/labs', element: h(Navigate, { to: '/practice/labs', replace: true }) }),
        h(Route, { path: '/projects', element: h(Navigate, { to: '/practice/projects', replace: true }) }),

        /* 其余页面与章节详情路由 */
        h(Route, { path: '/quiz', element: renderPage(views.quiz, 'quiz') }),
        h(Route, { path: '/cheatsheet', element: renderPage(views.cheatsheet, 'cheatsheet') }),
        h(Route, { path: '/cards', element: renderPage(views.cards, 'cards') }),
        h(Route, { path: '/progress', element: renderPage(views.progress, 'progress') }),
        h(Route, { path: '/blog', element: renderPage(views.blog, 'blog') }),
        h(Route, { path: '/register', element: renderPage(views.register, 'register') }),
        h(Route, { path: '/topic/:id', element: renderPage(views.topic, `topic-${route.param || ''}`) }),
        h(Route, { path: '*', element: FallbackComponent ? h(FallbackComponent, { route }) : null })
      )
    )
  );
}
