/* =========================================================
   component/courseStore.js — 课程数据标准化、学习进度与全局应用状态
   ========================================================= */
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';

const h = React.createElement;
export const STORE_KEY = 'ml-atlas-progress-v1';
const AUTH_USER_KEY = 'ml-atlas-auth-user-v1';
const AUTH_USERS_KEY = 'ml-atlas-users-v1';
const SITE_VISITS_KEY = 'ml-atlas-site-visits-v1';
const VISUAL_TOPICS = new Set(['t10', 't19', 't22']);

const DATA = window.COURSE_DATA || { meta: {}, topics: [] };
const TOPICS = Array.isArray(DATA.topics) ? DATA.topics : [];
const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
const MODULES = Array.isArray(DATA.modules) ? DATA.modules : [];
const MODULE_MAP = Object.fromEntries(MODULES.map((m) => [m.id, m]));
const LABS = Array.isArray(DATA.labs) ? DATA.labs : [];
const LAB_MAP = Object.fromEntries(LABS.map((l) => [l.id, l]));
const PROJECTS = Array.isArray(DATA.projects) ? DATA.projects : [];
const QUICK_REFS = Array.isArray(DATA.quickRefs) ? DATA.quickRefs : [];
const STUDY_PLANS = Array.isArray(DATA.studyPlans) ? DATA.studyPlans : [];
const FAQS = Array.isArray(DATA.faqs) ? DATA.faqs : [];
const SYMBOLS = Array.isArray(DATA.symbols) ? DATA.symbols : [];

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
  if (!t._pages) t._pages = t.pages;
  if (!t._pages) {
    t._pages = (t.sourceGuides || []).reduce((sum, sg) => {
      const nums = String(sg.pages || '').match(/\d+/g);
      return sum + (nums && nums.length ? Number(nums[nums.length - 1]) : 0);
    }, 0);
  }
  ALL_CARDS.push(...t._cards);
  ALL_QUIZ.push(...t._quiz);
});
LABS.forEach((l) => { l._topic = TOPIC_MAP[l.topicId]; });

export const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));
export const pad2 = (n) => String(n).padStart(2, '0');

export function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function moduleOf(topic) {
  return MODULE_MAP[topic.module] || { id: topic.module, number: '', label: topic.family || '教程', english: '', description: '' };
}

