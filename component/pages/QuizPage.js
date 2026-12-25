/* =========================================================
   component/pages/QuizPage.js — 练习场视图 (#/quiz)
   ========================================================= */
import React, { Fragment, useState, useEffect, useCallback } from 'react';
import { useRouter, Link } from '../../Router/index.js';
import { useApp, pad2, shuffleArray } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

export function QuizPage({ route }) {
  const { navigate } = useRouter();
  const { course, progress, stats, showToast, recordQuizAnswer, recordQuizAttempt, resetVersion } = useApp();
  const { TOPICS, TOPIC_MAP, ALL_QUIZ } = course;

  const [formTopic, setFormTopic] = useState('all');
  const [formCount, setFormCount] = useState('15');
  const [quiz, setQuiz] = useState({ phase: 'setup' });

  const startQuiz = useCallback((topicId = 'all', limit = 15) => {
    let pool = topicId === 'all' ? ALL_QUIZ.slice() : ALL_QUIZ.filter((q) => q.topicId === topicId);
    pool = shuffleArray(pool).slice(0, Math.min(limit || pool.length, pool.length));
    if (!pool.length) {
      setQuiz({ phase: 'setup' });
      showToast('这个范围里暂时没有题目。', 'error');
      return;
    }
    setQuiz({
      phase: 'running',
      questions: pool,
      idx: 0,
      selected: null,
      submitted: false,
      results: [],
      correctCount: 0,
      settings: { mode: topicId === 'all' ? 'random' : 'topic', topicId, n: limit || 15 }
    });
  }, [ALL_QUIZ, showToast]);

  const startWrongQuiz = useCallback((wrongMap) => {
    const pool = ALL_QUIZ.filter((q) => wrongMap[q.id]);
    if (!pool.length) {
      setQuiz({ phase: 'setup' });
      showToast('待巩固的题目已经清空了，去练习一组新题吧。');
      return;
    }
    setQuiz({
      phase: 'running',
      questions: shuffleArray(pool),
      idx: 0,
      selected: null,
      submitted: false,
      results: [],
      correctCount: 0,
      settings: { mode: 'wrong', topicId: 'wrong', n: pool.length }
    });
  }, [ALL_QUIZ, showToast]);

  const queryTopic = route.query ? route.query.topic : null;
  const queryN = route.query ? route.query.n : null;
  const queryWrong = route.query ? route.query.wrong : null;

  useEffect(() => {
    if (queryTopic) {
      const topicId = queryTopic === 'all' || TOPIC_MAP[queryTopic] ? queryTopic : 'all';
      startQuiz(topicId, Number(queryN) || 15);
    } else if (queryWrong === '1') {
      startWrongQuiz(progress.wrong);
    } else {
      setQuiz({ phase: 'setup' });
    }
  }, [queryTopic, queryN, queryWrong, resetVersion]);

  function handleStartSubmit(event) {
    event.preventDefault();
    navigate(`/quiz?topic=${encodeURIComponent(formTopic)}&n=${Number(formCount) || 15}`);
  }

  function handleSelectOption(index) {
    if (quiz.phase !== 'running' || quiz.submitted) return;
    setQuiz((prev) => ({ ...prev, selected: index }));
  }

  function handleSubmitAnswer() {
    if (quiz.phase !== 'running' || quiz.submitted || quiz.selected == null) return;
    const q = quiz.questions[quiz.idx];
    const correct = quiz.selected === q.answer;
    recordQuizAnswer(q, correct);
    setQuiz((prev) => ({
      ...prev,
      submitted: true,
      correctCount: prev.correctCount + (correct ? 1 : 0),
      results: [...prev.results, { questionId: q.id, selected: prev.selected, correct }]
    }));
  }

  function handleNextQuestion() {
    if (quiz.phase !== 'running' || !quiz.submitted) return;
    if (quiz.idx + 1 >= quiz.questions.length) {
      const settings = quiz.settings;
      let label = '随机混合练习';
      if (settings.mode === 'topic' && TOPIC_MAP[settings.topicId]) label = `${TOPIC_MAP[settings.topicId].shortTitle} · 章节练习`;
      if (settings.mode === 'wrong') label = '待巩固练习';
      recordQuizAttempt({ at: Date.now(), score: quiz.correctCount, total: quiz.questions.length, label, mode: settings.mode, topicId: settings.topicId });
      setQuiz((prev) => ({ ...prev, phase: 'finished' }));
    } else {
      setQuiz((prev) => ({ ...prev, idx: prev.idx + 1, selected: null, submitted: false }));
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleRetry() {
    if (!quiz.settings) return;
    if (quiz.settings.mode === 'wrong') startWrongQuiz(progress.wrong);
    else startQuiz(quiz.settings.topicId, quiz.settings.n);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (quiz.phase === 'setup') {
    return h(
      Fragment,
      null,
      h('div', { className: 'mode-head' }, h('div', null, h('div', { className: 'eyebrow' }, 'Practice arena · Learn from feedback'), h('h1', null, '练习场'), h('p', null, '练习不是打分，而是学习的一部分。每答一题都立刻看到思路与解析；没答对的题会进入“待巩固”，过几天再来一次。')), h('div', { className: 'mode-head-side' }, h('span', { className: 'chip accent' }, h(Icon, { name: 'target' }), ` ${ALL_QUIZ.length} 道题可选`))),
      h(
        'div',
        { className: 'quiz-setup' },
        h(
          'form',
          { className: 'setup-card', id: 'quiz-form', onSubmit: handleStartSubmit },
          h('h2', null, '选择今天要练的内容'),
          h('p', null, '按章节会覆盖该章的全部练习题；随机混合则按你选择的数量抽题。选项顺序保持不变，每次抽题顺序会重新打乱。'),
          h('div', { className: 'field' }, h('label', { className: 'field-label', htmlFor: 'quiz-topic' }, '题目范围'), h('select', { className: 'select-control', id: 'quiz-topic', name: 'topic', value: formTopic, onChange: (e) => setFormTopic(e.target.value) }, h('option', { value: 'all' }, `全部章节 · 随机混合 ${ALL_QUIZ.length} 道题`), TOPICS.map((t) => h('option', { key: t.id, value: t.id }, `第 ${t.number} 章 · ${t.title} · ${t._quiz.length} 题`)))),
          h('div', { className: 'field' }, h('label', { className: 'field-label', htmlFor: 'quiz-count' }, '随机混合时的题量'), h('select', { className: 'select-control', id: 'quiz-count', name: 'count', value: formCount, onChange: (e) => setFormCount(e.target.value) }, h('option', { value: '10' }, '10 道 · 快速热身'), h('option', { value: '15' }, '15 道 · 推荐'), h('option', { value: '20' }, '20 道 · 深度检查'), h('option', { value: '999' }, '全部题目 · 完整练习'))),
          h('div', { className: 'tip-box', style: { marginTop: '4px' } }, h(Icon, { name: 'bulb' }), h('div', null, h('b', null, '建议：'), '先做 10–15 道随机题了解自己的水平，再回到对应教程学习，最后按章节做练习检验。')),
          h('div', { className: 'setup-actions' }, h('button', { type: 'submit', className: 'btn btn-primary btn-lg' }, h(Icon, { name: 'play' }), ' 开始练习'), h(Link, { className: 'btn btn-outline btn-lg', to: '/cards' }, h(Icon, { name: 'cards' }), ' 先看概念卡片'))
        ),
        h(
          'div',
          { className: 'setup-side' },
          h('div', { className: 'mini-stat-card' }, h('span', { className: 'stat-icon' }, h(Icon, { name: 'checkCircle' })), h('div', null, h('b', null, stats.answered || '—'), h('span', null, '累计作答'))),
          h('div', { className: 'mini-stat-card' }, h('span', { className: 'stat-icon lime' }, h(Icon, { name: 'target' })), h('div', null, h('b', null, stats.accuracy == null ? '—' : `${stats.accuracy}%`), h('span', null, '累计答对比例'))),
          h(
            'div',
            { className: 'wrong-bank-card' },
            h('div', { className: 'eyebrow' }, 'Review queue'),
            h('h3', null, `待巩固 · ${stats.wrong} 道`),
            h('p', null, stats.wrong ? '这些题上次没答对。再想一遍，答对一次就会从“待巩固”中移除。' : '还没有待巩固的题。开始一组练习后，没答对的题会自动加入这里。'),
            h(Link, { className: `btn btn-lime btn-sm${stats.wrong ? '' : ' is-disabled'}`, to: stats.wrong ? '/quiz?wrong=1' : '/quiz', 'aria-disabled': stats.wrong ? undefined : 'true', style: stats.wrong ? undefined : { pointerEvents: 'none', opacity: 0.5 } }, h(Icon, { name: 'refresh' }), ' 巩固这些题')
          )
        )
      )
    );
  }

  if (quiz.phase === 'running') {
    const q = quiz.questions[quiz.idx];
    const topic = TOPIC_MAP[q.topicId];
    const answered = quiz.submitted;
    const chosen = quiz.selected;
    const isCorrect = answered && chosen === q.answer;
    const percent = ((quiz.idx + (answered ? 1 : 0)) / quiz.questions.length) * 100;
    const isLast = quiz.idx === quiz.questions.length - 1;

    return h(
      Fragment,
      null,
      h(
        'div',
        { className: 'mode-head' },
        h('div', null, h('div', { className: 'eyebrow' }, `Practice · ${quiz.settings.mode === 'wrong' ? '待巩固练习' : quiz.settings.mode === 'random' ? '随机混合' : '章节练习'}`), h('h1', null, quiz.settings.mode === 'wrong' ? '把“待巩固”变成“真理解”' : quiz.settings.mode === 'random' ? '用几道题，回顾学过的内容' : (topic.shortTitle || topic.title)), h('p', null, '每题只有一次提交机会。先排除明显错误的选项，再确认最严谨的那个；答错后看思路，不必在意分数。')),
        h('div', { className: 'mode-head-side' }, h(Link, { className: 'btn btn-outline btn-sm', to: '/quiz' }, h(Icon, { name: 'arrowLeft' }), ' 结束本次练习'))
      ),
      h(
        'div',
        { className: 'quiz-shell' },
        h('div', { className: 'quiz-topline' }, h('span', { className: 'quiz-progress-text' }, '第 ', h('b', null, quiz.idx + 1), ` / ${quiz.questions.length} 题`), h('span', { className: 'quiz-score-chip' }, h(Icon, { name: 'trophy' }), ` 已答对 ${quiz.correctCount} 题`)),
        h('div', { className: 'quiz-meter' }, h('i', { style: { '--p': `${percent}%` } })),
        h(
          'article',
          { className: 'quiz-card' },
          h('div', { className: 'quiz-tags' }, h('span', { className: 'quiz-number' }, `Q${pad2(quiz.idx + 1)}`), h('span', { className: 'chip accent' }, `${pad2(Number(topic.number))} ${topic.shortTitle || topic.title}`), h('span', { className: 'chip' }, '单选题')),
          h('h2', { className: 'quiz-question' }, q.question),
          h(
            'div',
            { className: 'quiz-options', role: 'group', 'aria-label': '选项' },
            (q.options || []).map((opt, i) => {
              let cls = '';
              if (answered) {
                cls = 'locked';
                if (i === q.answer) cls += ' correct';
                else if (i === chosen) cls += ' wrong';
                else cls += ' dimmed';
              } else if (chosen === i) cls = 'selected';
              const mark = answered && i === q.answer ? h(Icon, { name: 'checkCircle', className: 'option-icon' }) : (answered && i === chosen ? h(Icon, { name: 'x', className: 'option-icon' }) : null);
              return h('button', { key: i, type: 'button', className: `quiz-option ${cls}`, tabIndex: answered ? -1 : undefined, onClick: () => handleSelectOption(i) }, h('span', { className: 'letter' }, String.fromCharCode(65 + i)), h('span', { className: 'option-text' }, opt), mark);
            })
          ),
          answered && h('div', { className: `feedback${isCorrect ? '' : ' wrong'}` }, h('div', { className: 'feedback-head' }, h(Icon, { name: isCorrect ? 'checkCircle' : 'alert' }), ' ', isCorrect ? '答对了，说明这个知识点已经理解。' : '这题还没想通很正常，下面把思路补上。'), h('p', null, h('b', null, `正确答案：${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`), !isCorrect && h(Fragment, null, h('br'), `你的选择：${String.fromCharCode(65 + chosen)}. ${q.options[chosen]}`)), h('p', { style: { marginTop: '7px' } }, q.explanation)),
          h('div', { className: 'quiz-actions' }, answered ? h('button', { type: 'button', className: 'btn btn-primary', onClick: handleNextQuestion }, isLast ? '查看本次小结 ' : '下一题 ', h(Icon, { name: 'arrowRight' })) : h('button', { type: 'button', className: 'btn btn-primary', disabled: chosen == null, onClick: handleSubmitAnswer }, '检查答案 ', h(Icon, { name: 'check' })))
        )
      )
    );
  }

  const total = quiz.questions.length;
  const pct = total ? Math.round((quiz.correctCount / total) * 100) : 0;
  let headline = '别急，练习的价值正是发现还没理解的地方。';
  let sub = '没答对的题已进入“待巩固”。先看思路，再回到对应章节读那一小节，过一会儿再练一次。';
  if (pct >= 90) { headline = '很棒，这一组知识点你已经能辨析了。'; sub = '试着用自己的话解释一遍为什么，或者去代码实验把它实现出来，理解会更牢。'; }
  else if (pct >= 75) { headline = '掌握得不错，再把少数模糊点弄清楚。'; sub = '大部分判断都准确。剩下几道正好指出下一小步该学什么，别急着跳过。'; }
  else if (pct >= 60) { headline = '已经上路，再补几个关键概念。'; sub = '建议先读“待巩固”题目的思路，再回到对应章节和代码实验，最后重做一遍。'; }
  const ringColor = pct >= 80 ? '#16856a' : pct >= 60 ? '#3158f5' : '#ff7a59';
  const hasWrong = quiz.results.some((r) => !r.correct);

  return h(
    'div',
    { className: 'quiz-shell' },
    h(
      'section',
      { className: 'quiz-result' },
      h('div', { className: 'result-top' }, h('div', { className: 'ring result-ring', style: { '--p': pct, '--ring-c': ringColor } }, h('div', null, h('strong', null, `${pct}%`), h('small', null, '本次答对比例'))), h('div', { className: 'result-copy' }, h('div', { className: 'eyebrow' }, 'Practice complete · 本次练习完成'), h('h2', null, headline), h('p', null, sub))),
      h('div', { className: 'result-stats' }, h('div', { className: 'result-stat' }, h('b', null, quiz.correctCount), h('span', null, '答对')), h('div', { className: 'result-stat' }, h('b', null, total - quiz.correctCount), h('span', null, '待巩固')), h('div', { className: 'result-stat' }, h('b', null, total), h('span', null, '本次练习数'))),
      h(
        'div',
        { className: 'result-review' },
        h('h3', null, '逐题回看'),
        quiz.results.map((res, i) => {
          const q = quiz.questions[i];
          const t = TOPIC_MAP[q.topicId];
          return h(
            'div',
            { key: q.id, className: `review-item ${res.correct ? 'correct' : 'wrong'}` },
            h('div', { className: 'review-q' }, h('span', { className: 'result-mark' }, h(Icon, { name: res.correct ? 'check' : 'x' })), h('span', null, `${pad2(i + 1)}. ${q.question} `, h('span', { className: 'muted', style: { fontWeight: 500 } }, `· ${t.shortTitle || t.title}`))),
            h('div', { className: 'review-answer' }, h('b', null, '正确答案：'), `${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`, !res.correct && h(Fragment, null, h('br'), h('b', null, '你的选择：'), `${String.fromCharCode(65 + res.selected)}. ${q.options[res.selected]}`)),
            h('div', { className: 'review-explanation' }, h('b', null, '思路：'), q.explanation)
          );
        })
      ),
      h('div', { className: 'result-actions' }, h('button', { type: 'button', className: 'btn btn-primary', onClick: handleRetry }, h(Icon, { name: 'rotate' }), ' 再练一次'), hasWrong && h(Link, { className: 'btn btn-outline', to: '/quiz?wrong=1' }, h(Icon, { name: 'refresh' }), ' 巩固没答对的题'), h(Link, { className: 'btn btn-outline', to: '/quiz' }, h(Icon, { name: 'list' }), ' 返回练习场'))
    )
  );
}
