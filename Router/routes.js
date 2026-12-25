/* =========================================================
   Router/routes.js — 路由表、侧边栏菜单配置与路由信息解析
   ========================================================= */

export const SIDEBAR_GROUPS = [
  {
    id: 'learning-path',
    label: '学习路径',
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
        name: 'roadmap',
        path: '/roadmap',
        label: '学习路线',
        icon: 'navRoadmap',
        crumbParent: '学习路径',
        title: '学习路线 · ML 研习手册'
      },
      {
        name: 'tutorials',
        path: '/tutorials',
        label: '全部教程',
        icon: 'navTutorials',
        crumbParent: '学习路径',
        title: '全部教程 · ML 研习手册'
      },
      {
        name: 'labs',
        path: '/labs',
        label: '代码实验',
        icon: 'navLabs',
        crumbParent: '动手实践',
        title: '代码实验 · ML 研习手册'
      },
      {
        name: 'projects',
        path: '/projects',
        label: '项目实战',
        icon: 'navProjects',
        crumbParent: '动手实践',
        title: '项目实战 · ML 研习手册'
      }
    ]
  },
  {
    id: 'practice-tools',
    label: '练习与工具',
    items: [
      {
        name: 'quiz',
        path: '/quiz',
        label: '练习场',
        icon: 'navQuiz',
        crumbParent: '练习与工具',
        title: '练习场 · ML 研习手册'
      },
      {
        name: 'cheatsheet',
        path: '/cheatsheet',
        label: '速查手册',
        icon: 'navCheatsheet',
        crumbParent: '练习与工具',
        title: '速查手册 · ML 研习手册'
      },
      {
        name: 'cards',
        path: '/cards',
        label: '概念卡片',
        icon: 'navCards',
        crumbParent: '学习工具',
        title: '概念卡片 · ML 研习手册'
      },
      {
        name: 'progress',
        path: '/progress',
        label: '学习档案',
        icon: 'navProgress',
        crumbParent: '练习与工具',
        title: '学习档案 · ML 研习手册'
      }
    ]
  }
];

export const ROUTE_LIST = [
  ...SIDEBAR_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      activeNav: item.name,
      groupId: group.id
    }))
  ),
  {
    name: 'topic',
    path: '/topic/:id',
    label: '章节详情',
    activeNav: 'tutorials',
    crumbParent: '全部教程',
    crumbParentPath: '/tutorials',
    title: '章节教程 · ML 研习手册'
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
 * 将 react-router-dom 的 location 对象解析为统一路由结构
 */
export function parseLocation(location) {
  const pathname = (location && location.pathname) || DEFAULT_PATH;
  const search = (location && location.search) || '';
  const query = Object.fromEntries(new URLSearchParams(search));
  const parts = pathname.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p); } catch (err) { return p; }
  });
  const name = parts[0] || 'home';
  const param = parts[1] || null;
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
