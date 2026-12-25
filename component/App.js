/* =========================================================
   component/App.js — 根应用外壳组件（整合布局、路由与全局快捷键）
   ========================================================= */
import React, { Fragment, useEffect, useCallback, useMemo } from 'react';
import { RouterProvider, AppRouterView } from '../Router/index.js';
import { AppProvider, useApp } from './courseStore.js';
import { Sidebar } from './Sidebar.js';
import { ReadingProgress, Topbar } from './Topbar.js';
import { Footer, Toast, BackToTop } from './Footer.js';
import { SearchModal } from './SearchModal.js';
import { HomePage } from './pages/HomePage.js';
import { RoadmapPage } from './pages/RoadmapPage.js';
import { TutorialsPage } from './pages/TutorialsPage.js';
import { LabsPage } from './pages/LabsPage.js';
import { ProjectsPage } from './pages/ProjectsPage.js';
import { TopicPage } from './pages/TopicPage.js';
import { CardsPage } from './pages/CardsPage.js';
import { QuizPage } from './pages/QuizPage.js';
import { CheatsheetPage } from './pages/CheatsheetPage.js';
import { ProgressPage } from './pages/ProgressPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

const h = React.createElement;

function AppShell() {
  const { course, mobileNavOpen, setMobileNavOpen, searchOpen, setSearchOpen } = useApp();

  const handleBeforeNavigate = useCallback(() => {
    setSearchOpen(false);
    setMobileNavOpen(false);
  }, [setSearchOpen, setMobileNavOpen]);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMobileNavOpen(false);
        setSearchOpen((open) => !open);
        return;
      }
      if (event.key === 'Escape') {
        if (searchOpen) {
          event.preventDefault();
          setSearchOpen(false);
          const trigger = document.getElementById('search-trigger');
          if (trigger) trigger.focus();
          return;
        }
        if (mobileNavOpen) setMobileNavOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, mobileNavOpen, setSearchOpen, setMobileNavOpen]);

  const views = useMemo(() => ({
    home: HomePage,
    roadmap: RoadmapPage,
    tutorials: TutorialsPage,
    labs: LabsPage,
    projects: ProjectsPage,
    topic: TopicPage,
    cards: CardsPage,
    quiz: QuizPage,
    cheatsheet: CheatsheetPage,
    progress: ProgressPage
  }), []);

  return h(
    RouterProvider,
    { onBeforeNavigate: handleBeforeNavigate },
    h(
      Fragment,
      null,
      h('a', { className: 'skip-link', href: '#main' }, '跳到主要内容'),
      h(
        'div',
        { className: 'app-shell', id: 'app-shell' },
        h('div', { className: 'scrim', id: 'scrim', 'aria-hidden': 'true', onClick: () => setMobileNavOpen(false) }),
        h(Sidebar),
        h(ReadingProgress),
        h(
          'div',
          { className: 'page-wrap' },
          h(Topbar),
          h(
            'main',
            { id: 'main', tabIndex: -1 },
            h(AppRouterView, { views, fallback: NotFoundPage, topicMap: course.TOPIC_MAP })
          ),
          h(Footer)
        )
      ),
      h(SearchModal),
      h(Toast),
      h(BackToTop)
    )
  );
}

export function App() {
  return h(AppProvider, null, h(AppShell));
}
