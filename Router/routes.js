/* =========================================================
   Router/routes.js — 路由表、侧边栏菜单配置与嵌套子路由解析
   ========================================================= */

export const SIDEBAR_GROUPS = [
  {
    id: 'main-learning',
    label: '核心学习',
    items: [
      {
        name: 'home',
        path: '/home',
        label: '学习首页',
        icon: 'navHome',
        crumbParent: 'ML 研习手册',
        title: 'ML 研习手册 · 从零学习机器学习与深度学习'
      },
      {
        name: 'learning-path',
        path: '/learning-path',
        label: '学习路径',
        icon: 'navRoadmap',
        crumbParent: 'ML 研习手册',
        title: '学习路径 · ML 研习手册',
        children: [
          {
            name: 'roadmap',
            path: '/learning-path/roadmap',
            label: '学习路线',
            icon: 'navRoadmap',
            crumbParent: '学习路径',
            crumbParentPath: '/learning-path',
            title: '学习路线 · 学习路径 · ML 研习手册'
          },
          {
            name: 'tutorials',
            path: '/learning-path/tutorials',
            label: '全部教程',
            icon: 'navTutorials',
            crumbParent: '学习路径',
            crumbParentPath: '/learning-path',
            title: '全部教程 · 学习路径 · ML 研习手册'
          }
        ]
      },
      {
        name: 'practice',
        path: '/practice',
        label: '动手实践',
        icon: 'navLabs',
        crumbParent: 'ML 研习手册',
        title: '动手实践 · ML 研习手册',
        children: [
          {
            name: 'labs',
            path: '/practice/labs',
            label: '代码实验',
            icon: 'navLabs',
            crumbParent: '动手实践',
            crumbParentPath: '/practice',
            title: '代码实验 · 动手实践 · ML 研习手册'
          },
          {
            name: 'projects',
            path: '/practice/projects',
            label: '项目实战',
            icon: 'navProjects',
            crumbParent: '动手实践',
            crumbParentPath: '/practice',
            title: '项目实战 · 动手实践 · ML 研习手册'
          }
        ]
      }
    ]
  },
  {
    id: 'quick-practice',
    label: '快速练习',
    items: [
      {
        name: 'quiz',
        path: '/quiz',
        label: '练习场',
        icon: 'navQuiz',
        crumbParent: '快速练习',
        title: '练习场 · ML 研习手册'
      },
      {
        name: 'cards',
        path: '/cards',
        label: '概念卡片',
        icon: 'navCards',
        crumbParent: '快速练习',
        title: '概念卡片 · ML 研习手册'
      }
    ]
  },
  {
    id: 'practical-tools',
    label: '实用工具',
    items: [
      {
        name: 'progress',
        path: '/progress',
        label: '学习档案',
        icon: 'navProgress',
        crumbParent: '实用工具',
        title: '学习档案 · ML 研习手册'
      },
      {
        name: 'cheatsheet',
        path: '/cheatsheet',
        label: '速查手册',
        icon: 'navCheatsheet',
        crumbParent: '实用工具',
        title: '速查手册 · ML 研习手册'
      }
    ]
  }
];

export const ROUTE_LIST = [
  ...SIDEBAR_GROUPS.flatMap((group) =>
    group.items.flatMap((item) => {
      const parentEntry = {
        ...item,
        activeNav: item.name,
        groupId: group.id
      };
      const childEntries = (item.children || []).map((child) => ({
        ...child,
        parentName: item.name,
        activeNav: item.name,
        groupId: group.id
      }));
      return [parentEntry, ...childEntries];
    })
  ),
  {
    name: 'topic',
    path: '/topic/:id',
    label: '章节详情',
    activeNav: 'learning-path',
    crumbParent: '全部教程',
    crumbParentPath: '/learning-path/tutorials',
    title: '章节教程 · ML 研习手册'
  },
  {
    name: 'blog',
    path: '/blog',
    label: '个人博客',
    activeNav: 'blog',
    crumbParent: 'ML 研习手册',
    crumbParentPath: '/home',
    title: '个人博客 · ML 研习手册'
  },
  {
    name: 'register',
    path: '/register',
    label: '账号注册',
    activeNav: null,
    crumbParent: 'ML 研习手册',
    crumbParentPath: '/home',
    title: '账号注册 · ML 研习手册'
  }
];

export const ROUTE_MAP = Object.fromEntries(ROUTE_LIST.map((r) => [r.name, r]));
export const VALID_ROUTES = ROUTE_LIST.map((r) => r.name);
export const DEFAULT_PATH = '/home';

/**
 * 规范化目标路径（去掉可选的前导 #，保证以 / 开头）
 */
export function normalizePath(to) {
  if (!to) return DEFAULT_PATH;
  const raw = String(to).trim().replace(/^#/, '');
  return raw.startsWith('/') ? raw : `/${raw}`;
}

/**
 * 将 react-router-dom 的 location 对象解析为统一路由结构（支持嵌套子路由）
 */
export function parseLocation(location) {
  const pathname = (location && location.pathname) || '/';
  const search = (location && location.search) || '';
  const query = Object.fromEntries(new URLSearchParams(search));
  const parts = pathname.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p); } catch (err) { return p; }
  });

  let name = 'home';
  let param = null;

  if (parts.length === 0) {
    name = 'home';
  } else if (parts[0] === 'learning-path') {
    if (parts.length === 1) {
      name = 'learning-path';
    } else if (parts[1] === 'roadmap' && parts.length === 2) {
      name = 'roadmap';
    } else if (parts[1] === 'tutorials' && parts.length === 2) {
      name = 'tutorials';
    } else {
      name = '__unknown__';
    }
  } else if (parts[0] === 'practice') {
    if (parts.length === 1) {
      name = 'practice';
    } else if (parts[1] === 'labs' && parts.length === 2) {
      name = 'labs';
    } else if (parts[1] === 'projects' && parts.length === 2) {
      name = 'projects';
    } else {
      name = '__unknown__';
    }
  } else if (parts[0] === 'topic') {
    name = 'topic';
    param = parts[1] || null;
  } else if (parts.length === 1) {
    name = parts[0];
  } else {
    name = '__unknown__';
  }

  const isValid = VALID_ROUTES.includes(name);
  const meta = ROUTE_MAP[name] || null;

  return {
    name,
    param,
    query,
    pathname,
    search,
    isValid,
    meta,
    activeNav: meta ? meta.activeNav : null
  };
}
