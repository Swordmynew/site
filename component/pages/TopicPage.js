/* =========================================================
   component/pages/TopicPage.js — 章节详情视图 (#/topic/:id)
   ========================================================= */
import React, { Fragment, useState, useEffect, useRef } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, moduleOf, pad2 } from '../courseStore.js';
import { Icon, MathFormula, useHighlightCode } from '../Icon.js';
import { VisualLab } from '../VisualLab.js';
import { NotFoundPage } from './NotFoundPage.js';

const h = React.createElement;

function TextbookPoint({ text }) {
  const raw = String(text || '');
  const idx = raw.search(/[：:]/);
  if (idx > 0 && idx <= 22) {
    return h(Fragment, null, h('strong', null, raw.slice(0, idx + 1)), raw.slice(idx + 1));
  }
  return raw;
}

function NoteSection({ sec, index, topic }) {
  const tb = sec.textbook || {};
  const sectionNo = `${topic ? Number(topic.number) : ''}.${index + 1}`.replace(/^\./, '');
  const summary = tb.summary || [];
  const apps = tb.applications || [];
  const reminders = tb.reminders || [];

  return h(
    'section',
    { className: 'note-card textbook-section', id: `sec-${index}`, 'data-section': index },
    h('div', { className: 'note-head' }, h('span', { className: 'section-number' }, sectionNo), h('h2', null, sec.title)),
    sec.vivid && h('div', { className: 'tb-vivid' }, h('div', { className: 'tb-vivid-title' }, h(Icon, { name: 'bulb' }), h('span', null, '先打个比方')), h('p', null, sec.vivid)),
    h('p', { className: 'note-lead' }, h('span', { className: 'tb-label' }, '准确理解'), sec.lead || ''),
    h('div', { className: 'note-body tb-lesson' }, (sec.body || []).map((para, pi) => h('p', { key: pi }, para))),
    (sec.formulas || []).length > 0 && h(
      'div',
      { className: 'tb-formula-zone' },
      h('div', { className: 'tb-block-title' }, h(Icon, { name: 'sigma' }), h('span', null, '公式与推导')),
      (sec.formulas || []).map((f, fi) =>
        h('div', { className: 'formula-block', key: fi }, h(MathFormula, { latex: f.latex, display: true }), h('div', { className: 'formula-caption' }, h('b', null, '公式含义'), h('span', null, f.note || '')))
      )
    ),
    sec.example && h(
      'div',
      { className: 'tb-example' },
      h('div', { className: 'tb-example-head' }, h('span', { className: 'tb-label' }, '例题'), h('h3', null, '把知识用一遍')),
      h('div', { className: 'tb-example-question' }, sec.example.question),
      h('div', { className: 'tb-example-subtitle' }, '解题步骤'),
      h('ol', { className: 'tb-example-steps' }, (sec.example.steps || []).map((st, si) => h('li', { key: si }, st))),
      h('div', { className: 'tb-example-answer' }, h(Icon, { name: 'checkCircle' }), h('span', null, h('b', null, '答案：'), sec.example.answer || ''))
    ),
    summary.length > 0 && h(
      'div',
      { className: 'tb-recap' },
      h('div', { className: 'tb-block-title' }, h(Icon, { name: 'list' }), h('span', null, '简单总结一下就是')),
      h('ul', { className: 'tb-summary-list' }, summary.map((item, si) => h('li', { key: si }, h(TextbookPoint, { text: item }))))
    ),
    (apps.length > 0 || reminders.length > 0) && h(
      'div',
      { className: `tb-bottom-grid${apps.length && reminders.length ? '' : ' single'}` },
      apps.length > 0 && h('div', { className: 'tb-points tb-uses' }, h('div', { className: 'tb-block-title' }, h(Icon, { name: 'compass' }), h('span', null, '这个知识点能用来做什么')), h('ul', { className: 'tb-point-list' }, apps.map((item, ai) => h('li', { key: ai }, h(TextbookPoint, { text: item }))))),
      reminders.length > 0 && h('div', { className: 'tb-points tb-takeaways' }, h('div', { className: 'tb-block-title' }, h(Icon, { name: 'bulb' }), h('span', null, '初学提醒')), h('ul', { className: 'tb-point-list' }, reminders.map((item, ri) => h('li', { key: ri }, h(TextbookPoint, { text: item })))))
    )
  );
}

