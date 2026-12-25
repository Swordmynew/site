/* ML 研习手册 · 从零学习机器学习与深度学习 — 无依赖前端应用 */
(function () {
  'use strict';

  const DATA = window.COURSE_DATA || { meta: {}, topics: [] };
  const TOPICS = Array.isArray(DATA.topics) ? DATA.topics : [];
  const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
  const STORE_KEY = 'ml-atlas-progress-v1';
  const MODULES = Array.isArray(DATA.modules) ? DATA.modules : [];
  const MODULE_MAP = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  const LABS = Array.isArray(DATA.labs) ? DATA.labs : [];
  const LAB_MAP = Object.fromEntries(LABS.map((l) => [l.id, l]));
  const PROJECTS = Array.isArray(DATA.projects) ? DATA.projects : [];
  const QUICK_REFS = Array.isArray(DATA.quickRefs) ? DATA.quickRefs : [];
  const STUDY_PLANS = Array.isArray(DATA.studyPlans) ? DATA.studyPlans : [];
  const FAQS = Array.isArray(DATA.faqs) ? DATA.faqs : [];
  const SYMBOLS = Array.isArray(DATA.symbols) ? DATA.symbols : [];
  const VISUAL_TOPICS = new Set(['t10', 't19', 't22']);

  const ALL_CARDS = [];
  const ALL_QUIZ = [];
  TOPICS.forEach((t) => {
    t._cards = (t.flashcards || []).map((card, i) => ({
      ...card,
      id: `${t.id}-f${i + 1}`,
      topicId: t.id
    }));
    t._quiz = (t.quiz || []).map((q, i) => ({
      ...q,
      id: `${t.id}-q${i + 1}`,
      topicId: t.id
    }));
    ALL_CARDS.push(...t._cards);
    ALL_QUIZ.push(...t._quiz);
  });
  LABS.forEach((l) => { l._topic = TOPIC_MAP[l.topicId]; });
  const TOTAL_PAGES = TOPICS.reduce((sum, t) => sum + (t._pages || t.pages || 0), 0) || DATA.meta.totalPages || 377;
  const SOURCE_COUNT = TOPICS.reduce((sum, t) => sum + (t.sources || []).length, 0) || DATA.meta.sourceCount || 21;
  TOPICS.forEach((t) => {
    if (!t._pages) t._pages = t.pages;
    if (!t._pages) {
      t._pages = (t.sourceGuides || []).reduce((sum, sg) => {
        const nums = String(sg.pages || '').match(/\d+/g);
        return sum + (nums && nums.length ? Number(nums[nums.length - 1]) : 0);
      }, 0);
    }
  });

  /* ---------- tiny DOM helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));
  const shuffleArray = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pad2 = (n) => String(n).padStart(2, '0');

  const ICONS = {
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    files: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    cards: '<rect x="6" y="5" width="14" height="16" rx="2"/><path d="M3 16V5a2 2 0 0 1 2-2h12M10 10h6M10 14h4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    bulb: '<path d="M9 18h6M10 22h4M8.5 15.5a7 7 0 1 1 7 0c-.8.7-1.5 1.5-1.5 2.5h-4c0-1-.7-1.8-1.5-2.5z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    rotate: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8A7 7 0 0 1 19 9M18 16a7 7 0 0 1-12.9 1"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    sparkles: '<path d="m12 3 1.4 4.2L17.5 9l-4.1 1.8L12 15l-1.4-4.2L6.5 9l4.1-1.8L12 3zM19 16l.7 2.1 2.1.7-2.1.7L19 22l-.7-2.5-2.1-.7 2.1-.7L19 16zM5 14l.7 2.1 2.1.7-2.1.7L5 20l-.7-2.5-2.1-.7 2.1-.7L5 14z"/>',
    alert: '<path d="M10.3 3.6 2.2 17.5A2 2 0 0 0 3.9 20.5h16.2a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 16.5v.01"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16.5 9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v5M8 21h8M9 18h6"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8A7 7 0 0 1 19 9M18 16a7 7 0 0 1-12.9 1"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1.5-4.5 5.5-8 13-9-1 7.5-4.5 11.5-9 13z"/><circle cx="14.5" cy="9.5" r="1.5"/><path d="M5 9c-2 1-2 3-2 3l3 1M15 19c1-2 3-2 3-2l1 3"/>',
    terminal: '<path d="m4 17 6-5-6-5M12 19h8"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    sigma: '<path d="M18 5H6l6 7-6 7h12M15 5v3M15 16v3"/>'
  };
  function icon(name, cls = '') {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
  }

  /* ---------- KaTeX ---------- */
  function tex(latex, display = true) {
    const source = String(latex == null ? '' : latex);
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(source, {
          displayMode: display,
          throwOnError: false,
          strict: 'ignore',
          trust: false
        });
      } catch (err) {
        // Fall through to the readable raw notation below.
      }
    }
    return `<span class="formula-raw">${escapeHtml(source)}</span>`;
  }

  /* ---------- progress data ---------- */
  function defaultProgress() {
    return { completed: {}, labs: {}, cards: {}, quizStats: {}, wrong: {}, attempts: [], lastTopic: null, lastAt: null };
  }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const base = defaultProgress();
      return {
        ...base,
        ...parsed,
        completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
        labs: parsed.labs && typeof parsed.labs === 'object' ? parsed.labs : {},
        cards: parsed.cards && typeof parsed.cards === 'object' ? parsed.cards : {},
        quizStats: parsed.quizStats && typeof parsed.quizStats === 'object' ? parsed.quizStats : {},
        wrong: parsed.wrong && typeof parsed.wrong === 'object' ? parsed.wrong : {},
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : []
      };
    } catch (err) {
      return defaultProgress();
    }
  }
  let progress = loadProgress();
  let storageWarned = false;
  function saveProgress() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    } catch (err) {
      if (!storageWarned) {
        storageWarned = true;
        toast('浏览器禁止了本地存储，这次进度只能保留在页面中。', 'error');
      }
    }
  }

  function topicProgress(topic) {
    const done = Boolean(progress.completed[topic.id]);
    const cardsKnown = topic._cards.filter((c) => Boolean(progress.cards[c.id])).length;
    const cardsPct = topic._cards.length ? (cardsKnown / topic._cards.length) * 100 : 0;
    const stat = progress.quizStats[topic.id];
    const quizAcc = stat && stat.total ? stat.correct / stat.total : 0;
    const mastery = Math.round((done ? 35 : 0) + cardsPct * 0.35 + quizAcc * 100 * 0.30);
    const topicLabs = LABS.filter((l) => l.topicId === topic.id);
    return {
      done,
      cardsKnown,
      cardsTotal: topic._cards.length,
      cardsPct: Math.round(cardsPct),
      quizAcc: stat && stat.total ? Math.round(quizAcc * 100) : null,
      quizTotal: stat ? stat.total : 0,
      labsDone: topicLabs.filter((l) => progress.labs[l.id]).length,
      labsTotal: topicLabs.length,
      mastery: clamp(Math.round(mastery))
    };
  }
  function overallStats() {
    const completed = TOPICS.filter((t) => progress.completed[t.id]).length;
    const labsDone = LABS.filter((l) => progress.labs[l.id]).length;
    const cardsKnown = ALL_CARDS.filter((c) => progress.cards[c.id]).length;
    let answered = 0;
    let correct = 0;
    Object.values(progress.quizStats).forEach((s) => { answered += s.total || 0; correct += s.correct || 0; });
    const masterySum = TOPICS.reduce((sum, t) => sum + topicProgress(t).mastery, 0);
    return {
      completed,
      labsDone,
      cardsKnown,
      answered,
      correct,
      accuracy: answered ? Math.round((correct / answered) * 100) : null,
      wrong: Object.keys(progress.wrong).length,
      mastery: TOPICS.length ? Math.round(masterySum / TOPICS.length) : 0
    };
  }

  /* ---------- UI state ---------- */
  const ui = {
    topicFilter: 'all',
    cards: null,
    quiz: { phase: 'setup', routeKey: null },
    searchOpen: false,
    searchIndex: null,
    searchActive: -1,
    visuals: { gdLr: 0.1, gdW: 3, gdSteps: 0, degree: 3, attentionMasked: true }
  };
  let scrollSpy = null;
  let toastTimer = null;
  let lastRoute = { name: 'home' };

  function toast(message, kind = '') {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.className = `toast show${kind === 'error' ? ' error' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 2600);
  }

  /* ---------- routing ---------- */
  function parseHash() {
    let raw = location.hash || '#/home';
    raw = raw.replace(/^#\/?/, '');
    const pieces = raw.split('?');
    const path = pieces[0] || 'home';
    const query = Object.fromEntries(new URLSearchParams(pieces.slice(1).join('?') || ''));
    const parts = path.split('/').filter(Boolean).map((p) => {
      try { return decodeURIComponent(p); } catch (err) { return p; }
    });
    return { name: parts[0] || 'home', param: parts[1] || null, query };
  }
  const VALID_ROUTES = ['home', 'roadmap', 'tutorials', 'labs', 'projects', 'topic', 'cards', 'quiz', 'cheatsheet', 'progress'];

  function closeMobileNav() {
    document.body.classList.remove('nav-open');
    const btn = $('#menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    syncBodyLock();
  }
  function openMobileNav() {
    document.body.classList.add('nav-open');
    const btn = $('#menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    syncBodyLock();
  }
  function syncBodyLock() {
    document.body.classList.toggle('no-scroll', Boolean(document.body.classList.contains('nav-open') || ui.searchOpen));
  }

  let artObserver;
  function renderRoute(options = {}) {
    const route = parseHash();
    const preserveScroll = Boolean(options.preserveScroll);
    lastRoute = route;
    const cover = $('#cover');
    const isHome = route.name === 'home';
    document.body.classList.toggle('is-home', isHome);
    const isChapter = route.name === 'topic' && Boolean(TOPIC_MAP[route.param]);
    document.body.classList.toggle('is-chapter', isChapter);
    const collection = ['tutorials', 'labs', 'projects', 'cards', 'quiz', 'cheatsheet', 'progress'].includes(route.name);
    document.body.classList.toggle('is-atlas', isHome || route.name === 'roadmap' || isChapter || collection);
    document.body.classList.toggle('is-collection', collection);
    document.body.dataset.page = route.name;
    cover.hidden = !isHome;
    if (isHome && !cover.dataset.loaded) {
      cover.dataset.loaded = 'true';
      const webgl = $('#swarm').getContext('webgl2', {alpha: false, antialias: true, preserveDrawingBuffer: true});
      if (webgl) {
        for (const file of ['scene', 'render', 'world', 'controls']) {
          const script = document.createElement('script');
          script.src = 'orbit/' + file + '.js';
          script.async = false;
          document.body.append(script);
        }
      } else {
        cover.classList.add('still');
      }
    }

    if (scrollSpy) { scrollSpy.disconnect(); scrollSpy = null; }

    if (!VALID_ROUTES.includes(route.name)) {
      $('#main').innerHTML = renderNotFound();
      updateShell(route, '页面走丢了');
      return;
    }
    if (route.name === 'topic' && !TOPIC_MAP[route.param]) {
      $('#main').innerHTML = renderNotFound();
      updateShell(route, '章节不存在');
      return;
    }
    if (route.name === 'cards') prepareCards(route);
    if (route.name === 'quiz') prepareQuiz(route);

    let html = '';
    let crumb = '';
    let activeNav = route.name;
    let title = 'ML 研习手册 · 从零学习机器学习与深度学习';

    if (isHome) {
      html = renderHome();
      crumb = '<span class="crumb-parent">ML 研习手册</span><span class="sep">/</span><strong>学习首页</strong>';
      activeNav = 'home';
    } else if (route.name === 'roadmap') {
      html = renderRoadmap(route.query.stage);
      crumb = '<span class="crumb-parent">学习路径</span><span class="sep">/</span><strong>学习路线</strong>';
      activeNav = 'roadmap'; title = '学习路线 · ML 研习手册';
    } else if (route.name === 'tutorials') {
      html = renderTutorials();
      crumb = '<span class="crumb-parent">学习路径</span><span class="sep">/</span><strong>全部教程</strong>';
      activeNav = 'tutorials'; title = '全部教程 · ML 研习手册';
    } else if (route.name === 'labs') {
      html = renderLabs();
      crumb = '<span class="crumb-parent">动手实践</span><span class="sep">/</span><strong>代码实验</strong>';
      activeNav = 'labs'; title = '代码实验 · ML 研习手册';
    } else if (route.name === 'projects') {
      html = renderProjects();
      crumb = '<span class="crumb-parent">动手实践</span><span class="sep">/</span><strong>项目实战</strong>';
      activeNav = 'projects'; title = '项目实战 · ML 研习手册';
    } else if (route.name === 'topic') {
      const topic = TOPIC_MAP[route.param];
      if (progress.lastTopic !== topic.id) {
        progress.lastTopic = topic.id;
        progress.lastAt = Date.now();
        saveProgress();
      }
      html = renderTopic(topic);
      crumb = `<a class="crumb-parent" href="#/tutorials">全部教程</a><span class="sep">/</span><strong>${escapeHtml(topic.shortTitle || topic.title)}</strong>`;
      activeNav = 'tutorials';
      title = `${topic.title} · ML 研习手册`;
    } else if (route.name === 'cards') {
      html = renderCards();
      crumb = '<span class="crumb-parent">学习工具</span><span class="sep">/</span><strong>概念卡片</strong>';
      activeNav = 'cards';
      title = '概念卡片 · ML 研习手册';
    } else if (route.name === 'quiz') {
      html = renderQuiz();
      crumb = '<span class="crumb-parent">练习与工具</span><span class="sep">/</span><strong>练习场</strong>';
      activeNav = 'quiz';
      title = '练习场 · ML 研习手册';
    } else if (route.name === 'cheatsheet') {
      html = renderCheatsheet();
      crumb = '<span class="crumb-parent">练习与工具</span><span class="sep">/</span><strong>速查手册</strong>';
      activeNav = 'cheatsheet';
      title = '速查手册 · ML 研习手册';
    } else if (route.name === 'progress') {
      html = renderProgress();
      crumb = '<span class="crumb-parent">练习与工具</span><span class="sep">/</span><strong>学习档案</strong>';
      activeNav = 'progress';
      title = '学习档案 · ML 研习手册';
    }

    const main = $('#main');
    main.innerHTML = `<div class="view view-enter"><div class="container">${html}</div></div>`;
    const art = main.querySelector('.folio-art');
    artObserver?.disconnect();
    artObserver = art && drawFolio(art);
    for (const link of $$('.cover-nav a')) {
      if (link.hash === '#/' + (isChapter ? 'tutorials' : route.name)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    $('.cover-nav .practice-nav').classList.toggle('current', ['quiz', 'cards', 'cheatsheet'].includes(route.name));
    $('#crumb').innerHTML = crumb;
    document.title = title;
    $$('.nav-link').forEach((a) => {
      const isActive = a.dataset.nav === activeNav;
      a.classList.toggle('active', isActive);
      if (isActive) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    updateShell(route, null);
    closeMobileNav();
    $('.cover-nav .practice-nav').open = false;

    if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'instant' });
    afterRender(route);
    updateReadingProgress();
  }

  function updateShell(route, override) {
    const last = progress.lastTopic && TOPIC_MAP[progress.lastTopic] ? TOPIC_MAP[progress.lastTopic] : TOPICS[0];
    const side = $('#side-recent');
    if (side && last) {
      const p = topicProgress(last);
      const isFresh = !progress.lastTopic;
      side.innerHTML = `<a class="side-resume" href="#/topic/${last.id}">
        <div class="side-resume-top"><span>${isFresh ? '从这里开始' : (p.done ? '已学完 · 可回顾' : '接着上次学')}</span><span>↗</span></div>
        <strong>${pad2(Number(last.number))} · ${escapeHtml(last.shortTitle || last.title)}</strong>
        <small>${p.mastery > 0 ? `本章进度 ${p.mastery}%` : '约 ' + (last.minutes || 35) + ' 分钟'}</small>
        <div class="side-meter"><i style="--p:${p.mastery}%"></i></div>
      </a>`;
    }
  }

  function afterRender(route) {
    const cardSelect = $('#card-topic');
    if (cardSelect) {
      cardSelect.addEventListener('change', () => {
        const value = cardSelect.value;
        location.hash = value === 'all' ? '#/cards' : `#/cards?topic=${encodeURIComponent(value)}`;
      });
    }
    const quizForm = $('#quiz-form');
    if (quizForm) {
      quizForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const topicSelect = $('#quiz-topic');
        const countSelect = $('#quiz-count');
        const topicId = topicSelect ? topicSelect.value : 'all';
        const n = countSelect ? Number(countSelect.value) || 15 : 15;
        location.hash = `#/quiz?topic=${encodeURIComponent(topicId)}&n=${n}`;
      });
    }
    if (route.name === 'topic') {
      setupScrollSpy();
      if (route.query.s != null && /^\d+$/.test(String(route.query.s))) {
        const target = document.getElementById(`sec-${route.query.s}`);
        if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
      }
      if (route.query.src) {
        const target = document.getElementById(`src-${route.query.src}`);
        if (target) {
          target.open = true;
          requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
        }
      }
      if (route.query.lab) {
        const target = document.getElementById(`lab-${route.query.lab}`);
        if (target) requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          target.classList.add('lab-focus');
        });
      }
    }
    if (route.name === 'roadmap' && route.query.stage) {
      document.getElementById('stage-' + route.query.stage)?.scrollIntoView({behavior: 'instant'});
    }
    if (route.name === 'cheatsheet' && route.query.topic) {
      const target = document.getElementById(`cheat-${route.query.topic}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    if (route.name === 'cheatsheet' && route.query.ref) {
      const target = document.getElementById(`quickref-${route.query.ref}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    bindVisualControls();
    highlightCode();
  }

  function highlightCode() {
    if (window.hljs && typeof window.hljs.highlightElement === 'function') {
      $$('pre code').forEach((el) => {
        if (!el.dataset.highlighted) window.hljs.highlightElement(el);
      });
    }
  }
  function bindVisualControls() {
    const gd = $('[data-visual="gd-lr"]');
    if (gd) gd.addEventListener('change', () => {
      ui.visuals.gdLr = Number(gd.value);
      ui.visuals.gdW = 3;
      ui.visuals.gdSteps = 0;
      renderRoute({ preserveScroll: true });
    });
    const degree = $('[data-visual="bv-degree"]');
    if (degree) degree.addEventListener('change', () => {
      ui.visuals.degree = Number(degree.value);
      renderRoute({ preserveScroll: true });
    });
    const temp = $('[data-visual="attn-temp"]');
    if (temp) temp.addEventListener('change', () => {
      ui.visuals.attnTemp = Number(temp.value);
      renderRoute({ preserveScroll: true });
    });
  }
  function gdAdvance(count) {
    const v = ui.visuals;
    for (let i = 0; i < count && v.gdSteps < 60; i++) {
      v.gdW = v.gdW - (v.gdLr || 0.1) * 2 * v.gdW;
      v.gdSteps += 1;
      if (!Number.isFinite(v.gdW)) { v.gdW = 1e12; break; }
    }
    renderRoute({ preserveScroll: true });
  }
  function updateReadingProgress() {
    const bar = $('#reading-progress');
    const back = $('#back-to-top');
    const active = parseHash().name === 'topic';
    if (bar) {
      bar.classList.toggle('active', active);
      if (active) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        const fill = bar.querySelector('i');
        if (fill) fill.style.width = `${pct.toFixed(1)}%`;
      }
    }
    const home = document.body.classList.contains('is-home');
    const inScene = home && window.scrollY < $('.scene').offsetHeight * 1.24;
    document.body.classList.toggle('in-scene', inScene);
    if (back) back.hidden = window.scrollY < (home ? innerHeight * 1.8 : 560);
  }

  function setupScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.toc-link[data-toc-sec]');
    const sections = $$('.note-card');
    if (!links.length || !sections.length) return;
    const setActive = (index) => {
      links.forEach((link, i) => link.classList.toggle('active', i === index));
    };
    scrollSpy = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        const idx = Number(visible[0].target.dataset.section);
        if (!Number.isNaN(idx)) setActive(idx);
      }
    }, { rootMargin: '-100px 0px -62% 0px', threshold: 0 });
    sections.forEach((section) => scrollSpy.observe(section));
  }

  /* ---------- learning hub ---------- */
  function moduleOf(topic) {
    return MODULE_MAP[topic.module] || { id: topic.module, number: '', label: topic.family || '教程', english: '', description: '' };
  }
  function folioHeader(page, label, title, intro, facts, actions, values = []) {
    return `<header class="folio-hero">
      <canvas class="folio-art" data-topic="${page}" data-values="${values.join(',')}" aria-hidden="true"></canvas>
      <div class="folio-copy">
        <div class="overline">${label}</div>
        <h1>${title}</h1>
        <p>${intro}</p>
        <div class="folio-meta">${facts.join(' <i></i> ')}</div>
        <div class="chapter-buttons">${actions}</div>
      </div>
    </header>`;
  }

  function jumpLink(id, label, primary = true) {
    return `<button type="button" data-action="jump-to" data-target="${id}" class="${primary ? 'start-link' : 'inline-jump'}">${label} <span aria-hidden="true">↓</span></button>`;
  }

  function studyLink() {
    const lesson = TOPIC_MAP[progress.lastTopic] || TOPICS[0];
    return `<a class="start-link" href="#/topic/${lesson.id}">${progress.lastTopic ? '继续学习' : '从第一章开始'} <span aria-hidden="true">↗</span></a>`;
  }

  function renderTopicRow(topic) {
    const state = topicProgress(topic);
    const labCount = LABS.filter((lab) => lab.topicId === topic.id).length;
    return `<a class="directory-link" href="#/topic/${topic.id}">
      <span class="directory-no">${topic.number}</span>
      <div class="directory-copy">
        <h2>${escapeHtml(topic.title)}</h2>
        <p>${escapeHtml(topic.subtitle)}</p>
      </div>
      <div class="directory-info">
        <span>${escapeHtml(moduleOf(topic).label)}</span>
        <span>${topic.minutes} 分钟</span>
        ${labCount ? `<span>${labCount} 个实验</span>` : ''}
        ${VISUAL_TOPICS.has(topic.id) ? '<span>交互图解</span>' : ''}
        <span>${topic._pages ? topic._pages + ' 页课件' : '原创拓展'}</span>
      </div>
      <span class="directory-progress">${state.done ? '已学完 ✓' : state.mastery ? '已学 ' + state.mastery + '%' : '未开始'}</span>
      <span class="directory-arrow" aria-hidden="true">↗</span>
    </a>`;
  }

  function renderHome() {
    const s = overallStats();
    const nextTopic = progress.lastTopic && TOPIC_MAP[progress.lastTopic] ? TOPIC_MAP[progress.lastTopic] : TOPICS[0];
    const isStarted = Boolean(progress.lastTopic);
    const featured = ['t18', 't02', 't06', 't08', 't20', 't22'].map((id) => TOPIC_MAP[id]).filter(Boolean);
    const learn = isStarted ? '继续学习' : '开始学习';
    for (const link of document.querySelectorAll('[data-start]')) {
      link.href = '#/topic/' + nextTopic.id;
      link.innerHTML = learn + '<span aria-hidden="true">↗</span>';
    }
    $('#lesson-number').textContent = 'CHAPTER ' + nextTopic.number + '  /  ' + TOPICS.length;
    $('#lesson-title').textContent = nextTopic.shortTitle || nextTopic.title;
    $('#lesson-summary').textContent = isStarted
      ? `已学完 ${s.completed} 章 · 完成 ${s.labsDone} 个实验`
      : `第 ${nextTopic.number} 章 · 约 ${nextTopic.minutes} 分钟`;
    return `
      <section class="path-index" aria-labelledby="path-heading">
        <div class="path-heading">
          <div><div class="overline">LEARNING PATH</div><h2 id="path-heading">学习路线</h2></div>
          <a class="path-more" href="#/roadmap">完整路线 ${icon('arrowRight')}</a>
        </div>
        <div class="path-stats">
          <span>${TOPICS.length} 章教程</span><span>${DATA.meta.sectionCount} 节精讲</span>
          <a href="#/labs">${LABS.length} 个代码实验 ↗</a><a href="#/projects">${PROJECTS.length} 个实战项目 ↗</a>
          <a href="#/progress">已学完 ${s.completed} / ${TOPICS.length} 章</a>
        </div>
        ${MODULES.map((m) => {
          const list = TOPICS.filter((t) => t.module === m.id);
          return `<a class="path-line" href="#/roadmap?stage=${m.id}">
            <span class="path-number">${m.number}</span>
            <strong>${escapeHtml(m.label)}</strong>
            <span class="path-description">${escapeHtml(m.description)}</span>
            <span class="path-count">${list.length} 章</span>
            <span class="path-arrow">↗</span>
          </a>`;
        }).join('')}
      </section>
      <section class="shortlist">
        <h2>推荐章节</h2>
        <div>${featured.map(t => `<a href="#/topic/${t.id}"><small>${t.number}</small>${escapeHtml(t.shortTitle || t.title)} <span>↗</span></a>`).join('')}</div>
        <a class="path-more" href="#/tutorials">全部教程 ${icon('arrowRight')}</a>
      </section>
    `;
  }

  function renderTutorials() {
    const active = ui.topicFilter || 'all';
    const filtered = TOPICS.filter((t) => active === 'all' || t.module === active);
    const filters = [{ id: 'all', label: `全部 · ${TOPICS.length}` }, ...MODULES.map((m) => ({ id: m.id, label: m.label }))];
    const head = folioHeader('tutorials', 'COURSE LIBRARY', '全部教程',
      '按学习阶段浏览课程，或接着上次的章节往下读。',
      [`${MODULES.length} 个阶段`, `${TOPICS.length} 章教程`, `${DATA.meta.sectionCount} 节精讲`],
      studyLink() + jumpLink('course-index', '按阶段筛选', false),
      [MODULES.findIndex(m => m.id === active)]);
    return `${head}
    <section id="course-index" class="directory" aria-label="教程目录" tabindex="-1">
    <div class="filter-row tutorial-filters" role="group" aria-label="按学习阶段筛选教程">
      ${filters.map((f) => `<button type="button" class="filter-chip ${active === f.id ? 'active' : ''}" data-action="filter-topics" data-phase="${f.id}" aria-pressed="${active === f.id}">${escapeHtml(f.label)}</button>`).join('')}
    </div>
      <div class="topic-rows">${filtered.map(renderTopicRow).join('')}</div>
    </section>`;
  }

  // Project a folded sheet for the learning path and an ordered NumPy volume for chapter one.
  function drawFolio(canvas) {
    const ctx = canvas.getContext('2d');
    const wave = canvas.dataset.shape === 'wave';
    const array = canvas.dataset.shape === 'array';
    const points = [];
    if (array) {
      const n = 13;
      for (let z = 0; z < n; z++) {
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            points.push([x / 6 - 1, y / 6 - 1, z / 6 - 1]);
          }
        }
      }
    } else if (wave) {
      for (let i = 0; i < 186; i++) {
        for (let j = 0; j < 58; j++) points.push([i / 185 * 5 - 2.5, 0, j / 57 * 2 - 1]);
      }
    }

    const dot = document.createElement('canvas');
    dot.width = dot.height = 40;
    const brush = dot.getContext('2d');
    const light = brush.createRadialGradient(17, 15, 0, 20, 20, 20);
    light.addColorStop(0, '#fff');
    light.addColorStop(.34, '#d6ebff');
    light.addColorStop(.5, '#a4bbd5');
    light.addColorStop(.63, '#7187a012');
    light.addColorStop(1, '#7187a000');
    brush.fillStyle = light;
    brush.fillRect(0, 0, 40, 40);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const {sin, cos, exp} = Math;
    const isCollection = canvas.hasAttribute('data-values');
    const values = canvas.dataset.values ? canvas.dataset.values.split(',').map(Number) : [];
    const drawScene = canvas.dataset.topic ? createFolioArt(canvas.dataset.topic, project, values) : null;
    let size, cx, cy;
    function project(x, y, z, r, alpha) {
      const depth = 5.6 / (5.6 - z);
      const diameter = size * r * depth * (drawScene ? 1.14 : 1);
      ctx.globalAlpha = Math.min(1, alpha * depth * depth) * Math.max(0, Math.min(1, (x * depth + 2.18) * 1.6));
      ctx.drawImage(dot, cx + size * depth * x - diameter / 2, cy + size * depth * y - diameter / 2, diameter, diameter);
    }

    let previous = -100;
    function paint(now) {
      if (!canvas.isConnected) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.bottom <= 0) return;
      if (now - previous < 31) {
        requestAnimationFrame(paint);
        return;
      }
      previous = now;
      const w = bounds.width, h = bounds.height;
      const scale = Math.min(2, devicePixelRatio);
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.clearRect(0, 0, w, h);
      const mobile = innerWidth <= 760 && innerHeight > 560;
      const t = reduced ? 2 : (now - start) / 1000;
      size = !wave
        ? Math.min(w * (mobile ? .139 : .17), h * (mobile ? .197 : .21))
        : Math.min(w * .216, h * .238);
      cx = w * (mobile ? (isCollection ? .5 : .54) : wave ? .59 : drawScene ? .656 : .634);
      cy = h * (mobile ? .53 : .49);
      if (isCollection) size *= mobile ? 1.15 : 1.06;
      const yaw = .54 + .095 * sin(t * .34), pitch = .37 + .05 * cos(t * .49);
      const C = cos(yaw), S = sin(yaw), U = cos(pitch), V = sin(pitch);
      const gather = reduced ? 0 : exp(-t * 2.8);
      if (drawScene) drawScene(t);
      for (let i = 0; i < points.length; i++) {
        const [x, y, z] = points[i];
        if (array) {
          const X = x * C + z * S;
          const Z = z * C - x * S;
          const drift = gather * (1 - x) * .19;
          const rim = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) === 1;
          const plane = exp(-28 * (y - .64 * sin(.85 * t)) ** 2);
          project(X + drift * sin(i * 2.4 + t), y * U - Z * V + drift * cos(i * .75 + t),
            y * V + Z * U, .045 + .032 * plane, (rim ? .68 : .19) + .54 * plane);
        } else {
          const a = 1.76 * x + t * .47;
          const h = .6 * sin(a + z * 1.5) + .25 * cos(2.6 * x - t * .36) + .64 * z;
          project(x, h, z + .28 * cos(a), .022 + .009 * cos(z * 12), .36 + .25 * cos(a + 4 * z));
        }
      }
      // Sparse outer filaments follow the same helix as the ordered points.
      const dust = isCollection ? 0 : drawScene ? 940 : 2600;
      for (let i = 0; i < dust; i++) {
        const x = i * 5 / dust - 2.9;
        const radius = .65 + .6 * sin(i * 3.43) + .33 * cos(i * 2.73);
        const a = x * 1.84 + t * .36 + .68 * sin(i);
        const weight = wave ? .65 : Math.max(0, .55 - x * .64);
        project(x, radius * sin(a) + .15 * cos(i * 2.78), radius * cos(a), .010 + .017 * (1 + sin(i * 9)), .38 * weight);
      }
      if (!reduced) requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) requestAnimationFrame(paint);
    });
    observer.observe(canvas);
    return observer;
  }

  function renderRoadmap(stage) {
    const stageHtml = MODULES.map((m) => {
      const list = TOPICS.filter((t) => t.module === m.id);
      const mins = list.reduce((sum, t) => sum + (t.minutes || 0), 0);
      const labCount = LABS.filter((l) => l._topic && l._topic.module === m.id).length;
      const chapters = list.map((t) => `<a class="path-chapter" href="#/topic/${t.id}">
        <span>${t.number}</span>
        <span><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(t.subtitle)}</small></span>
        <span class="duration">${t.minutes} 分钟${t.level ? ` · ${escapeHtml(t.level)}` : ''}</span>
        ${icon('arrowRight')}
      </a>`).join('');
      const selected = stage === String(m.id) || (!stage && m === MODULES[0]);
      return `<details class="path-stage" id="stage-${m.id}" ${selected ? 'open' : ''}>
        <summary class="path-line">
          <span class="path-number">${m.number}</span>
          <strong>${escapeHtml(m.label)}</strong>
          <span class="path-description">${escapeHtml(m.description)}</span>
          <span class="path-count">${list.length} 章</span>
          <span class="path-arrow" aria-hidden="true"></span>
        </summary>
        <div class="path-content">
          <div class="path-outcome"><p>${escapeHtml(m.outcome)}</p><span>${labCount} 个实验 · 约 ${Math.round(mins / 6) / 10} 小时</span></div>
          <div>${chapters}</div>
        </div>
      </details>`;
    }).join('');
    const planHtml = STUDY_PLANS.map((plan, pi) => {
      const steps = plan.steps.map((step) => `<li class="plan-step">
        <div class="plan-period">${escapeHtml(step.period)}</div>
        <div class="plan-step-body"><strong>${escapeHtml(step.title)}</strong><p>${escapeHtml(step.detail)}</p><div class="plan-topics">${step.topicIds.map((id) => { const t = TOPIC_MAP[id]; return t ? `<a href="#/topic/${t.id}">${t.number} · ${escapeHtml(t.shortTitle || t.title)}</a>` : ''; }).join('')}</div></div>
      </li>`).join('');
      return `<details class="plan-card ${pi === 0 ? 'open' : ''}" ${pi === 0 ? 'open' : ''}>
        <summary><span class="plan-icon">${icon(['compass', 'calendar', 'map'][pi % 3])}</span><span class="plan-summary-copy"><strong>${escapeHtml(plan.name)}</strong><small>${escapeHtml(plan.audience)}</small></span><span class="plan-badge">${escapeHtml(plan.badge)}</span>${icon('chevronDown', 'plan-chev')}</summary>
        <div class="plan-body"><p class="plan-desc">${escapeHtml(plan.summary)}</p><ol class="plan-steps">${steps}</ol></div>
      </details>`;
    }).join('');
    const faqHtml = FAQS.map((f) => `<details class="faq-item"><summary><span>${escapeHtml(f.q)}</span>${icon('chevronDown')}</summary><p>${escapeHtml(f.a)}</p></details>`).join('');
    return `<section class="folio-hero">
        <canvas class="folio-art" data-shape="wave" aria-hidden="true"></canvas>
        <div class="folio-copy">
          <div class="overline">LEARNING PATH</div>
          <h1>学习路线</h1>
          <p>从第一行 Python 到第一个深度学习项目。</p>
          <div class="folio-meta">${MODULES.length} 个阶段 <i></i> ${TOPICS.length} 章教程 <i></i> ${LABS.length} 个实验</div>
        <a class="start-link" href="#/topic/${TOPICS[0].id}">从第一章开始 <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <div class="route-index">${stageHtml}</div>
    <section class="plans-section" id="study-plans" aria-labelledby="plans-title">
      <div class="section-head"><div><div class="eyebrow">Study plans · 选一个节奏</div><h2 id="plans-title">三种节奏，选适合自己的那一个</h2><p>计划是路标，不是打卡任务。慢一点、在实验上多停一会儿，通常比赶完章节更有收获。</p></div></div>
      <div class="plan-grid">${planHtml}</div>
    </section>
    <section class="faq-section" aria-labelledby="faq-title">
      <div class="section-head"><div><div class="eyebrow">Beginner FAQ</div><h2 id="faq-title">刚开始，你可能会问</h2><p>这些是零基础学习者最常遇到的疑惑；如果仍然卡住，把问题具体到某一章、某一节或某个报错。</p></div></div>
      <div class="faq-list">${faqHtml}</div>
    </section>
    <div class="home-cta"><div><div class="eyebrow">Practice makes progress</div><h2>看懂不算会，写出来才算。</h2><p>${LABS.length} 个实验从 NumPy 基础一路覆盖到反向传播、自注意力、强化学习与公平性审计；每个实验都给出目标、代码、实际输出和进阶挑战。</p></div><div class="home-cta-actions"><a class="btn btn-lime btn-lg" href="#/labs">打开代码实验室 ${icon('arrowRight')}</a></div></div>`;
}