function defaultProgress() {
  return { completed: {}, labs: {}, cards: {}, quizStats: {}, wrong: {}, attempts: [], lastTopic: null, lastAt: null };
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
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

function computeTopicProgress(progress, topic) {
  const done = Boolean(progress.completed[topic.id]);
  const cardsTotal = topic._cards.length;
  const cardsKnown = topic._cards.filter((c) => progress.cards[c.id]).length;
  const cardsPct = cardsTotal ? Math.round((cardsKnown / cardsTotal) * 100) : 0;
  const qStat = progress.quizStats[topic.id] || { correct: 0, total: 0 };
  const quizAcc = qStat.total ? Math.round((qStat.correct / qStat.total) * 100) : null;
  const mastery = Math.round(
    (done ? 35 : 0) +
    (cardsTotal ? (cardsKnown / cardsTotal) * 35 : 0) +
    (qStat.total ? (qStat.correct / qStat.total) * 30 : 0)
  );
  return { done, cardsKnown, cardsTotal, cardsPct, qStat, quizAcc, mastery: clamp(mastery) };
}

function computeOverallStats(progress) {
  const completed = TOPICS.filter((t) => progress.completed[t.id]).length;
  const labsDone = LABS.filter((l) => progress.labs[l.id]).length;
  const cardsKnown = ALL_CARDS.filter((c) => progress.cards[c.id]).length;
  let answered = 0;
  let correct = 0;
  Object.values(progress.quizStats).forEach((st) => {
    answered += st.total || 0;
    correct += st.correct || 0;
  });
  const accuracy = answered ? Math.round((correct / answered) * 100) : null;
  const wrong = ALL_QUIZ.filter((q) => progress.wrong[q.id]).length;
  const mastery = TOPICS.length
    ? Math.round(TOPICS.reduce((sum, t) => sum + computeTopicProgress(progress, t).mastery, 0) / TOPICS.length)
    : 0;
  return { completed, labsDone, cardsKnown, answered, correct, accuracy, wrong, mastery };
}

function buildSearchIndex() {
  const index = [];
  const push = (type, title, subtitle, to, searchable, order = 0) => {
    index.push({ type, title, subtitle, to, searchable: searchable.toLowerCase(), order });
  };
  TOPICS.forEach((t) => {
    push('教程', `第 ${t.number} 章 · ${t.title}`, t.subtitle, `/topic/${t.id}`, `${t.title} ${t.shortTitle} ${t.subtitle} ${t.summary} ${t.family} ${t.why || ''} ${VISUAL_TOPICS.has(t.id) ? '交互图解 动动看' : ''}`, 0);
    (t.sections || []).forEach((sec, i) => {
      push('教程', `${t.shortTitle} · ${sec.title}`, sec.lead || '', `/topic/${t.id}?s=${i}`, `${t.title} ${sec.title} ${sec.lead} ${(sec.body || []).join(' ')} ${sec.tip || ''}`, 1);
      (sec.formulas || []).forEach((f) => {
        push('公式', f.note || `${t.shortTitle} · ${sec.title}`, f.latex, `/topic/${t.id}?s=${i}`, `${t.title} ${sec.title} ${f.note || ''} ${f.latex}`, 2);
      });
    });
    (t.flashcards || []).forEach((f) => {
      push('概念卡', f.front, f.back, `/cards?topic=${t.id}`, `${t.title} ${f.front} ${f.back}`, 3);
    });
    (t.quiz || []).forEach((q) => {
      push('练习', q.question, (q.options || []).join(' / '), `/quiz?topic=${t.id}&n=99`, `${t.title} ${q.question} ${(q.options || []).join(' ')} ${q.explanation}`, 4);
    });
    (t.sourceGuides || []).forEach((sg) => {
      push('课件', sg.title || sg.displayName, `${sg.displayName} · ${sg.role || ''}`, `/topic/${t.id}?src=${encodeURIComponent(sg.slug || '')}`, `${t.title} ${sg.title || ''} ${sg.displayName || ''} ${sg.role || ''} ${(sg.outline || []).map((o) => `${o.title} ${o.text}`).join(' ')}`, 5);
    });
  });
  LABS.forEach((lab) => {
    push('代码', lab.title, `${lab.duration} · ${lab.summary}`, `/topic/${lab.topicId}?lab=${lab.id}`, `${lab.title} ${lab.summary} ${(lab.steps || []).join(' ')} ${lab.code} ${lab.output || ''} ${lab.challenge || ''}`, 0);
  });
  PROJECTS.forEach((p) => {
    push('项目', p.title, p.subtitle, '/practice/projects', `${p.title} ${p.subtitle} ${p.brief} ${p.skills.join(' ')} ${p.steps.map((s) => `${s.title} ${s.detail}`).join(' ')}`, 0);
  });
  QUICK_REFS.forEach((ref) => {
    ref.items.forEach((it) => push('速查', `${ref.title} · ${it.name}`, it.desc, `/cheatsheet?ref=${ref.id}`, `${ref.title} ${it.name} ${it.desc} ${it.code}`, 2));
  });
  return index;
}

export const courseData = {
  DATA,
  TOPICS,
  TOPIC_MAP,
  MODULES,
  MODULE_MAP,
  LABS,
  LAB_MAP,
  PROJECTS,
  QUICK_REFS,
  STUDY_PLANS,
  FAQS,
  SYMBOLS,
  ALL_CARDS,
  ALL_QUIZ,
  VISUAL_TOPICS
};

const AppContext = createContext(null);

function loadAuthUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function loadRegisteredUsers() {
  try {
    const raw = window.localStorage.getItem(AUTH_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    return {};
  }
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function loadSiteVisits() {
  try {
    const raw = window.localStorage.getItem(SITE_VISITS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object') {
      return {
        total: Number(parsed.total) || 0,
        todayDate: parsed.todayDate || getTodayKey(),
        todayCount: Number(parsed.todayCount) || 0,
        lastVisitAt: parsed.lastVisitAt || null
      };
    }
  } catch (err) {
    // ignore storage errors
  }
  return { total: 0, todayDate: getTodayKey(), todayCount: 0, lastVisitAt: null };
}

export function validateAccount(raw) {
  const value = String(raw || '').trim();
  if (!value) return { ok: false, type: null, value: '', message: '请输入手机号或邮箱' };
  const isPhone = /^(?:\+?86)?1[3-9]\d{9}$/.test(value);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (isPhone) return { ok: true, type: 'phone', value, message: '' };
  if (isEmail) return { ok: true, type: 'email', value: value.toLowerCase(), message: '' };
  return { ok: false, type: null, value, message: '请输入有效的手机号（11 位）或邮箱地址' };
}

export function AppProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress);
  const [toastState, setToastState] = useState({ message: '', kind: '', visible: false });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authUser, setAuthUser] = useState(loadAuthUser);
  const [registeredCount, setRegisteredCount] = useState(() => Object.keys(loadRegisteredUsers()).length);
  const [visitInfo, setVisitInfo] = useState(loadSiteVisits);
  const [topicFilter, setTopicFilter] = useState('all');
  const [resetVersion, setResetVersion] = useState(0);

  const toastTimerRef = useRef(null);
  const storageWarnedRef = useRef(false);

  const recordHomeVisit = useCallback(() => {
    const current = loadSiteVisits();
    const today = getTodayKey();
    const next = {
      total: current.total + 1,
      todayDate: today,
      todayCount: current.todayDate === today ? current.todayCount + 1 : 1,
      lastVisitAt: Date.now()
    };
    try {
      window.localStorage.setItem(SITE_VISITS_KEY, JSON.stringify(next));
    } catch (err) {
      // ignore storage errors
    }
    setVisitInfo(next);
  }, []);

  const showToast = useCallback((message, kind = '') => {
    setToastState({ message, kind, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastState((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const persistProgress = useCallback((updater) => {
    setProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
      } catch (err) {
        if (!storageWarnedRef.current) {
          storageWarnedRef.current = true;
          showToast('浏览器禁止了本地存储，这次进度只能保留在页面中。', 'error');
        }
      }
      return next;
    });
  }, [showToast]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === AUTH_USERS_KEY) {
        setRegisteredCount(Object.keys(loadRegisteredUsers()).length);
      } else if (event.key === SITE_VISITS_KEY) {
        setVisitInfo(loadSiteVisits());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('nav-open', mobileNavOpen);
    document.body.classList.toggle('no-scroll', Boolean(mobileNavOpen || searchOpen || loginModalOpen));
  }, [mobileNavOpen, searchOpen, loginModalOpen]);

  const loginAccount = useCallback(({ account, method, password, code }) => {
    const check = validateAccount(account);
    if (!check.ok) return { ok: false, message: check.message };
    const users = loadRegisteredUsers();
    const record = users[check.value];

    if (method === 'password') {
      if (!password || String(password).length < 6) {
        return { ok: false, message: '请输入至少 6 位密码' };
      }
      if (record && record.password && record.password !== password) {
        return { ok: false, message: '密码不正确，请重试' };
      }
    } else {
      if (!/^\d{4,6}$/.test(String(code || '').trim())) {
        return { ok: false, message: '请输入 6 位数字验证码' };
      }
    }

    const userObj = {
      account: check.value,
      accountType: check.type,
      loginMethod: method,
      loginAt: Date.now()
    };
    setAuthUser(userObj);
    try { window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userObj)); } catch (err) { /* ignore */ }
    setLoginModalOpen(false);
    showToast(`欢迎回来，${check.value}`);
    return { ok: true, user: userObj };
  }, [showToast]);

  const registerAccount = useCallback(({ account, method, password, code }) => {
    const check = validateAccount(account);
    if (!check.ok) return { ok: false, message: check.message };
    if (method === 'code' && !/^\d{4,6}$/.test(String(code || '').trim())) {
      return { ok: false, message: '请输入 6 位数字验证码' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, message: '请设置至少 6 位登录密码' };
    }
    const users = loadRegisteredUsers();
    users[check.value] = {
      account: check.value,
      accountType: check.type,
      password,
      registerMethod: method,
      createdAt: Date.now()
    };
    const userObj = {
      account: check.value,
      accountType: check.type,
      loginMethod: method,
      loginAt: Date.now()
    };
    try {
      window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userObj));
    } catch (err) { /* ignore */ }
    setAuthUser(userObj);
    setRegisteredCount(Object.keys(users).length);
    showToast(`注册成功！已自动登录：${check.value}`);
    return { ok: true, user: userObj };
  }, [showToast]);

  const logoutAccount = useCallback(() => {
    setAuthUser(null);
    try { window.localStorage.removeItem(AUTH_USER_KEY); } catch (err) { /* ignore */ }
    showToast('已退出登录');
  }, [showToast]);

  const toggleTopic = useCallback((id) => {
    const topic = TOPIC_MAP[id];
    if (!topic) return;
    persistProgress((prev) => {
      const nextCompleted = { ...prev.completed };
      if (nextCompleted[id]) {
        delete nextCompleted[id];
        showToast('已取消本章的“学完”标记。');
        return { ...prev, completed: nextCompleted };
      }
      nextCompleted[id] = Date.now();
      showToast(`太棒了，第 ${topic.number} 章「${topic.shortTitle || topic.title}」已标记为学完。`);
      return { ...prev, completed: nextCompleted, lastTopic: id, lastAt: Date.now() };
    });
  }, [persistProgress, showToast]);

  const toggleLab = useCallback((id) => {
    const lab = LAB_MAP[id];
    if (!lab) return;
    persistProgress((prev) => {
      const nextLabs = { ...prev.labs };
      if (nextLabs[id]) {
        delete nextLabs[id];
        showToast('已取消该实验的完成标记。');
        return { ...prev, labs: nextLabs };
      }
      nextLabs[id] = Date.now();
      const t = lab._topic || TOPIC_MAP[lab.topicId];
      showToast('实验完成！记得尝试卡片里的进阶挑战。');
      return {
        ...prev,
        labs: nextLabs,
        lastTopic: t ? t.id : prev.lastTopic,
        lastAt: Date.now()
      };
    });
  }, [persistProgress, showToast]);

  const markCardKnown = useCallback((cardId, known) => {
    persistProgress((prev) => {
      const nextCards = { ...prev.cards };
      if (known) nextCards[cardId] = Date.now();
      else delete nextCards[cardId];
      return { ...prev, cards: nextCards, lastAt: Date.now() };
    });
  }, [persistProgress]);

  const recordQuizAnswer = useCallback((question, isCorrect) => {
    persistProgress((prev) => {
      const prevStat = prev.quizStats[question.topicId] || { correct: 0, total: 0 };
      const nextStat = {
        total: prevStat.total + 1,
        correct: prevStat.correct + (isCorrect ? 1 : 0)
      };
      const nextWrong = { ...prev.wrong };
      if (isCorrect) delete nextWrong[question.id];
      else nextWrong[question.id] = (nextWrong[question.id] || 0) + 1;
      return {
        ...prev,
        quizStats: { ...prev.quizStats, [question.topicId]: nextStat },
        wrong: nextWrong,
        lastAt: Date.now()
      };
    });
  }, [persistProgress]);

  const recordQuizAttempt = useCallback((attempt) => {
    persistProgress((prev) => ({
      ...prev,
      attempts: [attempt, ...(prev.attempts || [])].slice(0, 40),
      lastAt: Date.now()
    }));
  }, [persistProgress]);

  const exportProgress = useCallback(() => {
    try {
      const blob = new Blob(
        [JSON.stringify({ exportedAt: new Date().toISOString(), course: 'COE 4SL4', progress }, null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ml-study-notes-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('学习档案已导出为 JSON 文件。');
    } catch (err) {
      showToast('导出失败，请检查浏览器是否允许下载。', 'error');
    }
  }, [progress, showToast]);

  const resetProgress = useCallback(() => {
    const ok = window.confirm('确定要重置全部学习记录吗？章节完成、代码实验、概念卡片、练习统计与待巩固题目都会被清空，且不能撤销。');
    if (!ok) return;
    setProgress(defaultProgress());
    try { window.localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
    setResetVersion((v) => v + 1);
    showToast('学习档案已重置。');
  }, [showToast]);

  const copyToClipboard = useCallback(async (text) => {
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
      showToast('代码已复制到剪贴板，去编辑器里运行试试。');
    } catch (err) {
      showToast('复制失败，可以手动选中代码或下载 .py 文件。', 'error');
    }
  }, [showToast]);

  const topicProgress = useCallback((topic) => computeTopicProgress(progress, topic), [progress]);
  const stats = useMemo(() => computeOverallStats(progress), [progress]);
  const siteStats = useMemo(() => ({
    registeredCount,
    visitCount: visitInfo.total,
    todayVisits: visitInfo.todayDate === getTodayKey() ? visitInfo.todayCount : 0,
    lastVisitAt: visitInfo.lastVisitAt
  }), [registeredCount, visitInfo]);
  const searchIndex = useMemo(() => buildSearchIndex(), []);

  const value = useMemo(() => ({
    course: courseData,
    progress,
    stats,
    siteStats,
    recordHomeVisit,
    topicProgress,
    toastState,
    showToast,
    mobileNavOpen,
    setMobileNavOpen,
    searchOpen,
    setSearchOpen,
    loginModalOpen,
    setLoginModalOpen,
    authUser,
    loginAccount,
    registerAccount,
    logoutAccount,
    topicFilter,
    setTopicFilter,
    resetVersion,
    searchIndex,
    toggleTopic,
    toggleLab,
    markCardKnown,
    recordQuizAnswer,
    recordQuizAttempt,
    exportProgress,
    resetProgress,
    copyToClipboard
  }), [
    progress, stats, siteStats, recordHomeVisit, topicProgress, toastState, showToast,
    mobileNavOpen, searchOpen, loginModalOpen, authUser, loginAccount, registerAccount, logoutAccount, topicFilter, resetVersion, searchIndex,
    toggleTopic, toggleLab, markCardKnown, recordQuizAnswer,
    recordQuizAttempt, exportProgress, resetProgress, copyToClipboard
  ]);

  return h(AppContext.Provider, { value }, children);
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
}
