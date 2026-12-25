/* =========================================================
   component/pages/CheatsheetPage.js — 速查手册视图 (#/cheatsheet)
   ========================================================= */
import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from '../../Router/index.js';
import { useApp, pad2 } from '../courseStore.js';
import { Icon, MathFormula, useHighlightCode } from '../Icon.js';

const h = React.createElement;

export function CheatsheetPage({ route }) {
  const { course, copyToClipboard } = useApp();
  const { TOPICS, QUICK_REFS, SYMBOLS } = course;
  const containerRef = useRef(null);

  useHighlightCode(containerRef, []);

  useEffect(() => {
    const { topic, ref } = route.query || {};
    if (topic) {
      const target = document.getElementById(`cheat-${topic}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    if (ref) {
      const target = document.getElementById(`quickref-${ref}`);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
  }, [route.query]);

  const { formulaTopics, totalFormulas } = useMemo(() => {
    const list = TOPICS.map((t) => {
      const formulas = [];
      (t.sections || []).forEach((sec, si) => (sec.formulas || []).forEach((f) => formulas.push({ ...f, section: sec.title, sIndex: si })));
      return { topic: t, formulas };
    });
    return { formulaTopics: list, totalFormulas: list.reduce((sum, x) => sum + x.formulas.length, 0) };
  }, [TOPICS]);

  return h(
    'div',
    { ref: containerRef },
    h('section', { className: 'cheat-hero' }, h('div', { className: 'cheat-hero-copy' }, h('div', { className: 'eyebrow' }, 'Quick reference · 随时查阅'), h('h1', null, '速查手册'), h('p', null, '公式、NumPy 与 PyTorch 代码片段、评估清单，放在手边随用随查。先理解每个符号在说什么，再把它用到代码与项目里。')), h('div', { className: 'cheat-count' }, h('strong', null, totalFormulas), h('span', null, '条公式与速查'))),
    h(
      'section',
      { className: 'quickref-section', 'aria-labelledby': 'quickref-title' },
      h('div', { className: 'section-head', style: { marginTop: '32px' } }, h('div', null, h('div', { className: 'eyebrow' }, 'Code snippets'), h('h2', { id: 'quickref-title' }, '写代码时，翻这里'), h('p', null, '可直接复制的 NumPy / PyTorch 常用写法，以及训练前后的检查清单。'))),
      h(
        'div',
        { className: 'quickref-grid' },
        QUICK_REFS.map((ref) =>
          h(
            'section',
            { className: 'quickref-card', id: `quickref-${ref.id}`, key: ref.id },
            h('div', { className: 'quickref-head' }, h('span', { className: 'quickref-icon' }, h(Icon, { name: 'code' })), h('h2', null, ref.title), h('span', { className: 'chip' }, `${ref.items.length} 个常用片段`)),
            ref.items.map((it, idx) =>
              h('div', { className: 'quickref-item', key: idx }, h('h3', null, it.name), h('p', null, it.desc), h('div', { className: 'code-block-wrap compact' }, h('div', { className: 'code-block-head' }, h('span', null, it.name), h('button', { type: 'button', className: 'code-tool', onClick: () => copyToClipboard(it.code || '') }, h(Icon, { name: 'copy' }), ' 复制')), h('pre', null, h('code', { className: 'language-python' }, it.code))))
            )
          )
        )
      )
    ),
    h(
      'section',
      { className: 'compare-block' },
      h('div', { className: 'compare-block-head' }, 'Three comparisons worth remembering'),
      h(
        'div',
        { className: 'compare-grid' },
        h('article', { className: 'compare-card' }, h('h3', null, '损失函数 → 最优预测'), h('div', { className: 'compare-sub' }, '给定 x，最小化条件期望损失'), h('ul', null, h('li', null, h('b', null, '平方损失'), '：条件均值 E[t | x]'), h('li', null, h('b', null, '绝对损失'), '：条件中位数 median(t | x)'), h('li', null, h('b', null, '0 / 1 损失'), '：后验概率最大的类（Bayes 分类器）'))),
        h('article', { className: 'compare-card' }, h('h3', null, 'Bagging vs Boosting'), h('div', { className: 'compare-sub' }, '都组合多个模型，但工作方式不同'), h('ul', null, h('li', null, h('b', null, 'Bagging'), '：并行、bootstrap 重采样，主要降低方差'), h('li', null, h('b', null, 'Boosting'), '：序贯、重加权错例，主要降低偏差'), h('li', null, h('b', null, '随机森林'), '：在 Bagging 上再随机选特征，降低树之间的相关性'))),
        h('article', { className: 'compare-card' }, h('h3', null, 'On-policy vs Off-policy'), h('div', { className: 'compare-sub' }, '看“更新用的策略”和“行动的策略”是否相同'), h('ul', null, h('li', null, h('b', null, 'Sarsa'), '：on-policy，目标含实际下一动作 a′'), h('li', null, h('b', null, 'Q-learning'), '：off-policy，目标是下一状态的最优 max Q'), h('li', null, h('b', null, 'Expected Sarsa'), '：对下一动作按策略求期望；可 on 也可 off')))
      )
    ),
    h(
      'section',
      { className: 'symbol-section', 'aria-labelledby': 'symbol-title' },
      h('div', { className: 'section-head', style: { marginTop: '32px' } }, h('div', null, h('div', { className: 'eyebrow' }, 'Symbol dictionary'), h('h2', { id: 'symbol-title' }, '符号小词典：看到公式不再发懵'), h('p', null, '数学和代码里反复出现的符号，用一句话说明它是什么、在哪里用。遇到陌生符号随时回来查。'))),
      h('div', { className: 'symbol-grid' }, SYMBOLS.map((s, i) => h('div', { className: 'symbol-item', key: i }, h('code', null, s.symbol), h('div', null, h('p', null, s.meaning), h('span', null, s.where)))))
    ),
    h('div', { className: 'section-head', style: { marginTop: '34px' } }, h('div', null, h('div', { className: 'eyebrow' }, 'Formula index'), h('h2', { style: { fontSize: '30px' } }, '按章节查公式'), h('p', null, '点击章名可跳到对应教程；公式旁的说明写清了符号与使用场景。'))),
    h('div', { className: 'cheat-nav', 'aria-label': '章节公式跳转' }, formulaTopics.filter((x) => x.formulas.length).map(({ topic }) => h(Link, { key: topic.id, to: `/cheatsheet?topic=${topic.id}`, preserveScroll: true }, `${topic.number} ${topic.shortTitle || topic.title}`))),
    h(
      'div',
      { className: 'cheat-grid' },
      formulaTopics.map(({ topic, formulas }) =>
        h(
          'section',
          { className: 'cheat-topic', id: `cheat-${topic.id}`, key: topic.id, style: { '--c': topic.accent, '--soft': topic.soft } },
          h('div', { className: 'cheat-topic-head' }, h('span', { className: 'cheat-topic-no' }, pad2(Number(topic.number))), h('h2', null, topic.title), h(Link, { to: `/topic/${topic.id}` }, '看教程 ', h(Icon, { name: 'arrowRight' }))),
          h(
            'div',
            { className: 'cheat-formulas' },
            formulas.length > 0
              ? formulas.map((f, fi) => h('div', { className: 'cheat-formula', key: fi }, h('div', { className: 'cheat-formula-label' }, f.note || f.section), h('div', { className: 'cheat-formula-math' }, h(MathFormula, { latex: f.latex, display: true })), f.note && f.note !== f.section && h('div', { className: 'cheat-formula-case' }, f.section)))
              : h('div', { className: 'cheat-empty' }, '本章以概念、案例与代码为主，没有额外公式。可以到对应教程里看讲解与实验。')
          )
        )
      )
    )
  );
}