function renderLabs() {
  const labCards = LABS.map((lab, i) => {
    const t = lab._topic || TOPIC_MAP[lab.topicId];
    const m = t ? moduleOf(t) : { label: '拓展' };
    return `<article class="lab-preview" style="--c:${t?.accent || '#3158f5'};--soft:${t?.soft || '#edf1ff'}">
      <div class="lab-preview-head"><span class="lab-preview-no">LAB ${pad2(i + 1)}</span><span class="chip accent">${escapeHtml(m.label)}</span>${lab.verified ? '<span class="lab-verified">已实测运行</span>' : ''}</div>
      <h2>${escapeHtml(lab.title)}</h2>
      <p>${escapeHtml(lab.summary)}</p>
      <div class="lab-tags"><span class="chip">${escapeHtml(lab.level)}</span><span class="chip">${icon('clock')} ${escapeHtml(lab.duration)}</span><span class="chip">第 ${t?.number || ''} 章 · ${escapeHtml(t?.shortTitle || t?.title || '')}</span></div>
      <div class="lab-preview-actions"><a class="btn btn-dark btn-sm" href="#/topic/${lab.topicId}?lab=${lab.id}">进入实验 ${icon('arrowRight')}</a><a class="btn btn-outline btn-sm" href="assets/labs/${lab.filename}" download="${lab.filename}">${icon('download')} 下载 .py</a></div>
    </article>`;
  }).join('');
  const torchCount = LABS.filter((l) => String(l.code || '').includes('import torch')).length;
  const head = folioHeader('labs', 'CODE LABS', '代码实验',
    '下载 Python 源码，运行实验，对照输出再修改参数。',
    [`${LABS.length} 个实验`, `${LABS.length - torchCount} 个 NumPy 实验`, `${torchCount} 个 PyTorch 实验`],
    jumpLink('lab-index', '浏览实验') + '<a href="#/projects">项目实战 ↗</a>');
  return `${head}
    <section id="lab-index" class="directory" aria-label="实验目录" tabindex="-1">
      <div class="lab-help">${icon('info')}<span>请在本地使用 Python 3 运行。NumPy 实验仅需 <code>numpy</code>，PyTorch 实验另需 <code>pip install torch</code>，使用 CPU 即可。</span></div>
      <div class="lab-preview-grid">${labCards}</div>
    </section>`;
}

