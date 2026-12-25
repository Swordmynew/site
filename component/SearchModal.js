/* =========================================================
   component/SearchModal.js — 全局全文搜索弹窗（Ctrl+K / 键盘导航）
   ========================================================= */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from '../Router/index.js';
import { useApp } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;
const SUGGESTIONS = ['NumPy', '梯度下降', 'PyTorch', 'Attention', '过拟合', '准确率'];

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

function HighlightedText({ text, terms }) {
  const raw = String(text || '');
  const validTerms = terms.filter(Boolean);
  if (!validTerms.length) return raw;
  try {
    const pattern = new RegExp(`(${validTerms.map(escapeRegExp).join('|')})`, 'gi');
    const parts = raw.split(pattern);
    return parts.map((part, i) => (i % 2 === 1 ? h('mark', { key: i }, part) : part));
  } catch (err) {
    return raw;
  }
}

export function SearchModal() {
  const { navigate } = useRouter();
  const { course, searchOpen, setSearchOpen, searchIndex } = useApp();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef(null);
  const resultRefs = useRef([]);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setActiveIdx(-1);
      requestAnimationFrame(() => {
        if (inputRef.current) inputRef.current.focus();
      });
    }
  }, [searchOpen]);

  useEffect(() => {
    if (activeIdx >= 0 && resultRefs.current[activeIdx]) {
      resultRefs.current[activeIdx].scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx]);

  const terms = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const matches = useMemo(() => {
    if (!terms.length) return [];
    const list = searchIndex.filter((item) => terms.every((term) => item.searchable.includes(term)));
    list.sort((a, b) => {
      const at = terms.some((t) => a.title.toLowerCase().includes(t)) ? 0 : 1;
      const bt = terms.some((t) => b.title.toLowerCase().includes(t)) ? 0 : 1;
      return at - bt || a.order - b.order;
    });
    return list.slice(0, 28);
  }, [searchIndex, terms]);

  function close(restoreFocus = true) {
    setSearchOpen(false);
    if (restoreFocus) {
      const trigger = document.getElementById('search-trigger');
      if (trigger) trigger.focus();
    }
  }

  function openResult(item) {
    close(false);
    navigate(item.to);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (matches.length) setActiveIdx((prev) => (prev + 1 + matches.length) % matches.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (matches.length) setActiveIdx((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (matches.length) {
        const item = matches[activeIdx >= 0 ? activeIdx : 0];
        if (item) openResult(item);
      }
    }
  }

  let resultsContent;
  if (!terms.length) {
    resultsContent = h(
      'div',
      { className: 'search-empty' },
      h(Icon, { name: 'search' }),
      h('strong', null, '想学什么，直接搜。'),
      h('span', null, `可搜索 ${course.TOPICS.length} 章教程、${course.LABS.length} 个代码实验、${course.PROJECTS.length} 个项目、公式、概念卡片与练习题。`),
      h(
        'div',
        { className: 'search-suggestions' },
        h('small', null, '试试这些'),
        SUGGESTIONS.map((s) =>
          h(
            'button',
            {
              key: s,
              type: 'button',
              onClick: () => {
                setQuery(s);
                setActiveIdx(-1);
                if (inputRef.current) inputRef.current.focus();
              }
            },
            s
          )
        )
      )
    );
  } else if (!matches.length) {
    resultsContent = h(
      'div',
      { className: 'search-empty' },
      h(Icon, { name: 'search' }),
      h('strong', null, `没有找到“${query.trim()}”`),
      h('span', null, '试试更短的关键词：NumPy、梯度下降、PyTorch、Attention、交叉熵、召回率。')
    );
  } else {
    resultRefs.current = [];
    resultsContent = [
      h('div', { className: 'search-count', key: 'count' }, `${matches.length >= 28 ? '显示前 28 条相关结果' : `找到 ${matches.length} 条相关结果`} · 按 Enter 打开第一条`),
      ...matches.map((m, i) =>
        h(
          'a',
          {
            key: `${m.type}-${m.title}-${i}`,
            ref: (el) => { resultRefs.current[i] = el; },
            className: `search-result${i === activeIdx ? ' active' : ''}`,
            style: i === activeIdx ? { background: 'var(--blue-soft)' } : undefined,
            href: `#${m.to}`,
            onClick: (e) => {
              e.preventDefault();
              openResult(m);
            }
          },
          h('span', { className: 'search-type' }, m.type),
          h(
            'span',
            { className: 'search-result-text' },
            h('strong', null, h(HighlightedText, { text: m.title, terms })),
            h('small', null, h(HighlightedText, { text: makeSnippet(m.subtitle, terms), terms }))
          )
        )
      )
    ];
  }

  return h(
    'div',
    {
      className: 'search-layer',
      id: 'search-layer',
      hidden: !searchOpen,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'search-title',
      onClick: (e) => {
        if (e.target === e.currentTarget) close(true);
      }
    },
    h(
      'div',
      { className: 'search-panel', role: 'document' },
      h(
        'div',
        { className: 'search-input-row' },
        h(Icon, { name: 'search', strokeWidth: 2 }),
        h('label', { className: 'sr-only', id: 'search-title', htmlFor: 'search-input' }, '搜索教程内容'),
        h('input', {
          ref: inputRef,
          id: 'search-input',
          type: 'search',
          autoComplete: 'off',
          spellCheck: false,
          placeholder: '试试：梯度下降、NumPy、PyTorch、Attention、精确率…',
          value: query,
          onChange: (e) => {
            setQuery(e.target.value);
            setActiveIdx(-1);
          },
          onKeyDown: handleKeyDown
        }),
        h('kbd', null, 'Esc')
      ),
      h('div', { className: 'search-results', id: 'search-results' }, resultsContent)
    )
  );
}