function LabBlock({ lab, topic }) {
  const { progress, toggleLab, copyToClipboard } = useApp();
  const done = Boolean(progress.labs[lab.id]);
  const t = lab._topic || topic || {};

  return h(
    'article',
    { className: 'lab-card', id: `lab-${lab.id}`, style: { '--c': t.accent || '#3158f5', '--soft': t.soft || '#edf1ff' } },
    h(
      'div',
      { className: 'lab-card-head' },
      h('div', null, h('div', { className: 'eyebrow' }, 'Hands-on · 动手实验'), h('h2', null, lab.title), h('p', null, lab.summary)),
      h('button', { type: 'button', className: `btn btn-sm ${done ? 'lab-done' : 'btn-dark'}`, onClick: () => toggleLab(lab.id) }, h(Icon, { name: done ? 'check' : 'checkCircle' }), done ? ' 实验已完成 · 点击取消' : ' 标记实验完成')
    ),
    h('div', { className: 'lab-meta' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'clock' }), ` ${lab.duration}`), h('span', { className: 'chip' }, lab.level), h('span', { className: 'chip' }, lab.filename), lab.verified && h('span', { className: 'lab-verified' }, h(Icon, { name: 'checkCircle' }), ' 本页输出已实测')),
    h('div', { className: 'lab-steps' }, h('h3', null, '先想再做：实验步骤'), h('ol', null, (lab.steps || []).map((s, si) => h('li', { key: si }, s)))),
    h(
      'div',
      { className: 'code-block-wrap' },
      h(
        'div',
        { className: 'code-block-head' },
        h('span', null, h(Icon, { name: 'code' }), ` ${lab.filename}`),
        h(
          'div',
          { className: 'code-tools' },
          h('button', { type: 'button', className: 'code-tool', onClick: () => copyToClipboard(lab.code || '') }, h(Icon, { name: 'copy' }), ' 复制代码'),
          h('a', { className: 'code-tool', href: `assets/labs/${lab.filename}`, download: lab.filename }, h(Icon, { name: 'download' }), ' 下载 .py')
        )
      ),
      h('pre', null, h('code', { className: 'language-python' }, lab.code))
    ),
    h('div', { className: 'lab-output' }, h('div', { className: 'lab-output-head' }, h(Icon, { name: 'terminal' }), ' 运行输出 ', h('span', null, lab.verified ? '以下为实际运行结果' : '运行后查看')), h('pre', null, lab.output || '请运行代码查看输出。')),
    h('div', { className: 'challenge-box' }, h(Icon, { name: 'rocket' }), h('div', null, h('b', null, '进阶挑战：'), lab.challenge || ''))
  );
}

function SourceGuide({ sg, index }) {
  const slug = sg.slug || `source-${index + 1}`;
  return h(
    'details',
    { className: 'source-guide', id: `src-${slug}`, open: index === 0 },
    h('summary', null, h('span', { className: 'pdf-badge' }, 'PDF'), h('span', { className: 'source-summary-text' }, h('strong', null, sg.title || '课件导览'), h('small', null, `${sg.displayName || slug} · ${(sg.outline || []).length} 段导览`)), h(Icon, { name: 'chevronDown', className: 'chev' })),
    h(
      'div',
      { className: 'source-body' },
      h('div', { className: 'source-body-top' }, h('span', { className: 'source-role' }, sg.role || ''), h('a', { className: 'pdf-link', href: `assets/slides/${encodeURIComponent(slug)}.pdf`, target: '_blank', rel: 'noopener' }, '查看原课件 PDF ', h(Icon, { name: 'external' }))),
      h('ul', { className: 'outline-list' }, (sg.outline || []).map((o, oi) => h('li', { key: oi }, h('span', { className: 'page-range' }, o.pages), h('div', { className: 'outline-copy' }, h('strong', null, o.title), h('p', null, o.text)))))
    )
  );
}