function renderProjects() {
  const html = PROJECTS.map((p, idx) => {
    const topics = p.topicIds.map((id) => TOPIC_MAP[id]).filter(Boolean);
    const steps = p.steps.map((s, i) => `<li><span class="project-step-no">${i + 1}</span><div><strong>${escapeHtml(s.title)}</strong><p>${escapeHtml(s.detail)}</p></div></li>`).join('');
    const deliverables = p.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('');
    const rubric = p.rubric.map((r) => `<tr><td>${escapeHtml(r.criterion)}</td><td>${r.weight}%</td></tr>`).join('');
    return `<article class="project-card">
      <div class="project-card-head">
        <div class="project-number">${escapeHtml(p.number)}</div>
        <div class="project-title-wrap"><div class="project-kicker">Capstone project · ${escapeHtml(p.level)}</div><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.subtitle)}</p></div>
        <div class="project-chip-stack"><span class="chip accent">${icon('clock')} ${escapeHtml(p.duration)}</span><span class="chip">${escapeHtml(p.level)}</span></div>
      </div>
      <p class="project-brief">${escapeHtml(p.brief)}</p>
      <div class="project-skills">${p.skills.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join('')}</div>
      <div class="project-dataset">${icon('info')}<span><b>数据建议：</b>${escapeHtml(p.dataset)}</span></div>
      <details class="project-details" ${idx === 0 ? 'open' : ''}>
        <summary><span>查看项目步骤、交付物与评分标准</span>${icon('chevronDown')}</summary>
        <div class="project-details-body">
          <div class="project-columns">
            <div><h3>建议步骤</h3><ol class="project-steps">${steps}</ol></div>
            <div><h3>你需要交付</h3><ul class="project-deliverables">${deliverables}</ul><h3 style="margin-top:22px">可选延伸</h3><p class="project-extension">${escapeHtml(p.extension)}</p></div>
          </div>
          <div class="project-rubric-wrap"><h3>自评量规</h3><div class="table-scroll"><table class="project-rubric"><thead><tr><th>评价维度</th><th>占比</th></tr></thead><tbody>${rubric}</tbody></table></div></div>
          <div class="project-related"><span>相关章节：</span>${topics.map((t) => `<a href="#/topic/${t.id}">${t.number} · ${escapeHtml(t.shortTitle || t.title)}</a>`).join('')}</div>
        </div>
      </details>
    </article>`;
  }).join('');
  const head = folioHeader('projects', 'CAPSTONE PROJECTS', '项目实战',
    '选择一个真实问题，从准备数据到评估模型，做出可展示的项目。',
    ['表格预测', '图像分类', '文本建模'],
    jumpLink('project-index', '查看项目') + '<a href="#/labs">先做代码实验 ↗</a>');
  return `${head}
    <section class="directory" id="project-index" aria-label="项目列表" tabindex="-1">
      ${html}
      <p class="project-intro-tip">${icon('target')} 先跑通最简单的模型，再逐步改进。记录每次改动和误差，方便比较效果。</p>
    </section>`;
}


  /* ---------- topic detail ---------- */
  function renderTopic(topic) {
    const p = topicProgress(topic);
    const sections = topic.sections || [];
    const topicLabs = LABS.filter((l) => l.topicId === topic.id);
    const guidesHtml = (topic.sourceGuides || []).map((sg, i) => renderSourceGuide(sg, i)).join('');
    const pitfalls = (topic.pitfalls || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
    const tips = (topic.studyTips || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
    const prereq = (topic.prerequisites || []).map((id) => TOPIC_MAP[id]).filter(Boolean);
    const prereqHtml = prereq.length
      ? prereq.map((t) => `<a class="prereq-link" href="#/topic/${t.id}" style="--c:${t.accent}"><span>${t.number}</span>${escapeHtml(t.shortTitle || t.title)}</a>`).join('')
      : '<span class="prereq-none">零基础可学，不需要先修课程</span>';
    const tocHtml = sections.map((sec, i) => `<a class="toc-link ${i === 0 ? 'active' : ''}" data-toc-sec="${i}" href="#/topic/${topic.id}?s=${i}"><span>${Number(topic.number)}.${i + 1}</span>${escapeHtml(sec.title)}</a>`).join('')
      + topicLabs.map((lab) => `<a class="toc-link toc-lab" href="#/topic/${topic.id}?lab=${lab.id}"><span>LAB</span>${escapeHtml(lab.title)}</a>`).join('');
    const labsHtml = topicLabs.length
      ? `<section class="chapter-labs" aria-labelledby="labs-title"><div class="section-head" style="margin-top:0"><div><div class="eyebrow">Hands-on · 现在动手</div><h2 id="labs-title" style="font-size:31px">把刚才学的，写成代码</h2><p>不要只复制粘贴：先读步骤并预测输出，再运行实验，最后完成挑战。</p></div></div>${topicLabs.map(renderLabBlock).join('')}</section>`
      : '';
    const labLink = topicLabs.length
      ? `<a class="btn btn-primary" href="#/topic/${topic.id}?lab=${topicLabs[0].id}">${icon('code')} 做本章代码实验</a>`
      : '';
    const sourceSection = guidesHeading(topic, guidesHtml);
    const chapterPager = renderChapterPager(topic);
    const shape = topic === TOPICS[0] ? 'data-shape="array"' : `data-topic="${topic.id}"`;
    return `
      <section class="folio-hero" aria-labelledby="chapter-name">
        <canvas class="folio-art" ${shape} aria-hidden="true"></canvas>
        <div class="folio-copy">
          <a class="overline" href="#/roadmap">CHAPTER ${topic.number} / ${TOPICS.length}</a>
          <h1 id="chapter-name" title="${escapeHtml(topic.title)}">${escapeHtml(topic.shortTitle || topic.title)}</h1>
          <p>${escapeHtml(topic.subtitle)}</p>
          <div class="folio-meta">
            约 ${topic.minutes} 分钟 <i></i> ${sections.length} 节
            ${topicLabs.length ? `<i></i> ${topicLabs.length} 个实验` : ''}
            <i></i> ${topic._quiz.length} 道练习
          </div>
          <div class="chapter-buttons">
            <a href="#/topic/${topic.id}?s=0" class="start-link">开始阅读 <span aria-hidden="true">↓</span></a>
            <details class="practice-nav book-tools">
              <summary>章节工具 ${icon('chevronDown')}</summary>
              <div>
                ${labLink}
                <a href="#/quiz?topic=${topic.id}&n=99">做几道练习</a>
                <a href="#/cards?topic=${topic.id}">查看概念卡片 · ${topic._cards.length}</a>
              </div>
            </details>
          </div>
        </div>
      </section>
      <div class="topic-layout">
        <div class="topic-main">
          <details class="mobile-toc">
            <summary>${icon('list')} <span>本章目录</span><small>${sections.length} 节${topicLabs.length ? ` · ${topicLabs.length} 个实验` : ''}</small>${icon('chevronDown')}</summary>
            <div class="mobile-toc-list">${tocHtml}</div>
          </details>
          <div class="chapter-intro">
            <p>${escapeHtml(topic.summary)}</p>
            <details><summary>为什么学这一章</summary><p>${escapeHtml(topic.why)}</p></details>
            <div class="prior">先修 · ${prereqHtml}</div>
          </div>
          ${sections.map((sec, i) => renderNoteSection(sec, i, topic)).join('')}
          ${renderVisualLab(topic.id)}
          ${labsHtml}
          <div class="wide-grid">
            <section class="list-card pitfalls"><h3><span class="badge">${icon('alert')}</span>常见误区</h3><ul class="plain-list">${pitfalls}</ul></section>
            <section class="list-card tips"><h3><span class="badge">${icon('bulb')}</span>学习提示</h3><ul class="plain-list">${tips}</ul></section>
          </div>

          ${sourceSection}
          <div class="chapter-end">
            <button type="button" class="btn mastery-toggle ${p.done ? 'done' : 'btn-primary'}" data-action="toggle-topic" data-topic="${topic.id}">${p.done ? '本章已学完 · 点击取消' : '标记本章已学完'}</button>
            <a href="#/quiz?topic=${topic.id}&n=99">章节练习 ↗</a>
            <a href="#/cards?topic=${topic.id}">概念卡片 ↗</a>
          </div>
          ${chapterPager}
        </div>
        <aside class="topic-aside" aria-label="本章目录">
          <div class="toc-card">
            <div class="aside-label">On this page · 本章目录</div>
            <div class="toc-list">${tocHtml}</div>
          </div>
          <div class="reading-stat"><span>本章进度</span><span>${p.mastery}%</span></div>
        </aside>
      </div>
    `;
  }

  function renderChapterPager(topic) {
    const i = TOPICS.findIndex((t) => t.id === topic.id);
    const prev = i > 0 ? TOPICS[i - 1] : null;
    const next = i < TOPICS.length - 1 ? TOPICS[i + 1] : null;
    return `<nav class="chapter-pager" aria-label="上一章与下一章">
      ${prev ? `<a class="pager-link prev" href="#/topic/${prev.id}"><span class="pager-arrow">${icon('arrowLeft')}</span><span><small>上一章 · ${prev.number}</small><strong>${escapeHtml(prev.title)}</strong></span></a>` : '<span></span>'}
      ${next ? `<a class="pager-link next" href="#/topic/${next.id}"><span><small>下一章 · ${next.number}</small><strong>${escapeHtml(next.title)}</strong></span><span class="pager-arrow">${icon('arrowRight')}</span></a>` : ''}
    </nav>`;
  }

  function guidesHeading(topic, guidesHtml) {
    if (topic.sourceGuides && topic.sourceGuides.length) {
      return `<section aria-labelledby="sources-title" style="margin-top:32px">
        <div class="section-head" style="margin-top:0">
          <div><div class="eyebrow">Original slides · 课件对照</div><h2 id="sources-title" style="font-size:30px">回到原始课件</h2><p>按页码范围整理的中文导览，覆盖每一页课件；可展开对照原图与推导，也可打开原 PDF。</p></div>
        </div>
        ${guidesHtml}
      </section>`;
    }
    return `<section class="extension-reading" style="margin-top:32px">
      ${icon('compass')}<div><div class="eyebrow">Beyond the slides</div><h3>本章是原创拓展章节</h3><p>它不属于原始 21 份课件，而是为了让你从零基础走到现代机器学习而补充。建议先完成本章代码实验，再继续下一章；遇到陌生符号时，可以回到第 01–02 章先修或“速查手册”查阅。</p></div>
    </section>`;
  }

  function renderLabBlock(lab) {
    const t = lab._topic || TOPIC_MAP[lab.topicId] || {};
    const done = Boolean(progress.labs[lab.id]);
    const steps = (lab.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    return `<article class="lab-card" id="lab-${lab.id}" style="--c:${t.accent || '#3158f5'};--soft:${t.soft || '#edf1ff'}">
      <div class="lab-card-head">
        <div><div class="eyebrow">Hands-on · 动手实验</div><h2>${escapeHtml(lab.title)}</h2><p>${escapeHtml(lab.summary)}</p></div>
        <button type="button" class="btn btn-sm ${done ? 'lab-done' : 'btn-dark'}" data-action="toggle-lab" data-lab="${lab.id}">${done ? icon('check') + ' 实验已完成 · 点击取消' : icon('checkCircle') + ' 标记实验完成'}</button>
      </div>
      <div class="lab-meta"><span class="chip accent">${icon('clock')} ${escapeHtml(lab.duration)}</span><span class="chip">${escapeHtml(lab.level)}</span><span class="chip">${escapeHtml(lab.filename)}</span>${lab.verified ? `<span class="lab-verified">${icon('checkCircle')} 本页输出已实测</span>` : ''}</div>
      <div class="lab-steps"><h3>先想再做：实验步骤</h3><ol>${steps}</ol></div>
      <div class="code-block-wrap">
        <div class="code-block-head"><span>${icon('code')} ${escapeHtml(lab.filename)}</span><div class="code-tools"><button type="button" class="code-tool" data-action="copy-code" data-copy-token="lab:${lab.id}">${icon('copy')} 复制代码</button><a class="code-tool" href="assets/labs/${lab.filename}" download="${lab.filename}">${icon('download')} 下载 .py</a></div></div>
        <pre><code class="language-python">${escapeHtml(lab.code)}</code></pre>
      </div>
      <div class="lab-output"><div class="lab-output-head">${icon('terminal')} 运行输出 <span>${lab.verified ? '以下为实际运行结果' : '运行后查看'}</span></div><pre>${escapeHtml(lab.output || '请运行代码查看输出。')}</pre></div>
      <div class="challenge-box">${icon('rocket')}<div><b>进阶挑战：</b>${escapeHtml(lab.challenge || '')}</div></div>
    </article>`;
  }

  function textbookPoint(text) {
    const raw = String(text || '');
    const idx = raw.search(/[：:]/);
    if (idx > 0 && idx <= 22) {
      return `<strong>${escapeHtml(raw.slice(0, idx + 1))}</strong>${escapeHtml(raw.slice(idx + 1))}`;
    }
    return escapeHtml(raw);
  }
  function renderNoteSection(sec, i, topic) {
    const tb = sec.textbook || {};
    const sectionNo = `${topic ? Number(topic.number) : ''}.${i + 1}`.replace(/^\./, '');
    const paras = (sec.body || []).map((para) => `<p>${escapeHtml(para)}</p>`).join('');
    const formulaHtml = (sec.formulas || []).length ? `<div class="tb-formula-zone">
      <div class="tb-block-title">${icon('sigma')}<span>公式与推导</span></div>
      ${(sec.formulas || []).map((f) => `<div class="formula-block">${tex(f.latex, true)}<div class="formula-caption"><b>公式含义</b><span>${escapeHtml(f.note || '')}</span></div></div>`).join('')}
    </div>` : '';
    const exampleHtml = sec.example ? `<div class="tb-example">
      <div class="tb-example-head"><span class="tb-label">例题</span><h3>把知识用一遍</h3></div>
      <div class="tb-example-question">${escapeHtml(sec.example.question)}</div>
      <div class="tb-example-subtitle">解题步骤</div>
      <ol class="tb-example-steps">${(sec.example.steps || []).map((st) => `<li>${escapeHtml(st)}</li>`).join('')}</ol>
      <div class="tb-example-answer">${icon('checkCircle')}<span><b>答案：</b>${escapeHtml(sec.example.answer || '')}</span></div>
    </div>` : '';
    const summary = tb.summary || [];
    const apps = tb.applications || [];
    const reminders = tb.reminders || [];
    const summaryHtml = summary.length ? `<div class="tb-recap">
      <div class="tb-block-title">${icon('list')}<span>简单总结一下就是</span></div>
      <ul class="tb-summary-list">${summary.map((item) => `<li>${textbookPoint(item)}</li>`).join('')}</ul>
    </div>` : '';
    const bottomHtml = (apps.length || reminders.length) ? `<div class="tb-bottom-grid ${apps.length && reminders.length ? '' : 'single'}">
      ${apps.length ? `<div class="tb-points tb-uses"><div class="tb-block-title">${icon('compass')}<span>这个知识点能用来做什么</span></div><ul class="tb-point-list">${apps.map((item) => `<li>${textbookPoint(item)}</li>`).join('')}</ul></div>` : ''}
      ${reminders.length ? `<div class="tb-points tb-takeaways"><div class="tb-block-title">${icon('bulb')}<span>初学提醒</span></div><ul class="tb-point-list">${reminders.map((item) => `<li>${textbookPoint(item)}</li>`).join('')}</ul></div>` : ''}
    </div>` : '';
    return `<section class="note-card textbook-section" id="sec-${i}" data-section="${i}">
      <div class="note-head">
        <span class="section-number">${escapeHtml(sectionNo)}</span>
        <h2>${escapeHtml(sec.title)}</h2>
      </div>
      ${sec.vivid ? `<div class="tb-vivid"><div class="tb-vivid-title">${icon('bulb')}<span>先打个比方</span></div><p>${escapeHtml(sec.vivid)}</p></div>` : ''}
      <p class="note-lead"><span class="tb-label">准确理解</span>${escapeHtml(sec.lead || '')}</p>
      <div class="note-body tb-lesson">${paras}</div>
      ${formulaHtml}${exampleHtml}${summaryHtml}${bottomHtml}
    </section>`;
  }

  /* ---------- interactive, beginner-friendly visual explanations ---------- */
  function fmtNum(v, digits = 3) {
    if (!Number.isFinite(v)) return '—';
    if (Math.abs(v) >= 10000 || (Math.abs(v) > 0 && Math.abs(v) < 0.001)) return v.toExponential(2);
    return String(Number(v.toFixed(digits)));
  }
  function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function renderVisualLab(topicId) {
    if (topicId === 't19') return renderGradientVisual();
    if (topicId === 't10') return renderBiasVarianceVisual();
    if (topicId === 't22') return renderAttentionVisual();
    return '';
  }

  function renderGradientVisual() {
    const st = ui.visuals;
    const lr = st.gdLr || 0.1;
    const w = st.gdW == null ? 3 : st.gdW;
    const steps = st.gdSteps || 0;
    const W = 700, H = 260, margin = { l: 42, r: 18, t: 18, b: 32 };
    const xMin = -4, xMax = 4, yMax = 16;
    const mapX = (v) => margin.l + (Math.max(xMin, Math.min(xMax, v)) - xMin) / (xMax - xMin) * (W - margin.l - margin.r);
    const mapY = (v) => margin.t + (1 - Math.max(0, Math.min(yMax, v)) / yMax) * (H - margin.t - margin.b);
    let curve = '';
    for (let i = 0; i <= 100; i++) {
      const xx = xMin + (xMax - xMin) * i / 100;
      curve += `${i ? ' L' : 'M'} ${mapX(xx).toFixed(2)} ${mapY(xx * xx).toFixed(2)}`;
    }
    let hist = [];
    let hw = 3;
    for (let i = 0; i < Math.min(steps, 30); i++) {
      if (Math.abs(hw) <= 4) hist.push(hw);
      hw = hw - lr * 2 * hw;
    }
    const trail = hist.map((v, i) => `<circle cx="${mapX(v).toFixed(1)}" cy="${mapY(v * v).toFixed(1)}" r="${i === hist.length - 1 ? 6 : 3.5}" fill="${i === hist.length - 1 ? '#ff7a59' : '#3158f5'}" stroke="#fff" stroke-width="${i === hist.length - 1 ? 2.5 : 1.3}" opacity="${0.35 + 0.65 * (i + 1) / Math.max(1, hist.length)}"/>`).join('');
    const visible = Math.abs(w) <= 4;
    const currentPoint = `<circle cx="${mapX(w).toFixed(1)}" cy="${mapY(w * w).toFixed(1)}" r="7" fill="#ff7a59" stroke="#fff" stroke-width="3"/><text x="${Math.min(W - 100, Math.max(55, mapX(w) + 11)).toFixed(1)}" y="${Math.max(28, mapY(w * w) - 9).toFixed(1)}" fill="#c24e30" font-size="12" font-weight="800">w = ${fmtNum(w, 2)}</text>`;
    const panelClass = !visible || (Number.isFinite(w) && w * w > 16) ? 'danger' : Math.abs(2 * w * lr) > Math.abs(w) ? 'warn' : 'ok';
    const verdict = !visible ? '已经跳出视野：学习率太大，参数震荡发散。' : steps === 0 ? '从 w=3 开始。调好学习率，点“走一步”。' : (Math.abs(w) < 0.05 ? '已经接近谷底 w=0，损失几乎为 0。' : '还在下山。观察每一步 w 的变化，再看看 f(w)。');
    return `<section class="visual-lab" aria-labelledby="gd-visual-title">
      <div class="visual-head"><div><div class="eyebrow">Interactive · 动动看</div><h2 id="gd-visual-title">学习率怎样影响梯度下降？</h2><p>蓝点是走过的位置，橙点是当前位置。目标是最小化 f(w)=w²，梯度为 2w。</p></div><span class="chip accent">交互图解</span></div>
      <div class="visual-body">
        <div class="visual-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="二次函数 w 平方的曲线和梯度下降的当前位置"><line x1="${margin.l}" y1="${H - margin.b}" x2="${W - margin.r}" y2="${H - margin.b}" stroke="#d6d0c4"/><line x1="${mapX(0)}" y1="${margin.t}" x2="${mapX(0)}" y2="${H - margin.b}" stroke="#e4ded3" stroke-dasharray="4 5"/><path d="${curve}" fill="none" stroke="#3158f5" stroke-width="3.5" stroke-linecap="round"/>${trail}${currentPoint}<text x="${W - 22}" y="${H - 9}" text-anchor="end" font-size="11" fill="#8a93a2">w</text><text x="10" y="15" font-size="11" fill="#8a93a2">f(w)</text></svg></div>
        <div class="visual-panel">
          <div class="visual-control"><label for="gd-lr">学习率 α = <b>${lr.toFixed(2)}</b></label><input id="gd-lr" type="range" min="0.01" max="1.2" step="0.01" value="${lr}" data-visual="gd-lr"></div>
          <div class="visual-metrics three"><div><span>当前 w</span><strong>${fmtNum(w, 3)}</strong></div><div><span>f(w)=w²</span><strong>${fmtNum(w * w, 3)}</strong></div><div><span>梯度 2w</span><strong>${fmtNum(2 * w, 3)}</strong></div></div>
          <div class="visual-verdict ${panelClass}">${steps === 0 ? icon('play') : visible && Math.abs(w) < 0.05 ? icon('checkCircle') : icon('info')}<span>${verdict}</span></div>
          <div class="visual-actions"><button type="button" class="btn btn-primary btn-sm" data-action="gd-step">${icon('play')} 走一步</button><button type="button" class="btn btn-outline btn-sm" data-action="gd-run5">连续走 5 步</button><button type="button" class="btn btn-outline btn-sm" data-action="gd-reset">${icon('rotate')} 重置</button></div>
          <div class="visual-hint">${icon('bulb')}<span>已走 ${steps} 步。试试把 α 调到 0.9 以上：每一步会被放大，可能离开谷底。</span></div>
        </div>
      </div>
    </section>`;
  }

  let _bvData = null;
  function bvData() {
    if (_bvData) return _bvData;
    const rng = seededRandom(202501);
    const gauss = () => (rng() + rng() + rng() + rng() - 2) * 1.22474487139;
    const train = [], val = [];
    for (let i = 0; i < 26; i++) {
      const x = (i + 0.5) / 26;
      train.push({ x, y: Math.sin(2 * Math.PI * x) + 0.3 * gauss() });
    }
    for (let i = 0; i < 80; i++) {
      const x = (i + 0.5) / 80;
      val.push({ x, y: Math.sin(2 * Math.PI * x) + 0.3 * gauss() });
    }
    _bvData = { train, val };
    return _bvData;
  }
  function chebBasis(x, d) {
    const z = 2 * x - 1;
    const b = [1];
    if (d >= 1) b.push(z);
    for (let k = 2; k <= d; k++) b.push(2 * z * b[k - 1] - b[k - 2]);
    return b;
  }
  function solveLinear(A, rhs) {
    const n = rhs.length;
    const M = A.map((row, i) => [...row, rhs[i]]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (Math.abs(M[piv][col]) < 1e-14) return null;
      [M[col], M[piv]] = [M[piv], M[col]];
      const p = M[col][col];
      for (let j = col; j <= n; j++) M[col][j] /= p;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        if (!f) continue;
        for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[n]);
  }
  function fitPolynomial(data, degree) {
    const n = degree + 1;
    const A = Array.from({ length: n }, () => Array(n).fill(0));
    const rhs = Array(n).fill(0);
    data.forEach((pt) => {
      const phi = chebBasis(pt.x, degree);
      for (let i = 0; i < n; i++) {
        rhs[i] += phi[i] * pt.y;
        for (let j = 0; j < n; j++) A[i][j] += phi[i] * phi[j];
      }
    });
    for (let i = 0; i < n; i++) A[i][i] += 1e-7;
    return solveLinear(A, rhs);
  }
  function polyPredict(coef, x) {
    if (!coef) return 0;
    const b = chebBasis(x, coef.length - 1);
    return b.reduce((s, v, i) => s + v * coef[i], 0);
  }
  function polyMse(coef, data) {
    return data.reduce((s, p) => s + (polyPredict(coef, p.x) - p.y) ** 2, 0) / data.length;
  }
  function renderBiasVarianceVisual() {
    const deg = ui.visuals.degree == null ? 3 : ui.visuals.degree;
    const { train, val } = bvData();
    const coef = fitPolynomial(train, deg);
    const trainMse = polyMse(coef, train), valMse = polyMse(coef, val);
    const W = 700, H = 300, m = { l: 42, r: 16, t: 18, b: 34 };
    const yMin = -2.35, yMax = 2.35;
    const mx = (x) => m.l + x * (W - m.l - m.r);
    const my = (y) => m.t + (yMax - Math.max(yMin, Math.min(yMax, y))) / (yMax - yMin) * (H - m.t - m.b);
    let truth = '', fit = '';
    for (let i = 0; i <= 120; i++) {
      const x = i / 120;
      truth += `${i ? ' L' : 'M'} ${mx(x).toFixed(2)} ${my(Math.sin(2 * Math.PI * x)).toFixed(2)}`;
      fit += `${i ? ' L' : 'M'} ${mx(x).toFixed(2)} ${my(polyPredict(coef, x)).toFixed(2)}`;
    }
    const points = train.map((p) => `<circle cx="${mx(p.x).toFixed(1)}" cy="${my(p.y).toFixed(1)}" r="4" fill="#ff7a59" stroke="#fff" stroke-width="1.2"/>`).join('');
    const verdict = deg <= 1 ? ['high-bias', '高偏差：模型太简单，连真实波动都没有跟上（欠拟合）。'] : deg >= 10 ? ['high-variance', '高方差：曲线为了穿过每个训练点而剧烈弯曲（过拟合）。'] : deg <= 7 ? ['balanced', '复杂度较合适：既有足够弹性，又没有追逐每个噪声点。'] : ['warn', '开始变复杂：训练误差继续降，但验证误差可能准备回升。'];
    return `<section class="visual-lab" aria-labelledby="bv-visual-title">
      <div class="visual-head"><div><div class="eyebrow">Interactive · 动动看</div><h2 id="bv-visual-title">模型复杂度怎样改变偏差与方差？</h2><p>橙点是带噪声的训练数据，蓝线是当前多项式拟合，虚线是真实规律 sin(2πx)。拖动次数，比较训练误差与验证误差。</p></div><span class="chip accent">交互图解</span></div>
      <div class="visual-body">
        <div class="visual-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="不同多项式次数对带噪声正弦数据的拟合曲线"><line x1="${m.l}" y1="${my(0)}" x2="${W - m.r}" y2="${my(0)}" stroke="#e2dcd1"/><path d="${truth}" fill="none" stroke="#9b8d76" stroke-width="1.8" stroke-dasharray="5 5"/><path d="${fit}" fill="none" stroke="#3158f5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>${points}</svg></div>
        <div class="visual-panel">
          <div class="visual-control"><label for="bv-degree">多项式次数 d = <b>${deg}</b></label><input id="bv-degree" type="range" min="0" max="12" step="1" value="${deg}" data-visual="bv-degree"><div class="range-ends"><span>常数（最简单）</span><span>12 次（最复杂）</span></div></div>
          <div class="visual-metrics two"><div><span>训练 MSE</span><strong>${trainMse.toFixed(polyMse(coef, train) < 0.1 ? 4 : 3)}</strong></div><div><span>验证 MSE</span><strong>${valMse.toFixed(4)}</strong></div></div>
          <div class="visual-verdict ${verdict[0]}">${icon(deg <= 1 ? 'alert' : deg >= 10 ? 'alert' : 'checkCircle')}<span>${verdict[1]}</span></div>
          <div class="visual-hint">${icon('bulb')}<span>真正的目标是验证误差小，而不是训练误差最小。试试 d=1、d=3、d=12 的曲线差别。</span></div>
        </div>
      </div>
    </section>`;
  }

  const ATTN_TOKENS = ['小猫', '追', '毛线球', '它', '很', '开心'];
  const ATTN_SCORES = [
    [2.0, 1.2, 0.5, 0.2, 0.1, 0.0],
    [0.8, 1.8, 2.0, 0.5, 0.3, 0.1],
    [1.2, 1.5, 1.9, 0.4, 0.2, 0.1],
    [1.8, 0.6, 1.5, 1.2, 0.4, 0.2],
    [0.3, 0.4, 0.9, 1.4, 1.6, 0.6],
    [0.2, 0.3, 0.6, 1.1, 1.8, 1.5]
  ];
  function attentionWeights(temp, masked) {
    return ATTN_SCORES.map((row, i) => {
      const vals = row.map((v, j) => masked && j > i ? -Infinity : v / temp);
      const max = Math.max(...vals.filter(Number.isFinite));
      const ex = vals.map((v) => Number.isFinite(v) ? Math.exp(v - max) : 0);
      const sum = ex.reduce((a, b) => a + b, 0);
      return ex.map((v) => v / sum);
    });
  }
  function renderAttentionVisual() {
    const temp = ui.visuals.attnTemp || 1;
    const masked = ui.visuals.attnMasked !== false;
    const weights = attentionWeights(temp, masked);
    const header = `<div class="attn-corner">查询 ↓ / 键 →</div>` + ATTN_TOKENS.map((t) => `<div class="attn-col">${escapeHtml(t)}</div>`).join('');
    let grid = header;
    weights.forEach((row, i) => {
      grid += `<div class="attn-rowlabel">${escapeHtml(ATTN_TOKENS[i])}</div>`;
      row.forEach((w, j) => {
        const blocked = w === 0;
        const alpha = blocked ? 0 : 0.08 + w * 0.88;
        const color = w > 0.45 ? '#fff' : '#172847';
        grid += `<div class="attn-cell ${blocked ? 'blocked' : ''}" style="background:rgba(49,88,245,${alpha.toFixed(2)});color:${color}" title="${escapeHtml(ATTN_TOKENS[i])} 对 ${escapeHtml(ATTN_TOKENS[j])} 的权重 ${w.toFixed(3)}">${blocked ? '×' : w < 0.005 ? '<.01' : w.toFixed(2)}</div>`;
      });
    });
    return `<section class="visual-lab" aria-labelledby="attn-visual-title">
      <div class="visual-head"><div><div class="eyebrow">Interactive · 动动看</div><h2 id="attn-visual-title">注意力权重与因果掩码</h2><p>每一行是一个查询 token，每一列是它可关注的键。颜色越深，权重越大；每行权重和为 1。下面的分数是<b>教学用固定示例</b>，不是训练好的模型。</p></div><span class="chip accent">交互图解</span></div>
      <div class="visual-body attention-layout">
        <div class="attn-wrap"><div class="attn-grid">${grid}</div></div>
        <div class="visual-panel">
          <div class="visual-control"><label for="attn-temp">温度 T = <b>${temp.toFixed(1)}</b></label><input id="attn-temp" type="range" min="0.4" max="2.5" step="0.1" value="${temp}" data-visual="attn-temp"><div class="range-ends"><span>更尖锐（只看最相关）</span><span>更平滑（关注更分散）</span></div></div>
          <div class="visual-actions"><button type="button" class="btn ${masked ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="attn-mask" aria-pressed="${masked}">${masked ? '因果掩码：已开启' : '因果掩码：已关闭'}</button></div>
          <div class="visual-verdict ${masked ? 'ok' : 'warn'}">${icon(masked ? 'checkCircle' : 'info')}<span>${masked ? '现在只能看自己和左侧；右上角 × 表示被禁止关注未来位置——GPT 类模型采用这种方式。' : '现在是双向注意力：每个位置都能看见整句——BERT 类编码器采用这种方式。'}</span></div>
          <div class="visual-hint">${icon('bulb')}<span>把温度调低，权重会集中到少数键上；调高则更平均。softmax 只改变权重分配，不学习 Q/K/V。</span></div>
        </div>
      </div>
    </section>`;
  }

  function renderSourceGuide(sg, i) {
    const slug = sg.slug || `source-${i + 1}`;
    const outlines = (sg.outline || []).map((o) => `<li><span class="page-range">${escapeHtml(o.pages)}</span><div class="outline-copy"><strong>${escapeHtml(o.title)}</strong><p>${escapeHtml(o.text)}</p></div></li>`).join('');
    return `<details class="source-guide" id="src-${escapeHtml(slug)}" ${i === 0 ? 'open' : ''}>
      <summary><span class="pdf-badge">PDF</span><span class="source-summary-text"><strong>${escapeHtml(sg.title || '课件导览')}</strong><small>${escapeHtml(sg.displayName || slug)} · ${(sg.outline || []).length} 段导览</small></span>${icon('chevronDown', 'chev')}</summary>
      <div class="source-body">
        <div class="source-body-top"><span class="source-role">${escapeHtml(sg.role || '')}</span><a class="pdf-link" href="assets/slides/${encodeURIComponent(slug)}.pdf" target="_blank" rel="noopener">查看原课件 PDF ${icon('external')}</a></div>
        <ul class="outline-list">${outlines}</ul>
      </div>
    </details>`;
  }

  /* ---------- flashcards ---------- */
  function initCardDeck(topicId = 'all', onlyUnknown = false) {
    const available = ALL_CARDS.filter((c) => topicId === 'all' || c.topicId === topicId);
    let cards = available.filter((c) => !onlyUnknown || !progress.cards[c.id]);
    cards = shuffleArray(cards);
    ui.cards = {
      topicId,
      onlyUnknown,
      deck: cards,
      idx: 0,
      flipped: false,
      reviewed: 0,
      knownThis: 0,
      finished: cards.length === 0,
      routeKey: location.hash
    };
  }
  function prepareCards(route) {
    const requested = route.query.topic && TOPIC_MAP[route.query.topic] ? route.query.topic : 'all';
    if (!ui.cards || ui.cards.routeKey !== location.hash) initCardDeck(requested, false);
  }
  function renderCards() {
    const state = ui.cards || { deck: [], idx: 0, flipped: false, finished: true, topicId: 'all', onlyUnknown: false, reviewed: 0, knownThis: 0 };
    const available = ALL_CARDS.filter((c) => state.topicId === 'all' || c.topicId === state.topicId);
    const knownAvailable = available.filter((c) => progress.cards[c.id]).length;
    const filterOptions = `<option value="all" ${state.topicId === 'all' ? 'selected' : ''}>全部章节 · ${ALL_CARDS.length} 张</option>` +
      TOPICS.map((t) => `<option value="${t.id}" ${state.topicId === t.id ? 'selected' : ''}>${pad2(Number(t.number))} · ${escapeHtml(t.shortTitle || t.title)} · ${t._cards.length} 张</option>`).join('');
    const head = folioHeader('cards', 'ACTIVE RECALL', '概念卡片',
      '先试着回答，再翻面核对。没记住的概念可以单独复习。',
      [`共 ${available.length} 张`, `已记住 ${knownAvailable} 张`, `待巩固 ${available.length - knownAvailable} 张`],
      jumpLink('deck', '回顾卡片') + '<a href="#/quiz">去练习场 ↗</a>',
      [Number(state.flipped)]);
    const toolbar = `<div id="deck" class="deck-toolbar" tabindex="-1">
      <div class="toolbar-group">
        <label class="sr-only" for="card-topic">选择章节</label>
        <select class="select-control" id="card-topic">${filterOptions}</select>
        <button type="button" class="btn btn-outline btn-sm" data-action="shuffle-cards">${icon('shuffle')} 洗牌</button>
        <button type="button" class="btn ${state.onlyUnknown ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="cards-unknown">${state.onlyUnknown ? '正在看：待巩固' : '只看没记住'}</button>
      </div>
      <span class="deck-progress-label">${state.finished ? '本次完成' : `第 ${state.idx + 1} / ${state.deck.length} 张`}</span>
    </div>`;
    if (state.finished) {
      const noneInFilter = state.deck.length === 0;
      const allKnownInFilter = available.length > 0 && knownAvailable === available.length;
      let title = '这一组卡片，过关！';
      let desc = `你回顾了 ${state.reviewed} 张卡片，其中 ${state.knownThis} 张一次就记住了。`;
      if (noneInFilter && allKnownInFilter) { title = '这一章的概念卡都记住了'; desc = '可以切换到其他章节，或者去练习场检验一下是否真的会用。'; }
      else if (noneInFilter) { title = '这个筛选下暂时没有卡片'; desc = '换个章节，或者关闭“只看没记住”再来一组。'; }
      return `${head}${toolbar}<div class="card-workspace"><div class="deck-finished">
        <div class="finish-icon">${icon(allKnownInFilter ? 'trophy' : 'check')}</div>
        <h2>${title}</h2><p>${desc}</p>
        <div class="finish-actions">
          <button type="button" class="btn btn-primary" data-action="shuffle-cards">${icon('rotate')} 再来一组</button>
          <button type="button" class="btn btn-outline" data-action="cards-unknown">${icon('sparkles')} 只看没记住</button>
          <a class="btn btn-outline" href="#/quiz">${icon('target')} 去练习场</a>
        </div>
      </div></div>`;
    }
    const card = state.deck[state.idx];
    const topic = TOPIC_MAP[card.topicId];
    const percent = state.deck.length ? (state.idx / state.deck.length) * 100 : 0;
    return `${head}${toolbar}<div class="card-workspace">
      <div class="deck-meter" aria-hidden="true"><i style="--p:${percent}%"></i></div>
      <div class="flashcard ${state.flipped ? 'flipped' : ''}" id="flashcard" data-action="flip-card" role="button" tabindex="0" aria-label="${state.flipped ? '答案面，点击或按空格翻回问题' : '问题面，点击或按空格查看答案'}">
        <div class="flashcard-inner">
          <div class="flash-face flash-front">
            <div class="flash-card-top"><span class="flash-topic">${pad2(Number(topic.number))} · ${escapeHtml(topic.shortTitle || topic.title)}</span><span class="flash-count">${pad2(state.idx + 1)} / ${pad2(state.deck.length)}</span></div>
            <div class="flash-question">${escapeHtml(card.front)}</div>
            <div class="flash-hint">${icon('refresh')} 点击卡片或按 <kbd>Space</kbd> 翻面</div>
          </div>
          <div class="flash-face flash-back">
            <div class="flash-card-top"><span class="flash-topic">Answer · ${escapeHtml(topic.shortTitle || topic.title)}</span><span class="flash-count">${pad2(state.idx + 1)} / ${pad2(state.deck.length)}</span></div>
            <div class="flash-answer-label">${icon('checkCircle')} 参考要点</div>
            <div class="flash-answer">${escapeHtml(card.back)}</div>
            <div class="flash-hint">${icon('refresh')} 点击卡片或按 <kbd>Space</kbd> 再看问题</div>
          </div>
        </div>
      </div>
      <div class="flash-controls">
        <button type="button" class="btn btn-primary btn-reveal" data-action="flip-card">${icon('refresh')} 显示答案 <kbd style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.25);color:#fff">Space</kbd></button>
        <button type="button" class="btn rating-again btn-rating" data-action="rate-card" data-known="0">${icon('rotate')} 待会儿再看 <kbd style="background:rgba(0,0,0,.07);border-color:rgba(0,0,0,.1);color:inherit">←</kbd></button>
        <button type="button" class="btn rating-known btn-rating" data-action="rate-card" data-known="1">${icon('check')} 这次记住了 <kbd style="background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.25);color:#fff">→</kbd></button>
      </div>
      <div class="deck-stats"><span><b>${knownAvailable}</b> 张已记住</span><span><b>${Math.max(0, available.length - knownAvailable)}</b> 张待巩固</span><span><b>${state.knownThis}</b> 张本次记住</span></div>
      <div class="shortcut-note"><span><kbd>Space</kbd> 翻面</span><span><kbd>←</kbd> 待会儿再看</span><span><kbd>→</kbd> 这次记住了</span></div>
    </div>`;
  }
  function flipCard() {
    if (!ui.cards || ui.cards.finished) return;
    ui.cards.flipped = !ui.cards.flipped;
    renderRoute({ preserveScroll: true });
  }
  function rateCard(known) {
    if (!ui.cards || ui.cards.finished || !ui.cards.flipped) return;
    const card = ui.cards.deck[ui.cards.idx];
    if (!card) return;
    if (known) {
      progress.cards[card.id] = Date.now();
      ui.cards.knownThis += 1;
    } else {
      delete progress.cards[card.id];
    }
    progress.lastAt = Date.now();
    ui.cards.reviewed += 1;
    ui.cards.idx += 1;
    ui.cards.flipped = false;
    if (ui.cards.idx >= ui.cards.deck.length) ui.cards.finished = true;
    saveProgress();
    renderRoute({ preserveScroll: true });
  }

  /* ---------- quiz ---------- */
  function startQuiz(topicId = 'all', limit = 15) {
    let pool = topicId === 'all' ? ALL_QUIZ.slice() : ALL_QUIZ.filter((q) => q.topicId === topicId);
    pool = shuffleArray(pool).slice(0, Math.min(limit || pool.length, pool.length));
    if (!pool.length) {
      ui.quiz = { phase: 'setup', routeKey: location.hash };
      toast('这个范围里暂时没有题目。', 'error');
      return;
    }
    ui.quiz = {
      phase: 'running',
      questions: pool,
      idx: 0,
      selected: null,
      submitted: false,
      results: [],
      correctCount: 0,
      settings: { mode: topicId === 'all' ? 'random' : 'topic', topicId, n: limit || 15 },
      routeKey: location.hash
    };
  }
  function startWrongQuiz() {
    const pool = ALL_QUIZ.filter((q) => progress.wrong[q.id]);
    if (!pool.length) {
      ui.quiz = { phase: 'setup', routeKey: location.hash };
      toast('待巩固的题目已经清空了，去练习一组新题吧。');
      return;
    }
    ui.quiz = {
      phase: 'running',
      questions: shuffleArray(pool),
      idx: 0,
      selected: null,
      submitted: false,
      results: [],
      correctCount: 0,
      settings: { mode: 'wrong', topicId: 'wrong', n: pool.length },
      routeKey: location.hash
    };
  }
  function prepareQuiz(route) {
    if (route.query.topic) {
      if (!ui.quiz || ui.quiz.routeKey !== location.hash) {
        const topicId = route.query.topic === 'all' || TOPIC_MAP[route.query.topic] ? route.query.topic : 'all';
        startQuiz(topicId, Number(route.query.n) || 15);
      }
    } else if (route.query.wrong === '1') {
      if (!ui.quiz || ui.quiz.routeKey !== location.hash) startWrongQuiz();
    } else if (ui.quiz && ui.quiz.phase !== 'setup') {
      ui.quiz = { phase: 'setup', routeKey: null };
    }
  }
  function renderQuiz() {
    const phase = ui.quiz && ui.quiz.phase;
    if (phase === 'running') return renderQuizRunning();
    if (phase === 'finished') return renderQuizResult();
    return renderQuizSetup();
  }
  function renderQuizSetup() {
    const s = overallStats();
    const topicOptions = `<option value="all">全部章节 · 随机混合 ${ALL_QUIZ.length} 道题</option>` + TOPICS.map((t) => `<option value="${t.id}">第 ${t.number} 章 · ${escapeHtml(t.title)} · ${t._quiz.length} 题</option>`).join('');
    const head = folioHeader('quiz', 'PRACTICE', '练习场',
      '选一章集中练习，或随机抽题。提交后就能查看解题思路。',
      [`${ALL_QUIZ.length} 道练习`, `${TOPICS.length} 章`, `${s.wrong} 道待巩固`],
      jumpLink('quiz-form', '选择题目') + '<a href="#/cards">概念卡片 ↗</a>');
    return `${head}
      <div class="quiz-setup">
        <form class="setup-card" id="quiz-form" tabindex="-1">
          <h2>选择今天要练的内容</h2><p>按章节会覆盖该章的全部练习题；随机混合则按你选择的数量抽题。选项顺序保持不变，每次抽题顺序会重新打乱。</p>
          <div class="field"><label class="field-label" for="quiz-topic">题目范围</label><select class="select-control" id="quiz-topic" name="topic">${topicOptions}</select></div>
          <div class="field"><label class="field-label" for="quiz-count">随机混合时的题量</label><select class="select-control" id="quiz-count" name="count"><option value="10">10 道 · 快速热身</option><option value="15" selected>15 道 · 推荐</option><option value="20">20 道 · 深度检查</option><option value="999">全部题目 · 完整练习</option></select></div>
          <div class="tip-box" style="margin-top:4px">${icon('bulb')}<div><b>建议：</b>先做 10–15 道随机题了解自己的水平，再回到对应教程学习，最后按章节做练习检验。</div></div>
          <div class="setup-actions"><button type="submit" class="btn btn-primary btn-lg">${icon('play')} 开始练习</button><a class="btn btn-outline btn-lg" href="#/cards">${icon('cards')} 先看概念卡片</a></div>
        </form>
        <div class="setup-side">
          <div class="mini-stat-card"><span class="stat-icon">${icon('checkCircle')}</span><div><b>${s.answered || '—'}</b><span>累计作答</span></div></div>
          <div class="mini-stat-card"><span class="stat-icon lime">${icon('target')}</span><div><b>${s.accuracy == null ? '—' : s.accuracy + '%'}</b><span>累计答对比例</span></div></div>
          <div class="wrong-bank-card">
            <div class="eyebrow">Review queue</div><h3>待巩固 · ${s.wrong} 道</h3><p>${s.wrong ? '这些题上次没答对。再想一遍，答对一次就会从“待巩固”中移除。' : '还没有待巩固的题。开始一组练习后，没答对的题会自动加入这里。'}</p>
            <a class="btn btn-lime btn-sm ${s.wrong ? '' : 'is-disabled'}" href="${s.wrong ? '#/quiz?wrong=1' : '#/quiz'}" ${s.wrong ? '' : 'aria-disabled="true" style="pointer-events:none;opacity:.5"'}>${icon('refresh')} 巩固这些题</a>
          </div>
        </div>
      </div>`;
  }
  function renderQuizRunning() {
    const qz = ui.quiz;
    const q = qz.questions[qz.idx];
    const topic = TOPIC_MAP[q.topicId];
    const answered = qz.submitted;
    const chosen = qz.selected;
    const isCorrect = answered && chosen === q.answer;
    const options = (q.options || []).map((opt, i) => {
      let cls = '';
      if (answered) {
        cls = 'locked';
        if (i === q.answer) cls += ' correct';
        else if (i === chosen) cls += ' wrong';
        else cls += ' dimmed';
      } else if (chosen === i) cls = ' selected';
      const mark = answered && i === q.answer ? icon('checkCircle', 'option-icon') : (answered && i === chosen ? icon('x', 'option-icon') : '');
      return `<button type="button" class="quiz-option ${cls}" data-action="quiz-select" data-index="${i}" ${answered ? 'tabindex="-1"' : ''}><span class="letter">${String.fromCharCode(65 + i)}</span><span class="option-text">${escapeHtml(opt)}</span>${mark}</button>`;
    }).join('');
    const percent = ((qz.idx + (answered ? 1 : 0)) / qz.questions.length) * 100;
    const feedback = answered ? `<div class="feedback ${isCorrect ? '' : 'wrong'}">
      <div class="feedback-head">${icon(isCorrect ? 'checkCircle' : 'alert')} ${isCorrect ? '答对了，说明这个知识点已经理解。' : '这题还没想通很正常，下面把思路补上。'}</div>
      <p><b>正确答案：${String.fromCharCode(65 + q.answer)}. ${escapeHtml(q.options[q.answer])}</b>${isCorrect ? '' : `<br>你的选择：${String.fromCharCode(65 + chosen)}. ${escapeHtml(q.options[chosen])}`}</p>
      <p style="margin-top:7px">${escapeHtml(q.explanation)}</p>
    </div>` : '';
    const last = qz.idx === qz.questions.length - 1;
    const actions = answered
      ? `<button type="button" class="btn btn-primary" data-action="quiz-next">${last ? '查看本次小结' : '下一题'} ${icon('arrowRight')}</button>`
      : `<button type="button" class="btn btn-primary" data-action="quiz-submit" ${chosen == null ? 'disabled' : ''}>检查答案 ${icon('check')}</button>`;
    const name = qz.settings.mode === 'wrong' ? '待巩固练习' : qz.settings.mode === 'random' ? '随机混合练习' : escapeHtml(topic.shortTitle || topic.title);
    return `<div class="mode-head">
        <div><div class="eyebrow">PRACTICE</div><h1>${name}</h1></div>
        <a class="text-link" href="#/quiz">结束练习 ${icon('arrowRight')}</a>
      </div>
      <div class="quiz-shell">
        <div class="quiz-topline"><span class="quiz-progress-text">第 <b>${qz.idx + 1}</b> / ${qz.questions.length} 题</span><span class="quiz-score-chip">${icon('trophy')} 已答对 ${qz.correctCount} 题</span></div>
        <div class="quiz-meter"><i style="--p:${percent}%"></i></div>
        <article class="quiz-card">
          <div class="quiz-tags"><span class="quiz-number">Q${pad2(qz.idx + 1)}</span><span class="chip accent">${pad2(Number(topic.number))} ${escapeHtml(topic.shortTitle || topic.title)}</span><span class="chip">单选题</span></div>
          <h2 class="quiz-question">${escapeHtml(q.question)}</h2>
          <div class="quiz-options" role="group" aria-label="选项">${options}</div>
          ${feedback}
          <div class="quiz-actions">${actions}</div>
        </article>
      </div>`;
  }
  function selectQuizOption(index) {
    if (!ui.quiz || ui.quiz.phase !== 'running' || ui.quiz.submitted) return;
    const q = ui.quiz.questions[ui.quiz.idx];
    if (index < 0 || index >= (q.options || []).length) return;
    ui.quiz.selected = index;
    renderRoute({ preserveScroll: true });
  }
  function submitQuizAnswer() {
    const qz = ui.quiz;
    if (!qz || qz.phase !== 'running' || qz.submitted || qz.selected == null) return;
    const q = qz.questions[qz.idx];
    const correct = qz.selected === q.answer;
    qz.submitted = true;
    qz.results.push({ questionId: q.id, selected: qz.selected, correct });
    if (correct) qz.correctCount += 1;
    const stat = progress.quizStats[q.topicId] || { correct: 0, total: 0 };
    stat.total += 1;
    if (correct) stat.correct += 1;
    progress.quizStats[q.topicId] = stat;
    if (correct) {
      if (progress.wrong[q.id]) delete progress.wrong[q.id];
    } else {
      progress.wrong[q.id] = (progress.wrong[q.id] || 0) + 1;
    }
    progress.lastAt = Date.now();
    saveProgress();
    renderRoute({ preserveScroll: true });
  }
  function nextQuizQuestion() {
    const qz = ui.quiz;
    if (!qz || qz.phase !== 'running' || !qz.submitted) return;
    if (qz.idx + 1 >= qz.questions.length) {
      qz.phase = 'finished';
      const settings = qz.settings;
      let label = '随机混合练习';
      if (settings.mode === 'topic' && TOPIC_MAP[settings.topicId]) label = `${TOPIC_MAP[settings.topicId].shortTitle} · 章节练习`;
      if (settings.mode === 'wrong') label = '待巩固练习';
      const attempt = {
        at: Date.now(),
        score: qz.correctCount,
        total: qz.questions.length,
        label,
        mode: settings.mode,
        topicId: settings.topicId
      };
      progress.attempts.unshift(attempt);
      progress.attempts = progress.attempts.slice(0, 40);
      progress.lastAt = Date.now();
      saveProgress();
    } else {
      qz.idx += 1;
      qz.selected = null;
      qz.submitted = false;
    }
    renderRoute();
  }
  function renderQuizResult() {
    const qz = ui.quiz;
    const total = qz.questions.length;
    const pct = total ? Math.round((qz.correctCount / total) * 100) : 0;
    let headline = '别急，练习的价值正是发现还没理解的地方。';
    let sub = '没答对的题已进入“待巩固”。先看思路，再回到对应章节读那一小节，过一会儿再练一次。';
    if (pct >= 90) { headline = '很棒，这一组知识点你已经能辨析了。'; sub = '试着用自己的话解释一遍为什么，或者去代码实验把它实现出来，理解会更牢。'; }
    else if (pct >= 75) { headline = '掌握得不错，再把少数模糊点弄清楚。'; sub = '大部分判断都准确。剩下几道正好指出下一小步该学什么，别急着跳过。'; }
    else if (pct >= 60) { headline = '已经上路，再补几个关键概念。'; sub = '建议先读“待巩固”题目的思路，再回到对应章节和代码实验，最后重做一遍。'; }
    const ringColor = pct >= 80 ? '#16856a' : pct >= 60 ? '#3158f5' : '#ff7a59';
    const items = qz.results.map((res, i) => {
      const q = qz.questions[i];
      const t = TOPIC_MAP[q.topicId];
      return `<div class="review-item ${res.correct ? 'correct' : 'wrong'}">
        <div class="review-q"><span class="result-mark">${icon(res.correct ? 'check' : 'x')}</span><span>${pad2(i + 1)}. ${escapeHtml(q.question)} <span class="muted" style="font-weight:500">· ${escapeHtml(t.shortTitle || t.title)}</span></span></div>
        <div class="review-answer"><b>正确答案：</b>${String.fromCharCode(65 + q.answer)}. ${escapeHtml(q.options[q.answer])}${res.correct ? '' : `<br><b>你的选择：</b>${String.fromCharCode(65 + res.selected)}. ${escapeHtml(q.options[res.selected])}`}</div>
        <div class="review-explanation"><b>思路：</b>${escapeHtml(q.explanation)}</div>
      </div>`;
    }).join('');
    const hasWrong = qz.results.some((r) => !r.correct);
    return `<div class="mode-head"><div><div class="eyebrow">REVIEW</div><h1>练习小结</h1></div>
        <a class="text-link" href="#/progress">学习档案 ${icon('arrowRight')}</a>
      </div>
      <div class="quiz-shell">
      <section class="quiz-result">
        <div class="result-top">
          <div class="ring result-ring" style="--p:${pct};--ring-c:${ringColor}"><div><strong>${pct}%</strong><small>本次答对比例</small></div></div>
          <div class="result-copy"><div class="eyebrow">Practice complete · 本次练习完成</div><h2>${headline}</h2><p>${sub}</p></div>
        </div>
        <div class="result-stats">
          <div class="result-stat"><b>${qz.correctCount}</b><span>答对</span></div>
          <div class="result-stat"><b>${total - qz.correctCount}</b><span>待巩固</span></div>
          <div class="result-stat"><b>${total}</b><span>本次练习数</span></div>
        </div>
        <div class="result-review"><h3>逐题回看</h3>${items}</div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary" data-action="quiz-retry">${icon('rotate')} 再练一次</button>
          ${hasWrong ? `<a class="btn btn-outline" href="#/quiz?wrong=1">${icon('refresh')} 巩固没答对的题</a>` : ''}
          <a class="btn btn-outline" href="#/quiz">${icon('list')} 返回练习场</a>
        </div>
      </section>
    </div>`;
  }
  function retryQuiz() {
    const qz = ui.quiz;
    if (!qz || !qz.settings) return;
    if (qz.settings.mode === 'wrong') startWrongQuiz();
    else startQuiz(qz.settings.topicId, qz.settings.n);
    window.scrollTo({ top: 0, behavior: 'auto' });
    renderRoute({ preserveScroll: true });
  }

  /* ---------- quick reference ---------- */
  function renderCheatsheet() {
    const formulaTopics = TOPICS.map((t) => {
      const formulas = [];
      (t.sections || []).forEach((sec, si) => (sec.formulas || []).forEach((f) => formulas.push({ ...f, section: sec.title, sIndex: si })));
      return { topic: t, formulas };
    });
    const totalFormulas = formulaTopics.reduce((sum, x) => sum + x.formulas.length, 0);
    const nav = formulaTopics.filter((x) => x.formulas.length).map(({ topic }) => `<a href="#/cheatsheet?topic=${topic.id}">${topic.number} ${escapeHtml(topic.shortTitle || topic.title)}</a>`).join('');
    const quickrefs = QUICK_REFS.map((ref) => `<section class="quickref-card" id="quickref-${ref.id}">
      <div class="quickref-head"><span class="quickref-icon">${icon('code')}</span><h2>${escapeHtml(ref.title)}</h2><span class="chip">${ref.items.length} 个常用片段</span></div>
      ${ref.items.map((it, idx) => `<div class="quickref-item"><h3>${escapeHtml(it.name)}</h3><p>${escapeHtml(it.desc)}</p><div class="code-block-wrap compact"><div class="code-block-head"><span>${escapeHtml(it.name)}</span><button type="button" class="code-tool" data-action="copy-code" data-copy-token="ref:${ref.id}:${idx}">${icon('copy')} 复制</button></div><pre><code class="language-python">${escapeHtml(it.code)}</code></pre></div></div>`).join('')}
    </section>`).join('');
    const cards = formulaTopics.map(({ topic, formulas }) => `<section class="cheat-topic" id="cheat-${topic.id}" style="--c:${topic.accent};--soft:${topic.soft}">
      <div class="cheat-topic-head"><span class="cheat-topic-no">${pad2(Number(topic.number))}</span><h2>${escapeHtml(topic.title)}</h2><a href="#/topic/${topic.id}">看教程 ${icon('arrowRight')}</a></div>
      <div class="cheat-formulas">${formulas.length ? formulas.map((f) => `<div class="cheat-formula"><div class="cheat-formula-label">${escapeHtml(f.note || f.section)}</div><div class="cheat-formula-math">${tex(f.latex, true)}</div>${f.note && f.note !== f.section ? `<div class="cheat-formula-case">${escapeHtml(f.section)}</div>` : ''}</div>`).join('') : '<div class="cheat-empty">本章以概念、案例与代码为主，没有额外公式。可以到对应教程里看讲解与实验。</div>'}</div>
    </section>`).join('');
    const symbolsHtml = SYMBOLS.map((s) => `<div class="symbol-item"><code>${escapeHtml(s.symbol)}</code><div><p>${escapeHtml(s.meaning)}</p><span>${escapeHtml(s.where)}</span></div></div>`).join('');
    const head = folioHeader('cheatsheet', 'QUICK REFERENCE', '速查手册',
      '按章节查公式、查符号，快速复制 NumPy 或 PyTorch 代码。',
      [`${totalFormulas} 条公式`, `${QUICK_REFS.reduce((sum, ref) => sum + ref.items.length, 0)} 个代码片段`, `${SYMBOLS.length} 个符号`],
      jumpLink('formula-list', '按章查公式') + jumpLink('quickref-title', '代码片段', false) + jumpLink('symbol-title', '符号词典', false));
    return `${head}
      <section class="quickref-section" aria-labelledby="quickref-title">
        <div class="section-head" style="margin-top:32px"><div><div class="eyebrow">Code snippets</div><h2 id="quickref-title" tabindex="-1">写代码时，翻这里</h2><p>可直接复制的 NumPy / PyTorch 常用写法，以及训练前后的检查清单。</p></div></div>
        <div class="quickref-grid">${quickrefs}</div>
      </section>
      <section class="compare-block"><div class="compare-block-head">Three comparisons worth remembering</div>
        <div class="compare-grid">
          <article class="compare-card"><h3>损失函数 → 最优预测</h3><div class="compare-sub">给定 x，最小化条件期望损失</div><ul><li><b>平方损失</b>：条件均值 E[t | x]</li><li><b>绝对损失</b>：条件中位数 median(t | x)</li><li><b>0 / 1 损失</b>：后验概率最大的类（Bayes 分类器）</li></ul></article>
          <article class="compare-card"><h3>Bagging vs Boosting</h3><div class="compare-sub">都组合多个模型，但工作方式不同</div><ul><li><b>Bagging</b>：并行、bootstrap 重采样，主要降低方差</li><li><b>Boosting</b>：序贯、重加权错例，主要降低偏差</li><li><b>随机森林</b>：在 Bagging 上再随机选特征，降低树之间的相关性</li></ul></article>
          <article class="compare-card"><h3>On-policy vs Off-policy</h3><div class="compare-sub">看“更新用的策略”和“行动的策略”是否相同</div><ul><li><b>Sarsa</b>：on-policy，目标含实际下一动作 a′</li><li><b>Q-learning</b>：off-policy，目标是下一状态的最优 max Q</li><li><b>Expected Sarsa</b>：对下一动作按策略求期望；可 on 也可 off</li></ul></article>
        </div>
      </section>
      <section class="symbol-section" aria-labelledby="symbol-title">
        <div class="section-head" style="margin-top:32px"><div><div class="eyebrow">Symbol dictionary</div><h2 id="symbol-title" tabindex="-1">符号小词典：看到公式不再发懵</h2><p>数学和代码里反复出现的符号，用一句话说明它是什么、在哪里用。遇到陌生符号随时回来查。</p></div></div>
        <div class="symbol-grid">${symbolsHtml}</div>
      </section>
      <div class="section-head" style="margin-top:34px"><div><div class="eyebrow">Formula index</div><h2 id="formula-list" tabindex="-1">按章节查公式</h2><p>点击章名可跳到对应教程；公式旁的说明写清了符号与使用场景。</p></div></div>
      <div class="cheat-nav" aria-label="章节公式跳转">${nav}</div>
      <div class="cheat-grid">${cards}</div>
    `;
  }

  /* ---------- learning profile ---------- */
  function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function renderProgress() {
    const s = overallStats();
    let headline = '从第一课开始，把每一步都算数。';
    if (s.mastery >= 82) headline = '学得很扎实，去项目里检验一下。';
    else if (s.mastery >= 45) headline = '节奏不错，继续读、写、练。';
    else if (s.completed > 0) headline = '已经开始了，保持这个节奏。';
    const donePct = TOPICS.length ? Math.round((s.completed / TOPICS.length) * 100) : 0;
    const labsPct = LABS.length ? Math.round((s.labsDone / LABS.length) * 100) : 0;
    const cardsPct = ALL_CARDS.length ? Math.round((s.cardsKnown / ALL_CARDS.length) * 100) : 0;
    const rows = TOPICS.map((t) => {
      const p = topicProgress(t);
      return `<a class="progress-topic" href="#/topic/${t.id}" style="--c:${t.accent}">
        <span class="progress-topic-no">${t.number}</span>
        <span class="progress-topic-name">${escapeHtml(t.shortTitle || t.title)}${p.done ? ' ✓' : ''}</span>
        <span class="progress-mini mini-mastery" title="章节学习进度"><span class="progress-track"><i style="--p:${p.mastery}%"></i></span><span>${p.mastery}%</span></span>
        <span class="progress-mini mini-cards" title="概念卡片"><span class="progress-track"><i style="--p:${p.cardsPct}%"></i></span><span>${p.cardsKnown}/${p.cardsTotal}</span></span>
        <span class="progress-mini mini-quiz" title="练习答对比例"><span class="progress-track"><i style="--p:${p.quizAcc == null ? 0 : p.quizAcc}%"></i></span><span>${p.quizAcc == null ? '—' : p.quizAcc + '%'}</span></span>
      </a>`;
    }).join('');
    const attempts = (progress.attempts || []).slice(0, 8).map((a) => {
      const pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
      return `<li><span class="attempt-ico">${icon(a.mode === 'wrong' ? 'refresh' : 'target')}</span><div class="attempt-main"><strong>${escapeHtml(a.label || '练习')}</strong><small>${formatTime(a.at)}</small></div><span class="attempt-score ${pct >= 80 ? 'good' : pct < 60 ? 'low' : ''}">${a.score} / ${a.total}</span></li>`;
    }).join('');
    const head = folioHeader('progress', 'LEARNING RECORD', '学习档案',
      '每道光柱代表一章。学得越多，亮起的部分就越长。',
      [`总学习进度 ${s.mastery}%`, `已学完 ${s.completed} 章`, `已完成 ${s.labsDone} 个实验`],
      studyLink() + jumpLink('chapter-records', '各章进度', false),
      TOPICS.map(t => topicProgress(t).mastery));
    return `${head}
      <div class="progress-top">
        <section class="mastery-panel">
          <div class="ring" style="--p:${s.mastery}"><div><strong>${s.mastery}%</strong><small>总学习进度</small></div></div>
          <div class="mastery-copy"><div class="eyebrow">Your learning journey</div><h2>${headline}</h2><p>总学习进度是 ${TOPICS.length} 章进度的平均。每章 = 已学完 35% + 概念卡片 35% + 练习答对比例 30%；代码实验完成情况单独记录。</p></div>
        </section>
        <section class="metric-panel" aria-label="四项学习指标">
          <div class="metric-line"><span class="metric-ico">${icon('files')}</span><div class="metric-info"><div class="metric-info-top"><span>已学完章节</span><b>${s.completed} / ${TOPICS.length}</b></div><div class="progress-track"><i style="--p:${donePct}%"></i></div></div></div>
          <div class="metric-line"><span class="metric-ico">${icon('code')}</span><div class="metric-info"><div class="metric-info-top"><span>已完成代码实验</span><b>${s.labsDone} / ${LABS.length}</b></div><div class="progress-track"><i style="--p:${labsPct}%"></i></div></div></div>
          <div class="metric-line"><span class="metric-ico">${icon('cards')}</span><div class="metric-info"><div class="metric-info-top"><span>已记住概念卡片</span><b>${s.cardsKnown} / ${ALL_CARDS.length}</b></div><div class="progress-track"><i style="--p:${cardsPct}%"></i></div></div></div>
          <div class="metric-line"><span class="metric-ico">${icon('target')}</span><div class="metric-info"><div class="metric-info-top"><span>练习答对比例</span><b>${s.accuracy == null ? '暂无练习' : s.accuracy + '%'}</b></div><div class="progress-track"><i style="--p:${s.accuracy || 0}%"></i></div></div></div>
        </section>
      </div>
      <section class="progress-panel" id="chapter-records" tabindex="-1">
        <div class="panel-head"><h2>各章进度</h2><small>章节进度 / 概念卡片 / 练习答对比例</small></div>
        ${rows}
      </section>
      <div class="activity-layout">
        <section class="progress-panel" style="margin-bottom:0">
          <div class="panel-head"><h2>最近练习</h2><small>${progress.attempts.length ? '最近 ' + Math.min(8, progress.attempts.length) + ' 次' : ''}</small></div>
          ${attempts ? `<ul class="attempt-list">${attempts}</ul>` : `<div class="empty-inline">还没有完成过一组练习。<a class="text-link" href="#/quiz">现在去练习场 →</a></div>`}
        </section>
        <aside class="data-card">
          <h3>把学习手账握在自己手里</h3><p>进度默认保存在浏览器 local storage 中，不会跨设备同步。你可以导出为 JSON 做备份；换浏览器后导入功能暂未提供，导出文件可留作记录。</p>
          <div class="data-actions"><button type="button" class="btn btn-outline btn-sm" data-action="export-progress">${icon('download')} 导出记录</button><button type="button" class="btn btn-danger btn-sm" data-action="reset-progress">${icon('refresh')} 重置进度</button></div>
          <div class="tip-box" style="margin-top:15px">${icon('info')}<div>进度只是学习导航，不是能力评判。能独立讲清一个概念、从零写出代码、完成一个项目，才是更可靠的“学会了”。</div></div>
        </aside>
      </div>`;
  }

  function exportProgress() {
    try {
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), course: 'COE 4SL4', progress }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ml-study-notes-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('学习档案已导出为 JSON 文件。');
    } catch (err) {
      toast('导出失败，请检查浏览器是否允许下载。', 'error');
    }
  }
  function resetProgress() {
    const ok = window.confirm('确定要重置全部学习记录吗？章节完成、代码实验、概念卡片、练习统计与待巩固题目都会被清空，且不能撤销。');
    if (!ok) return;
    progress = defaultProgress();
    try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
    ui.cards = null;
    ui.quiz = { phase: 'setup', routeKey: null };
    toast('学习档案已重置。');
    renderRoute({ preserveScroll: true });
  }

  function renderNotFound() {
    return `<section class="deck-finished" style="margin-top:35px"><div class="finish-icon">${icon('search')}</div><h2>没有找到这条学习路径</h2><p>可能是链接写错了，或者这个章节已经移动。回到学习首页，从学习路线重新开始吧。</p><div class="finish-actions"><a class="btn btn-primary" href="#/home">${icon('home')} 返回学习首页</a></div></section>`;
  }

  /* ---------- search ---------- */
  function buildSearchIndex() {
    const index = [];
    const push = (type, title, subtitle, href, searchable, order = 0) => {
      index.push({ type, title, subtitle, href, searchable: searchable.toLowerCase(), order });
    };
    TOPICS.forEach((t) => {
      push('教程', `第 ${t.number} 章 · ${t.title}`, t.subtitle, `#/topic/${t.id}`, `${t.title} ${t.shortTitle} ${t.subtitle} ${t.summary} ${t.family} ${t.why || ''} ${VISUAL_TOPICS.has(t.id) ? '交互图解 动动看' : ''}`, 0);
      (t.sections || []).forEach((sec, i) => {
        push('教程', `${t.shortTitle} · ${sec.title}`, sec.lead || '', `#/topic/${t.id}?s=${i}`, `${t.title} ${sec.title} ${sec.lead} ${(sec.body || []).join(' ')} ${sec.tip || ''}`, 1);
        (sec.formulas || []).forEach((f) => {
          push('公式', f.note || `${t.shortTitle} · ${sec.title}`, f.latex, `#/topic/${t.id}?s=${i}`, `${t.title} ${sec.title} ${f.note || ''} ${f.latex}`, 2);
        });
      });
      (t.flashcards || []).forEach((f) => {
        push('概念卡', f.front, f.back, `#/cards?topic=${t.id}`, `${t.title} ${f.front} ${f.back}`, 3);
      });
      (t.quiz || []).forEach((q) => {
        push('练习', q.question, (q.options || []).join(' / '), `#/quiz?topic=${t.id}&n=99`, `${t.title} ${q.question} ${(q.options || []).join(' ')} ${q.explanation}`, 4);
      });
      (t.sourceGuides || []).forEach((sg) => {
        push('课件', sg.title || sg.displayName, `${sg.displayName} · ${sg.role || ''}`, `#/topic/${t.id}?src=${encodeURIComponent(sg.slug || '')}`, `${t.title} ${sg.title || ''} ${sg.displayName || ''} ${sg.role || ''} ${(sg.outline || []).map((o) => `${o.title} ${o.text}`).join(' ')}`, 5);
      });
    });
    LABS.forEach((lab) => {
      const t = lab._topic || TOPIC_MAP[lab.topicId] || {};
      push('代码', lab.title, `${lab.duration} · ${lab.summary}`, `#/topic/${lab.topicId}?lab=${lab.id}`, `${lab.title} ${lab.summary} ${(lab.steps || []).join(' ')} ${lab.code} ${lab.output || ''} ${lab.challenge || ''}`, 0);
    });
    PROJECTS.forEach((p) => {
      push('项目', p.title, p.subtitle, '#/projects', `${p.title} ${p.subtitle} ${p.brief} ${p.skills.join(' ')} ${p.steps.map((s) => `${s.title} ${s.detail}`).join(' ')}`, 0);
    });
    QUICK_REFS.forEach((ref) => {
      ref.items.forEach((it) => push('速查', `${ref.title} · ${it.name}`, it.desc, `#/cheatsheet?ref=${ref.id}`, `${ref.title} ${it.name} ${it.desc} ${it.code}`, 2));
    });
    return index;
  }
  function highlightText(text, terms) {
    let safe = escapeHtml(text);
    terms.forEach((term) => {
      if (!term) return;
      try {
        const re = new RegExp(escapeRegExp(escapeHtml(term)), 'gi');
        safe = safe.replace(re, (match) => `<mark>${match}</mark>`);
      } catch (err) { /* ignore malformed regex */ }
    });
    return safe;
  }
  function makeSnippet(text, terms, max = 115) {
    if (!text) return '';
    const lower = text.toLowerCase();
    let pos = -1;
    for (const term of terms) {
      const p = lower.indexOf(term);
      if (p >= 0 && (pos < 0 || p < pos)) pos = p;
    }
    if (pos < 0) pos = 0;
    const start = Math.max(0, pos - 30);
    const cut = text.slice(start, start + max);
    return `${start > 0 ? '…' : ''}${cut}${start + max < text.length ? '…' : ''}`;
  }
  function codeFromToken(token) {
    const parts = String(token).split(':');
    if (parts[0] === 'lab') {
      const lab = LAB_MAP[parts[1]];
      return lab ? lab.code : '';
    }
    if (parts[0] === 'ref') {
      const ref = QUICK_REFS.find((r) => r.id === parts[1]);
      if (!ref) return '';
      const item = ref.items[Number(parts[2])];
      return item ? item.code : '';
    }
    return '';
  }
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      toast('代码已复制到剪贴板，去编辑器里运行试试。');
    } catch (err) {
      toast('复制失败，可以手动选中代码或下载 .py 文件。', 'error');
    }
  }
  function openSearch() {
    closeMobileNav();
    ui.searchOpen = true;
    ui.searchActive = -1;
    const layer = $('#search-layer');
    layer.hidden = false;
    document.body.classList.add('no-scroll');
    const input = $('#search-input');
    input.value = '';
    renderSearch('');
    requestAnimationFrame(() => input.focus());
  }
  function closeSearch(restoreFocus = true) {
    if (!ui.searchOpen) return;
    ui.searchOpen = false;
    $('#search-layer').hidden = true;
    syncBodyLock();
    if (restoreFocus) $('#search-trigger').focus();
  }
  function renderSearch(query) {
    const box = $('#search-results');
    const needle = query.trim().toLowerCase();
    const terms = needle.split(/\s+/).filter(Boolean);
    if (!terms.length) {
      box.innerHTML = `<div class="search-empty">${icon('search')}<strong>想学什么，直接搜。</strong><span>可搜索 ${TOPICS.length} 章教程、${LABS.length} 个代码实验、${PROJECTS.length} 个项目、公式、概念卡片与练习题。</span><div class="search-suggestions"><small>试试这些</small>${['NumPy', '梯度下降', 'PyTorch', 'Attention', '过拟合', '准确率'].map((s) => `<button type="button" data-search-suggest="${s}">${s}</button>`).join('')}</div></div>`;
      ui.searchActive = -1;
      return;
    }
    let matches = (ui.searchIndex || []).filter((item) => terms.every((term) => item.searchable.includes(term)));
    matches.sort((a, b) => {
      const at = terms.some((t) => a.title.toLowerCase().includes(t)) ? 0 : 1;
      const bt = terms.some((t) => b.title.toLowerCase().includes(t)) ? 0 : 1;
      return at - bt || a.order - b.order;
    });
    matches = matches.slice(0, 28);
    if (!matches.length) {
      box.innerHTML = `<div class="search-empty">${icon('search')}<strong>没有找到“${escapeHtml(query.trim())}”</strong><span>试试更短的关键词：NumPy、梯度下降、PyTorch、Attention、交叉熵、召回率。</span></div>`;
      ui.searchActive = -1;
      return;
    }
    box.innerHTML = `<div class="search-count">${matches.length >= 28 ? '显示前 28 条相关结果' : `找到 ${matches.length} 条相关结果`} · 按 Enter 打开第一条</div>` + matches.map((m, i) => `<a class="search-result ${i === ui.searchActive ? 'active' : ''}" href="${m.href}" data-search-result="${i}">
      <span class="search-type">${m.type}</span>
      <span class="search-result-text"><strong>${highlightText(m.title, terms)}</strong><small>${highlightText(makeSnippet(m.subtitle, terms), terms)}</small></span>
    </a>`).join('');
    if (ui.searchActive >= matches.length) ui.searchActive = matches.length - 1;
  }
  function moveSearchActive(delta) {
    const items = $$('.search-result');
    if (!items.length) return;
    ui.searchActive = (ui.searchActive + delta + items.length) % items.length;
    items.forEach((el, i) => {
      el.classList.toggle('active', i === ui.searchActive);
      el.style.background = i === ui.searchActive ? 'var(--blue-soft)' : '';
      if (i === ui.searchActive) el.scrollIntoView({ block: 'nearest' });
    });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (event) => {
    for (const menu of $$('.practice-nav[open]')) {
      if (!menu.querySelector('summary').contains(event.target)) menu.open = false;
    }
    if (ui.searchOpen && event.target === $('#search-layer')) { closeSearch(); return; }
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    if (action === 'jump-to') {
      const target = document.getElementById(actionEl.dataset.target);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      return;
    }
    if (action === 'toggle-topic') {
      const id = actionEl.dataset.topic;
      if (!TOPIC_MAP[id]) return;
      const next = !progress.completed[id];
      if (next) {
        progress.completed[id] = Date.now();
        progress.lastTopic = id;
        progress.lastAt = Date.now();
        toast(`太棒了，第 ${TOPIC_MAP[id].number} 章「${TOPIC_MAP[id].shortTitle || TOPIC_MAP[id].title}」已标记为学完。`);
      } else {
        delete progress.completed[id];
        toast('已取消本章的“学完”标记。');
      }
      saveProgress();
      renderRoute({ preserveScroll: true });
    } else if (action === 'filter-topics') {
      ui.topicFilter = actionEl.dataset.phase || 'all';
      renderRoute({ preserveScroll: true });
      $('.tutorial-filters [aria-pressed="true"]').focus({ preventScroll: true });
    } else if (action === 'flip-card') {
      flipCard();
    } else if (action === 'rate-card') {
      rateCard(actionEl.dataset.known === '1');
    } else if (action === 'shuffle-cards') {
      if (ui.cards) { initCardDeck(ui.cards.topicId, ui.cards.onlyUnknown); ui.cards.routeKey = location.hash; }
      renderRoute({ preserveScroll: true });
    } else if (action === 'cards-unknown') {
      if (ui.cards) { initCardDeck(ui.cards.topicId, !ui.cards.onlyUnknown); ui.cards.routeKey = location.hash; }
      window.scrollTo({ top: 0, behavior: 'auto' });
      renderRoute({ preserveScroll: true });
    } else if (action === 'quiz-select') {
      selectQuizOption(Number(actionEl.dataset.index));
    } else if (action === 'quiz-submit') {
      submitQuizAnswer();
    } else if (action === 'quiz-next') {
      nextQuizQuestion();
    } else if (action === 'quiz-retry') {
      retryQuiz();
    } else if (action === 'gd-step') {
      gdAdvance(1);
    } else if (action === 'gd-run5') {
      gdAdvance(5);
    } else if (action === 'gd-reset') {
      ui.visuals.gdW = 3;
      ui.visuals.gdSteps = 0;
      renderRoute({ preserveScroll: true });
    } else if (action === 'attn-mask') {
      ui.visuals.attnMasked = ui.visuals.attnMasked === false ? true : false;
      renderRoute({ preserveScroll: true });
    } else if (action === 'toggle-lab') {
      const id = actionEl.dataset.lab;
      if (!LAB_MAP[id]) return;
      const lab = LAB_MAP[id];
      if (progress.labs[id]) {
        delete progress.labs[id];
        toast('已取消该实验的完成标记。');
      } else {
        progress.labs[id] = Date.now();
        const t = lab._topic || TOPIC_MAP[lab.topicId];
        if (t) progress.lastTopic = t.id;
        progress.lastAt = Date.now();
        toast('实验完成！记得尝试卡片里的进阶挑战。');
      }
      saveProgress();
      renderRoute({ preserveScroll: true });
    } else if (action === 'copy-code') {
      const token = actionEl.dataset.copyToken || '';
      const code = codeFromToken(token);
      if (code) copyToClipboard(code);
    } else if (action === 'export-progress') {
      exportProgress();
    } else if (action === 'reset-progress') {
      resetProgress();
    }
  });

  document.addEventListener('keydown', (event) => {
    const editable = Boolean(event.target && (event.target.matches('input, textarea, select') || event.target.isContentEditable));
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (ui.searchOpen) closeSearch(); else openSearch();
      return;
    }
    if (event.key === 'Escape') {
      const menu = $('.practice-nav[open]');
      if (menu) {
        menu.open = false;
        menu.querySelector('summary').focus();
        return;
      }
      if (ui.searchOpen) { event.preventDefault(); closeSearch(); return; }
      if (document.body.classList.contains('nav-open')) { closeMobileNav(); return; }
    }
    if (ui.searchOpen) return;
    if (editable) return;
    const route = parseHash();
    if (route.name !== 'cards' || !ui.cards || ui.cards.finished) return;
    if (event.code === 'Space' || (event.key === 'Enter' && event.target && event.target.id === 'flashcard')) {
      event.preventDefault();
      flipCard();
    } else if (ui.cards.flipped && event.key === 'ArrowRight') {
      event.preventDefault();
      rateCard(true);
    } else if (ui.cards.flipped && event.key === 'ArrowLeft') {
      event.preventDefault();
      rateCard(false);
    }
  });

  const searchInput = $('#search-input');
  searchInput.addEventListener('input', () => { ui.searchActive = -1; renderSearch(searchInput.value); });
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); moveSearchActive(1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); moveSearchActive(-1); }
    else if (event.key === 'Enter') {
      event.preventDefault();
      const items = $$('.search-result');
      if (items.length) { const item = items[ui.searchActive >= 0 ? ui.searchActive : 0]; window.location.hash = item.getAttribute('href').replace(/^#/, ''); closeSearch(false); }
    }
  });
  $('#search-trigger').addEventListener('click', openSearch);
  $('#search-results').addEventListener('click', (event) => {
    const suggestion = event.target.closest('[data-search-suggest]');
    if (suggestion) {
      searchInput.value = suggestion.dataset.searchSuggest;
      ui.searchActive = -1;
      renderSearch(searchInput.value);
      searchInput.focus();
      return;
    }
    if (event.target.closest('.search-result')) closeSearch(false);
  });
  $('#menu-btn').addEventListener('click', () => {
    if (document.body.classList.contains('nav-open')) closeMobileNav(); else openMobileNav();
  });
  $('#scroll').addEventListener('click', () => {
    const distance = $('#cover').classList.contains('still') ? 0 : $('.scene').offsetHeight;
    const target = window.scrollY < distance * .55 ? distance : $('#main').getBoundingClientRect().top + scrollY - $('#topbar').offsetHeight;
    window.scrollTo({ top: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  $('#scrim').addEventListener('click', closeMobileNav);
  $$('.nav-link, .brand, .side-resume').forEach((a) => a.addEventListener('click', closeMobileNav));
  window.addEventListener('hashchange', () => {
    closeSearch(false);
    const next = parseHash();
    const toChapter = next.name === 'topic';
    const fromIndex = lastRoute.name === 'home' || lastRoute.name === 'roadmap';
    if (fromIndex && toChapter && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => renderRoute());
    } else {
      renderRoute();
    }
  });
  window.addEventListener('scroll', () => {
    const bar = $('#topbar');
    if (bar) bar.classList.toggle('scrolled', window.scrollY > 8);
    updateReadingProgress();
  }, { passive: true });
  const backTop = $('#back-to-top');
  if (backTop) backTop.addEventListener('click', () => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- boot ---------- */
  ui.searchIndex = buildSearchIndex();
  if (!location.hash) history.replaceState(null, '', '#/home');
  renderRoute();
})();
