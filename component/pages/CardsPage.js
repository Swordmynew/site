/* =========================================================
   component/pages/CardsPage.js — 概念卡片视图 (#/cards)
   ========================================================= */
import React, { Fragment, useState, useEffect, useCallback } from 'react';
import { useRouter, Link } from '../../Router/index.js';
import { useApp, pad2, shuffleArray } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function CardsPage({ route }) {
  const { navigate } = useRouter();
  const { course, progress, markCardKnown, searchOpen, resetVersion } = useApp();
  const { TOPICS, TOPIC_MAP, ALL_CARDS } = course;

  const requestedTopic = route.query && route.query.topic && TOPIC_MAP[route.query.topic]
    ? route.query.topic
    : 'all';

  const buildDeck = useCallback((topicId, onlyUnknown, prog) => {
    const available = ALL_CARDS.filter((c) => topicId === 'all' || c.topicId === topicId);
    const filtered = available.filter((c) => !onlyUnknown || !prog.cards[c.id]);
    const deck = shuffleArray(filtered);
    return { topicId, onlyUnknown, deck, idx: 0, flipped: false, reviewed: 0, knownThis: 0, finished: deck.length === 0 };
  }, [ALL_CARDS]);

  const [state, setState] = useState(() => buildDeck(requestedTopic, false, progress));

  useEffect(() => {
    setState(buildDeck(requestedTopic, false, progress));
  }, [requestedTopic, resetVersion]);

  const flipCard = useCallback(() => {
    setState((prev) => (prev.finished ? prev : { ...prev, flipped: !prev.flipped }));
  }, []);

  const rateCard = useCallback((known) => {
    setState((prev) => {
      if (prev.finished || !prev.flipped) return prev;
      const card = prev.deck[prev.idx];
      if (!card) return prev;
      markCardKnown(card.id, known);
      const nextIdx = prev.idx + 1;
      return {
        ...prev,
        knownThis: prev.knownThis + (known ? 1 : 0),
        reviewed: prev.reviewed + 1,
        idx: nextIdx,
        flipped: false,
        finished: nextIdx >= prev.deck.length
      };
    });
  }, [markCardKnown]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (searchOpen) return;
      const editable = Boolean(event.target && (event.target.matches('input, textarea, select') || event.target.isContentEditable));
      if (editable || state.finished) return;
      if (event.code === 'Space' || (event.key === 'Enter' && event.target && event.target.id === 'flashcard')) {
        event.preventDefault();
        flipCard();
      } else if (state.flipped && event.key === 'ArrowRight') {
        event.preventDefault();
        rateCard(true);
      } else if (state.flipped && event.key === 'ArrowLeft') {
        event.preventDefault();
        rateCard(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, state.finished, state.flipped, flipCard, rateCard]);

  const available = ALL_CARDS.filter((c) => state.topicId === 'all' || c.topicId === state.topicId);
  const knownAvailable = available.filter((c) => progress.cards[c.id]).length;

  const head = h(
    'div',
    { className: 'mode-head' },
    h('div', null, h('div', { className: 'eyebrow' }, 'Concept cards · Active recall'), h('h1', null, '概念卡片'), h('p', null, '把它们当作随身抽认卡：先在心里说出答案，再翻面核对。没记住没关系，过一会儿再来一次——间隔回忆会帮助长期记忆。')),
    h('div', { className: 'mode-head-side' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'cards' }), ` 已记住 ${knownAvailable} / ${available.length}`))
  );

  const toolbar = h(
    'div',
    { className: 'deck-toolbar' },
    h(
      'div',
      { className: 'toolbar-group' },
      h('label', { className: 'sr-only', htmlFor: 'card-topic' }, '选择章节'),
      h(
        'select',
        {
          className: 'select-control',
          id: 'card-topic',
          value: state.topicId,
          onChange: (e) => {
            const val = e.target.value;
            navigate(val === 'all' ? '/cards' : `/cards?topic=${encodeURIComponent(val)}`);
          }
        },
        h('option', { value: 'all' }, `全部章节 · ${ALL_CARDS.length} 张`),
        TOPICS.map((t) => h('option', { key: t.id, value: t.id }, `${pad2(Number(t.number))} · ${t.shortTitle || t.title} · ${t._cards.length} 张`))
      ),
      h('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: () => setState(buildDeck(state.topicId, state.onlyUnknown, progress)) }, h(Icon, { name: 'shuffle' }), ' 洗牌'),
      h('button', { type: 'button', className: `btn ${state.onlyUnknown ? 'btn-primary' : 'btn-outline'} btn-sm`, onClick: () => { setState(buildDeck(state.topicId, !state.onlyUnknown, progress)); window.scrollTo({ top: 0, behavior: 'auto' }); } }, state.onlyUnknown ? '正在看：待巩固' : '只看没记住')
    ),
    h('span', { className: 'deck-progress-label' }, state.finished ? '本次完成' : `第 ${state.idx + 1} / ${state.deck.length} 张`)
  );

  if (state.finished) {
    const noneInFilter = state.deck.length === 0;
    const allKnownInFilter = available.length > 0 && knownAvailable === available.length;
    let title = '这一组卡片，过关！';
    let desc = `你回顾了 ${state.reviewed} 张卡片，其中 ${state.knownThis} 张一次就记住了。`;
    if (noneInFilter && allKnownInFilter) { title = '这一章的概念卡都记住了'; desc = '可以切换到其他章节，或者去练习场检验一下是否真的会用。'; }
    else if (noneInFilter) { title = '这个筛选下暂时没有卡片'; desc = '换个章节，或者关闭“只看没记住”再来一组。'; }

    return h(
      Fragment,
      null,
      head,
      toolbar,
      h(
        'div',
        { className: 'card-workspace' },
        h(
          'div',
          { className: 'deck-finished' },
          h('div', { className: 'finish-icon' }, h(Icon, { name: allKnownInFilter ? 'trophy' : 'check' })),
          h('h2', null, title),
          h('p', null, desc),
          h(
            'div',
            { className: 'finish-actions' },
            h('button', { type: 'button', className: 'btn btn-primary', onClick: () => setState(buildDeck(state.topicId, state.onlyUnknown, progress)) }, h(Icon, { name: 'rotate' }), ' 再来一组'),
            h('button', { type: 'button', className: 'btn btn-outline', onClick: () => setState(buildDeck(state.topicId, !state.onlyUnknown, progress)) }, h(Icon, { name: 'sparkles' }), ' 只看没记住'),
            h(Link, { className: 'btn btn-outline', to: '/quiz' }, h(Icon, { name: 'target' }), ' 去练习场')
          )
        )
      )
    );
  }

  const card = state.deck[state.idx];
  const topic = TOPIC_MAP[card.topicId];
  const percent = state.deck.length ? (state.idx / state.deck.length) * 100 : 0;

  return h(
    Fragment,
    null,
    head,
    toolbar,
    h(
      'div',
      { className: 'card-workspace' },
      h('div', { className: 'deck-meter', 'aria-hidden': 'true' }, h('i', { style: { '--p': `${percent}%` } })),
      h(
        'div',
        { key: card.id, className: `flashcard${state.flipped ? ' flipped' : ''}`, id: 'flashcard', role: 'button', tabIndex: 0, 'aria-label': state.flipped ? '答案面，点击或按空格翻回问题' : '问题面，点击或按空格查看答案', onClick: flipCard },
        h(
          'div',
          { className: 'flashcard-inner' },
          h(
            'div',
            { className: 'flash-face flash-front' },
            h('div', { className: 'flash-card-top' }, h('span', { className: 'flash-topic' }, `${pad2(Number(topic.number))} · ${topic.shortTitle || topic.title}`), h('span', { className: 'flash-count' }, `${pad2(state.idx + 1)} / ${pad2(state.deck.length)}`)),
            h('div', { className: 'flash-question' }, card.front),
            h('div', { className: 'flash-hint' }, h(Icon, { name: 'refresh' }), ' 点击卡片或按 ', h('kbd', null, 'Space'), ' 翻面')
          ),
          h(
            'div',
            { className: 'flash-face flash-back' },
            h('div', { className: 'flash-card-top' }, h('span', { className: 'flash-topic' }, `Answer · ${topic.shortTitle || topic.title}`), h('span', { className: 'flash-count' }, `${pad2(state.idx + 1)} / ${pad2(state.deck.length)}`)),
            h('div', { className: 'flash-answer-label' }, h(Icon, { name: 'checkCircle' }), ' 参考要点'),
            h('div', { className: 'flash-answer' }, card.back),
            h('div', { className: 'flash-hint' }, h(Icon, { name: 'refresh' }), ' 点击卡片或按 ', h('kbd', null, 'Space'), ' 再看问题')
          )
        )
      ),
      h(
        'div',
        { className: 'flash-controls' },
        h('button', { type: 'button', className: 'btn btn-primary btn-reveal', onClick: flipCard }, h(Icon, { name: 'refresh' }), ' 显示答案 ', h('kbd', { style: { background: 'rgba(255,255,255,.14)', borderColor: 'rgba(255,255,255,.25)', color: '#fff' } }, 'Space')),
        h('button', { type: 'button', className: 'btn rating-again btn-rating', onClick: () => rateCard(false) }, h(Icon, { name: 'rotate' }), ' 待会儿再看 ', h('kbd', { style: { background: 'rgba(0,0,0,.07)', borderColor: 'rgba(0,0,0,.1)', color: 'inherit' } }, '←')),
        h('button', { type: 'button', className: 'btn rating-known btn-rating', onClick: () => rateCard(true) }, h(Icon, { name: 'check' }), ' 这次记住了 ', h('kbd', { style: { background: 'rgba(255,255,255,.15)', borderColor: 'rgba(255,255,255,.25)', color: '#fff' } }, '→'))
      ),
      h('div', { className: 'deck-stats' }, h('span', null, h('b', null, knownAvailable), ' 张已记住'), h('span', null, h('b', null, Math.max(0, available.length - knownAvailable)), ' 张待巩固'), h('span', null, h('b', null, state.knownThis), ' 张本次记住')),
      h('div', { className: 'shortcut-note' }, h('span', null, h('kbd', null, 'Space'), ' 翻面'), h('span', null, h('kbd', null, '←'), ' 待会儿再看'), h('span', null, h('kbd', null, '→'), ' 这次记住了'))
    )
  );
}
