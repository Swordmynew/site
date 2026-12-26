/* =========================================================
   component/pages/BlogPage.js — 个人博客与项目协作者卡片 (#/blog)
   ========================================================= */
import React, { Fragment } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, formatTime } from '../courseStore.js';
import { Icon, GitHubIcon } from '../Icon.js';

const h = React.createElement;

const COLLABORATORS = [
  {
    login: 'Swordmynew',
    nickname: 'cyclone',
    role: '项目发起人',
    branch: 'main',
    avatar: 'assets/avatars/swordmynew.png',
    avatarFallback: 'https://avatars.githubusercontent.com/u/113072627?v=4',
    profileUrl: 'https://github.com/Swordmynew',
    reposUrl: 'https://github.com/Swordmynew?tab=repositories',
    publicRepos: 11,
    accent: '#3158f5',
    soft: '#edf1ff',
    featuredRepos: [
      { name: 'Swordmynew/site', url: 'https://github.com/Swordmynew/site', lang: 'CSS' },
      { name: 'Swordmynew/naiwa-petdex', url: 'https://github.com/Swordmynew/naiwa-petdex', lang: 'Web' },
      { name: 'Swordmynew/5423-group-project', url: 'https://github.com/Swordmynew/5423-group-project', lang: 'Python' }
    ]
  },
  {
    login: 'BGSUYU',
    nickname: 'BG',
    role: '核心协作者',
    branch: 'version0.0.1',
    avatar: 'assets/avatars/bgsuyu.png',
    avatarFallback: 'https://avatars.githubusercontent.com/u/134065322?v=4',
    profileUrl: 'https://github.com/BGSUYU',
    reposUrl: 'https://github.com/BGSUYU?tab=repositories',
    publicRepos: 7,
    accent: '#16856a',
    soft: '#e8f7f1',
    featuredRepos: [
      { name: 'BGSUYU/2D_practice_unity', url: 'https://github.com/BGSUYU/2D_practice_unity', lang: 'C#' },
      { name: 'BGSUYU/arc-ccb-AI', url: 'https://github.com/BGSUYU/arc-ccb-AI', lang: 'TypeScript' },
      { name: 'BGSUYU/Message-board', url: 'https://github.com/BGSUYU/Message-board', lang: 'Vue' }
    ]
  },
  {
    login: '030naruto',
    nickname: '030naruto',
    role: '协作者',
    branch: 'feature/particle-study-pages',
    avatar: 'assets/avatars/030naruto.png',
    avatarFallback: 'https://avatars.githubusercontent.com/u/121244347?v=4',
    profileUrl: 'https://github.com/030naruto',
    reposUrl: 'https://github.com/030naruto?tab=repositories',
    publicRepos: 3,
    accent: '#ff7a59',
    soft: '#fff1eb',
    featuredRepos: [
      { name: '030naruto/IELTS-learning-assistant', url: 'https://github.com/030naruto/IELTS-learning-assistant', lang: 'AI' },
      { name: '030naruto/5434Bigdata_Computing_Project', url: 'https://github.com/030naruto/5434Bigdata_Computing_Project', lang: 'ML' },
      { name: '030naruto/-', url: 'https://github.com/030naruto/-', lang: 'Notes' }
    ]
  }
];

function CollaboratorCard({ person }) {
  return h(
    'article',
    {
      className: 'collab-card',
      style: { '--c': person.accent, '--soft': person.soft }
    },
    h(
      'div',
      { className: 'collab-card-head' },
      h(
        'a',
        {
          className: 'collab-avatar-wrap',
          href: person.reposUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': `访问 ${person.nickname} 的 GitHub 仓库`
        },
        h('img', {
          className: 'collab-avatar',
          src: person.avatar,
          alt: `${person.nickname} 头像`,
          loading: 'lazy',
          onError: (e) => {
            if (e.currentTarget.src !== person.avatarFallback) {
              e.currentTarget.src = person.avatarFallback;
            }
          }
        })
      ),
      h(
        'div',
        { className: 'collab-identity' },
        h(
          'div',
          { className: 'collab-name-row' },
          h('h2', null, person.nickname),
          h('span', { className: 'collab-role-pill' }, person.role)
        ),
        h('div', { className: 'collab-handle' }, `@${person.login}`),
        h('div', { className: 'collab-meta' }, `${person.publicRepos} 个公开仓库 · 分支 ${person.branch}`)
      )
    ),
    h(
      'div',
      { className: 'collab-repo-list' },
      h('div', { className: 'collab-repo-label' }, 'GitHub 仓库'),
      person.featuredRepos.map((repo) =>
        h(
          'a',
          {
            key: repo.url,
            className: 'collab-repo-item',
            href: repo.url,
            target: '_blank',
            rel: 'noopener noreferrer'
          },
          h(GitHubIcon, { className: 'collab-repo-gh' }),
          h('span', { className: 'collab-repo-name' }, repo.name),
          h('span', { className: 'collab-repo-lang' }, repo.lang),
          h(Icon, { name: 'external', className: 'collab-repo-ext' })
        )
      )
    ),
    h(
      'a',
      {
        className: 'collab-gh-btn',
        href: person.reposUrl,
        target: '_blank',
        rel: 'noopener noreferrer'
      },
      h(GitHubIcon, { className: 'collab-gh-icon' }),
      h('span', null, `进入 ${person.login} 的 GitHub 仓库`),
      h(Icon, { name: 'external', className: 'collab-gh-ext' })
    )
  );
}