export function TopicPage({ route }) {
  const { course, topicProgress, toggleTopic } = useApp();
  const { TOPICS, TOPIC_MAP, LABS } = course;
  const topic = TOPIC_MAP[route.param];
  const [activeSec, setActiveSec] = useState(0);
  const containerRef = useRef(null);

  useHighlightCode(containerRef, [topic && topic.id]);

  useEffect(() => {
    if (!topic) return;
    const { s, src, lab } = route.query || {};
    if (s != null && /^\d+$/.test(String(s))) {
      const target = document.getElementById(`sec-${s}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    if (src) {
      const target = document.getElementById(`src-${src}`);
      if (target) {
        target.open = true;
        requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
      }
    }
    if (lab) {
      const target = document.getElementById(`lab-${lab}`);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          target.classList.add('lab-focus');
        });
      }
    }
  }, [topic, route.query]);

  useEffect(() => {
    setActiveSec(0);
    if (!topic || !('IntersectionObserver' in window)) return undefined;
    const root = containerRef.current;
    if (!root) return undefined;
    const sectionEls = Array.from(root.querySelectorAll('.note-card'));
    if (!sectionEls.length) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        const idx = Number(visible[0].target.dataset.section);
        if (!Number.isNaN(idx)) setActiveSec(idx);
      }
    }, { rootMargin: '-100px 0px -62% 0px', threshold: 0 });
    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [topic]);

  if (!topic) return h(NotFoundPage);

  const p = topicProgress(topic);
  const m = moduleOf(topic);
  const accent = topic.accent || '#3158f5';
  const soft = topic.soft || '#edf1ff';
  const sections = topic.sections || [];
  const topicLabs = LABS.filter((l) => l.topicId === topic.id);
  const prereq = (topic.prerequisites || []).map((id) => TOPIC_MAP[id]).filter(Boolean);
  const topicIdx = TOPICS.findIndex((t) => t.id === topic.id);
  const prevTopic = topicIdx > 0 ? TOPICS[topicIdx - 1] : null;
  const nextTopic = topicIdx < TOPICS.length - 1 ? TOPICS[topicIdx + 1] : null;

  const renderTocItems = () => [
    ...sections.map((sec, i) =>
      h(Link, { key: `sec-${i}`, className: `toc-link${activeSec === i ? ' active' : ''}`, 'data-toc-sec': i, to: `/topic/${topic.id}?s=${i}`, preserveScroll: true }, h('span', null, `${Number(topic.number)}.${i + 1}`), sec.title)
    ),
    ...topicLabs.map((lab) =>
      h(Link, { key: `lab-${lab.id}`, className: 'toc-link toc-lab', to: `/topic/${topic.id}?lab=${lab.id}`, preserveScroll: true }, h('span', null, 'LAB'), lab.title)
    )
  ];

  return h(
    'div',
    { ref: containerRef },
    h('nav', { className: 'breadcrumbs', 'aria-label': '面包屑' }, h(Link, { to: '/home' }, '学习首页'), h('span', null, '/'), h(Link, { to: '/learning-path' }, '学习路径'), h('span', null, '/'), h(Link, { to: '/learning-path/tutorials' }, '全部教程'), h('span', null, '/'), h('span', null, `第 ${topic.number} 章 ${topic.title}`)),
    h(
      'section',
      { className: 'topic-hero', style: { '--c': accent, '--soft': soft } },
      h('div', { className: 'ghost-number', 'aria-hidden': 'true' }, pad2(Number(topic.number))),
      h(
        'div',
        { className: 'topic-hero-inner' },
        h('div', { className: 'eyebrow' }, `${m.label} · 第 ${topic.number} 章 · ${topic.level || '入门'}`),
        h('h1', null, topic.title),
        h('div', { className: 'subtitle' }, topic.subtitle),
        h('p', { className: 'summary' }, topic.summary),
        h(
          'div',
          { className: 'topic-meta-row' },
          h('span', { className: 'meta-pill' }, h(Icon, { name: 'clock' }), `约 ${topic.minutes || 35} 分钟`),
          topic._pages > 0 ? h('span', { className: 'meta-pill' }, h(Icon, { name: 'files' }), `${topic._pages} 页参考课件`) : h('span', { className: 'meta-pill' }, h(Icon, { name: 'layers' }), '原创拓展章节'),
          topicLabs.length > 0 && h('span', { className: 'meta-pill' }, h(Icon, { name: 'code' }), `${topicLabs.length} 个代码实验`),
          h('span', { className: 'meta-pill' }, h(Icon, { name: 'cards' }), `${topic._cards.length} 张概念卡`),
          h('span', { className: 'meta-pill' }, h(Icon, { name: 'target' }), `${topic._quiz.length} 道练习`)
        ),
        h(
          'div',
          { className: 'topic-hero-actions' },
          topicLabs.length > 0
            ? h(Link, { className: 'btn btn-primary', to: `/topic/${topic.id}?lab=${topicLabs[0].id}`, preserveScroll: true }, h(Icon, { name: 'code' }), ' 做本章代码实验')
            : h(Link, { className: 'btn btn-primary', to: `/quiz?topic=${topic.id}&n=99` }, h(Icon, { name: 'play' }), ' 做本章练习'),
          h('button', { type: 'button', className: `btn ${p.done ? 'mastery-toggle done' : 'btn-dark mastery-toggle'}`, onClick: () => toggleTopic(topic.id) }, h(Icon, { name: p.done ? 'check' : 'checkCircle' }), p.done ? ' 本章已学完 · 点击取消' : ' 标记本章已学完'),
          h(Link, { className: 'btn btn-soft', to: `/quiz?topic=${topic.id}&n=99` }, h(Icon, { name: 'target' }), ' 做几道练习'),
          h(Link, { className: 'btn btn-outline', to: `/cards?topic=${topic.id}` }, h(Icon, { name: 'cards' }), ' 查概念卡片')
        ),
        h(
          'div',
          { className: 'topic-prereq' },
          h('span', { className: 'prereq-label' }, h(Icon, { name: 'compass' }), ' 先修'),
          prereq.length > 0
            ? prereq.map((t) => h(Link, { key: t.id, className: 'prereq-link', to: `/topic/${t.id}`, style: { '--c': t.accent } }, h('span', null, t.number), t.shortTitle || t.title))
            : h('span', { className: 'prereq-none' }, '零基础可学，不需要先修课程')
        )
      )
    ),
    h('div', { className: 'why-strip', style: { '--c': accent, '--soft': soft } }, h(Icon, { name: 'bulb' }), h('div', null, h('b', null, '为什么学这一章'), h('span', null, topic.why || ''))),
    h(
      'div',
      { className: 'topic-layout' },
      h(
        'div',
        { className: 'topic-main' },
        h('details', { className: 'mobile-toc' }, h('summary', null, h(Icon, { name: 'list' }), ' ', h('span', null, '本章目录'), h('small', null, `${sections.length} 节${topicLabs.length ? ` · ${topicLabs.length} 个实验` : ''}`), h(Icon, { name: 'chevronDown' })), h('div', { className: 'mobile-toc-list' }, renderTocItems())),
        sections.map((sec, i) => h(NoteSection, { key: i, sec, index: i, topic })),
        h(VisualLab, { topicId: topic.id }),
        topicLabs.length > 0 && h(
          'section',
          { className: 'chapter-labs', 'aria-labelledby': 'labs-title' },
          h('div', { className: 'section-head', style: { marginTop: 0 } }, h('div', null, h('div', { className: 'eyebrow' }, 'Hands-on · 现在动手'), h('h2', { id: 'labs-title', style: { fontSize: '31px' } }, '把刚才学的，写成代码'), h('p', null, '不要只复制粘贴：先读步骤并预测输出，再运行实验，最后完成挑战。'))),
          topicLabs.map((lab) => h(LabBlock, { key: lab.id, lab, topic }))
        ),
        h(
          'div',
          { className: 'wide-grid' },
          h('section', { className: 'list-card pitfalls' }, h('h3', null, h('span', { className: 'badge' }, h(Icon, { name: 'alert' })), '常见误区'), h('ul', { className: 'plain-list' }, (topic.pitfalls || []).map((x, i) => h('li', { key: i }, x)))),
          h('section', { className: 'list-card tips' }, h('h3', null, h('span', { className: 'badge' }, h(Icon, { name: 'bulb' })), '学习提示'), h('ul', { className: 'plain-list' }, (topic.studyTips || []).map((x, i) => h('li', { key: i }, x))))
        ),
        h(
          'div',
          { className: 'topic-cta' },
          h('div', null, h('h3', null, '学到这里，别停在“看懂了”。'), h('p', null, topicLabs.length ? '先在代码实验里从零实现一次，再做几道练习把概念连成网。' : `用 ${topic._cards.length} 张概念卡查漏补缺，再做 ${topic._quiz.length} 道练习检查是否真理解。`)),
          h('div', { className: 'topic-cta-actions' }, h(Link, { className: 'btn btn-lime', to: `/quiz?topic=${topic.id}&n=99` }, h(Icon, { name: 'target' }), ' 去做练习'), h(Link, { className: 'btn btn-ghost', to: `/cards?topic=${topic.id}` }, h(Icon, { name: 'cards' }), ' 回顾概念卡片'))
        ),
        (topic.sourceGuides && topic.sourceGuides.length > 0)
          ? h('section', { 'aria-labelledby': 'sources-title', style: { marginTop: '32px' } }, h('div', { className: 'section-head', style: { marginTop: 0 } }, h('div', null, h('div', { className: 'eyebrow' }, 'Original slides · 课件对照'), h('h2', { id: 'sources-title', style: { fontSize: '30px' } }, '回到原始课件'), h('p', null, '按页码范围整理的中文导览，覆盖每一页课件；可展开对照原图与推导，也可打开原 PDF。'))), topic.sourceGuides.map((sg, i) => h(SourceGuide, { key: sg.slug || i, sg, index: i })))
          : h('section', { className: 'extension-reading', style: { marginTop: '32px' } }, h(Icon, { name: 'compass' }), h('div', null, h('div', { className: 'eyebrow' }, 'Beyond the slides'), h('h3', null, '本章是原创拓展章节'), h('p', null, '它不属于原始 21 份课件，而是为了让你从零基础走到现代机器学习而补充。建议先完成本章代码实验，再继续下一章；遇到陌生符号时，可以回到第 01–02 章先修或“速查手册”查阅。'))),
        h(
          'nav',
          { className: 'chapter-pager', 'aria-label': '上一章与下一章' },
          prevTopic ? h(Link, { className: 'pager-link prev', to: `/topic/${prevTopic.id}` }, h('span', { className: 'pager-arrow' }, h(Icon, { name: 'arrowLeft' })), h('span', null, h('small', null, `上一章 · ${prevTopic.number}`), h('strong', null, prevTopic.title))) : h('span'),
          nextTopic && h(Link, { className: 'pager-link next', to: `/topic/${nextTopic.id}` }, h('span', null, h('small', null, `下一章 · ${nextTopic.number}`), h('strong', null, nextTopic.title)), h('span', { className: 'pager-arrow' }, h(Icon, { name: 'arrowRight' })))
        )
      ),
      h(
        'aside',
        { className: 'topic-aside', 'aria-label': '本章目录与快捷操作' },
        h('div', { className: 'toc-card' }, h('div', { className: 'aside-label' }, 'On this page · 本章目录'), h('div', { className: 'toc-list' }, renderTocItems())),
        h(
          'div',
          { className: 'aside-card' },
          h('div', { className: 'aside-label' }, 'Next actions'),
          h(
            'div',
            { className: 'aside-actions' },
            topicLabs.length > 0 && h(Link, { className: 'btn btn-primary btn-sm', to: `/topic/${topic.id}?lab=${topicLabs[0].id}`, preserveScroll: true }, h(Icon, { name: 'code' }), ' 动手实验'),
            h(Link, { className: `btn ${topicLabs.length ? 'btn-outline' : 'btn-primary'} btn-sm`, to: `/quiz?topic=${topic.id}&n=99` }, h(Icon, { name: 'target' }), ` 做 ${topic._quiz.length} 道练习`),
            h(Link, { className: 'btn btn-outline btn-sm', to: `/cards?topic=${topic.id}` }, h(Icon, { name: 'cards' }), ' 回顾概念卡片')
          ),
          h('div', { className: 'progress-track', style: { marginTop: '16px' } }, h('i', { style: { '--p': `${p.mastery}%`, background: accent } })),
          h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '7px', fontSize: '11px', color: 'var(--muted)' } }, h('span', null, '本章学习进度'), h('b', { style: { fontFamily: 'var(--mono)', color: 'var(--ink)' } }, `${p.mastery}%`))
        ),
        h('div', { className: 'aside-card aside-note' }, h(Icon, { name: 'info' }), ' ', h('span', null, '学习进度只保存在当前浏览器，不会上传到服务器。'))
      )
    )
  );
}
