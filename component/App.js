/* =========================================================
   component/App.js — 根应用外壳组件（支持常规布局与注册页独立全屏布局）
   ========================================================= */
import React, { Fragment, useEffect, useCallback, useMemo } from 'react';
import { RouterProvider, AppRouterView, useRouter } from '../Router/index.js';
import { AppProvider, useApp } from './courseStore.js';
import { Sidebar } from './Sidebar.js';
import { ReadingProgress, Topbar } from './Topbar.js';
import { Footer, Toast, BackToTop } from './Footer.js';
import { SearchModal } from './SearchModal.js';
import { LoginModal } from './LoginModal.js';
import { HomePage } from './pages/HomePage.js';
import { LearningPathLayout, LearningPathIndex } from './pages/LearningPathPage.js';
import { PracticeLayout, PracticeIndex } from './pages/PracticePage.js';
import { RoadmapPage } from './pages/RoadmapPage.js';
import { TutorialsPage } from './pages/TutorialsPage.js';
import { LabsPage } from './pages/LabsPage.js';
import { ProjectsPage } from './pages/ProjectsPage.js';
import { TopicPage } from './pages/TopicPage.js';
import { CardsPage } from './pages/CardsPage.js';
import { QuizPage } from './pages/QuizPage.js';
import { CheatsheetPage } from './pages/CheatsheetPage.js';
import { ProgressPage } from './pages/ProgressPage.js';
import { BlogPage } from './pages/BlogPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

const h = React.createElement;

function AppLayout({ views }) {
  const { route } = useRouter();
  const { course, setMobileNavOpen } = useApp();
  const isRegisterPage = route.name === 'register';

  useEffect(() => {
    if (isRegisterPage) {
      document.title = '账号注册 · ML 研习手册';
    }
  }, [isRegisterPage]);

  // 注册页独立全屏渲染：不加载侧边栏、顶部栏、页脚等其它组件，仅保留背景与表单
  if (isRegisterPage) {
    return h(
      Fragment,
      null,
      h('main', { id: 'main', className: 'standalone-main', tabIndex: -1 }, h(RegisterPage)),
      h(LoginModal),
      h(Toast)
    );
  }

  return h(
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
    h(LoginModal),
    h(Toast),
    h(BackToTop)
  );
}

function AppShell() {
  const {
    mobileNavOpen,
    setMobileNavOpen,
    searchOpen,
    setSearchOpen,
    loginModalOpen,
    setLoginModalOpen
  } = useApp();

  const handleBeforeNavigate = useCallback(() => {
    setSearchOpen(false);
    setMobileNavOpen(false);
    setLoginModalOpen(false);
  }, [setSearchOpen, setMobileNavOpen, setLoginModalOpen]);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMobileNavOpen(false);
        setLoginModalOpen(false);
        setSearchOpen((open) => !open);
        return;
      }
      if (event.key === 'Escape') {
        if (loginModalOpen) {
          event.preventDefault();
          setLoginModalOpen(false);
          return;
        }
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
  }, [searchOpen, loginModalOpen, mobileNavOpen, setSearchOpen, setLoginModalOpen, setMobileNavOpen]);

  const views = useMemo(() => ({
    home: HomePage,
    learningPathLayout: LearningPathLayout,
    learningPathIndex: LearningPathIndex,
    practiceLayout: PracticeLayout,
    practiceIndex: PracticeIndex,
    roadmap: RoadmapPage,
    tutorials: TutorialsPage,
    labs: LabsPage,
    projects: ProjectsPage,
    topic: TopicPage,
    cards: CardsPage,
    quiz: QuizPage,
    cheatsheet: CheatsheetPage,
    progress: ProgressPage,
    blog: BlogPage,
    register: RegisterPage
  }), []);

  return h(
    RouterProvider,
    { onBeforeNavigate: handleBeforeNavigate },
    h(AppLayout, { views })
  );
}

export function App() {
  return h(AppProvider, null, h(AppShell));
}