export function BlogPage() {
  const { siteStats } = useApp();

  return h(
    Fragment,
    null,
    h(
      'div',
      { className: 'mode-head' },
      h(
        'div',
        null,
        h('div', { className: 'eyebrow' }, 'Personal Blog · Contributors'),
        h('h1', null, '个人博客'),
        h('p', null, '这里汇总了本站实时统计数据、项目协作者名片与 GitHub 仓库入口；博客文章模块仍在筹备中，后续将持续补充。')
      ),
      h(
        'div',
        { className: 'mode-head-side' },
        h(
          'a',
          {
            className: 'btn btn-outline btn-sm',
            href: 'https://github.com/Swordmynew/site',
            target: '_blank',
            rel: 'noopener noreferrer'
          },
          h(GitHubIcon),
          ' 访问本项目仓库'
        )
      )
    ),
    /* 站点统计栏（位于项目协作者上方）：记录注册人数与网站访问次数 */
    h(
      'section',
      { className: 'blog-metrics-section', 'aria-label': '站点访问与注册统计' },
      h(
        'div',
        { className: 'blog-metrics-grid' },
        h(
          'article',
          { className: 'blog-metric-card metric-users' },
          h(
            'div',
            { className: 'blog-metric-top' },
            h('span', { className: 'blog-metric-icon' }, h(Icon, { name: 'user' })),
            h('span', { className: 'blog-metric-tag' }, '注册统计')
          ),
          h(
            'div',
            { className: 'blog-metric-value' },
            h('strong', { id: 'metric-registered-count' }, siteStats.registeredCount),
            h('span', null, '位已注册用户')
          ),
          h(
            'div',
            { className: 'blog-metric-foot' },
            h('span', null, '通过本站注册表单创建的账号总数'),
            h(Link, { className: 'blog-metric-link', to: '/register' }, '去注册 ', h(Icon, { name: 'arrowRight' }))
          )
        ),
        h(
          'article',
          { className: 'blog-metric-card metric-visits' },
          h(
            'div',
            { className: 'blog-metric-top' },
            h('span', { className: 'blog-metric-icon lime' }, h(Icon, { name: 'zap' })),
            h('span', { className: 'blog-metric-tag' }, `今日 +${siteStats.todayVisits}`)
          ),
          h(
            'div',
            { className: 'blog-metric-value' },
            h('strong', { id: 'metric-visit-count' }, siteStats.visitCount),
            h('span', null, '次网站访问')
          ),
          h(
            'div',
            { className: 'blog-metric-foot' },
            h('span', null, siteStats.lastVisitAt ? `最近访问首页：${formatTime(siteStats.lastVisitAt)}` : '访问「学习首页」后自动开始计数'),
            h('span', { className: 'blog-metric-live' }, h('i'), '实时累计')
          )
        )
      )
    ),
    h(
      'section',
      { 'aria-labelledby': 'collab-section-title' },
      h(
        'div',
        { className: 'section-head', style: { marginTop: 0 } },
        h('div', null, h('div', { className: 'eyebrow' }, 'Repository Collaborators'), h('h2', { id: 'collab-section-title' }, '项目协作者'), h('p', null, '点击卡片中的 GitHub 图标或仓库链接，即可直接跳转至对应协作者的 GitHub 仓库页面。'))
      ),
      h(
        'div',
        { className: 'collab-grid' },
        COLLABORATORS.map((person) => h(CollaboratorCard, { key: person.login, person }))
      )
    )
  );
}
