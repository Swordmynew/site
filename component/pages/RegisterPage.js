/* =========================================================
   component/pages/RegisterPage.js — 独立全屏注册页面 (#/register)
   去除侧边栏、顶栏、页脚等其他组件；仅保留学习首页 Hero 风格背景 + 居中纯白表单
   ========================================================= */
import React, { useState, useEffect } from 'react';
import { Link, useRouter } from '../../Router/index.js';
import { useApp, validateAccount } from '../courseStore.js';
import { Icon } from '../Icon.js';

const h = React.createElement;

const BG_CODE_LINES = [
  'import numpy as np',
  '',
  'X, y = load_data()',
  'w = np.zeros((2, 1))',
  '',
  'for step in range(100):',
  '    loss, grad = mse_and_grad(X, y, w)',
  '    w = w - 0.05 * grad',
  '',
  'print(f"loss = {loss:.4f}")'
].join('\n');

export function RegisterPage() {
  const { navigate } = useRouter();
  const { course, registerAccount, setLoginModalOpen, showToast } = useApp();
  const { TOPICS, LABS, PROJECTS } = course;

  const [method, setMethod] = useState('code'); // 'code' | 'password'
  const [account, setAccount] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  function handleSendCode() {
    const check = validateAccount(account);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setError('');
    setCountdown(60);
    showToast(`注册验证码已发送至${check.type === 'phone' ? '手机' : '邮箱'}（演示验证码：123456）`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirmPwd) {
      setError('两次输入的密码不一致，请重新确认');
      return;
    }
    const res = registerAccount({ account, method, password, code });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setError('');
    navigate('/home');
  }

  return h(
    'section',
    { className: 'register-canvas', 'aria-labelledby': 'register-page-title' },
    /* 全屏 Hero 风格背景装饰层（延续学习首页第一个 Hero 的深蓝/钴蓝/青柠/代码窗/浮动胶囊语言） */
    h(
      'div',
      { className: 'register-backdrop', 'aria-hidden': 'true' },
      h('div', { className: 'reg-dot-grid' }),
      h('div', { className: 'reg-orbit reg-orbit-1' }),
      h('div', { className: 'reg-orbit reg-orbit-2' }),
      h(
        'svg',
        { className: 'reg-curve-svg', viewBox: '0 0 1440 800', preserveAspectRatio: 'none' },
        h('path', {
          d: 'M -60 660 C 220 560, 380 260, 690 360 C 980 450, 1140 140, 1500 180',
          fill: 'none',
          stroke: 'rgba(216,243,108,0.18)',
          strokeWidth: '2.5',
          strokeDasharray: '7 9'
        }),
        h('path', {
          d: 'M -40 160 C 280 240, 440 620, 780 520 C 1080 430, 1240 660, 1500 580',
          fill: 'none',
          stroke: 'rgba(99,134,255,0.22)',
          strokeWidth: '2'
        }),
        h('circle', { cx: '295', cy: '445', r: '6', fill: '#d8f36c', opacity: '0.65' }),
        h('circle', { cx: '1155', cy: '252', r: '7', fill: '#ff7a59', opacity: '0.7' })
      ),

      /* 左侧氛围展示：首页 Hero 风格标题语与浮标 */
      h(
        'div',
        { className: 'reg-ambient reg-ambient-left' },
        h('div', { className: 'hero-kicker' }, h('i'), 'Learn by building · 零基础友好'),
        h('div', { className: 'reg-ambient-headline' }, '从零开始，', h('br'), '系统学会', h('span', { className: 'mark' }, '机器学习'), '。'),
        h(
          'div',
          { className: 'reg-ambient-stats' },
          h('span', null, h('b', null, TOPICS.length), ' 章教程'),
          h('span', null, h('b', null, LABS.length), ' 个代码实验'),
          h('span', null, h('b', null, PROJECTS.length), ' 个实战项目')
        ),
        h('div', { className: 'reg-float-pill pill-lime' }, h(Icon, { name: 'play' }), ' 边学，边写'),
        h('div', { className: 'reg-formula-chip' }, 'w ← w − α · ∇L(w)')
      ),

      /* 右侧氛围展示：首页同款 Python 代码终端与漂浮标签 */
      h(
        'div',
        { className: 'reg-ambient reg-ambient-right' },
        h(
          'div',
          { className: 'reg-code-card code-window' },
          h('div', { className: 'code-window-top' }, h('span', { className: 'code-dots' }, h('i'), h('i'), h('i')), h('span', { className: 'code-file' }, 'gradient_descent.py'), h('span', { className: 'code-lang' }, 'Python')),
          h('pre', null, h('code', null, BG_CODE_LINES)),
          h('div', { className: 'code-runbar' }, h('span', null, h('i'), ' 运行成功'), h('span', null, 'loss 14.2 → 0.06'))
        ),
        h('div', { className: 'reg-float-pill pill-orange' }, h(Icon, { name: 'rocket' }), ' 做出第一个模型'),
        h('div', { className: 'reg-formula-chip chip-attn' }, 'softmax(QKᵀ / √d_k) V')
      )
    ),

    /* 前景居中：纯白色调注册表单 */
    h(
      'div',
      { className: 'register-card' },
      h(
        'div',
        { className: 'auth-modal-head' },
        h('span', { className: 'auth-brand-badge' }, 'ML'),
        h('h1', { id: 'register-page-title' }, '创建你的学习账号'),
        h('p', null, '支持手机号或邮箱注册；验证码注册时需同步设置密码')
      ),
      h(
        'div',
        { className: 'auth-mode-tabs', role: 'tablist', 'aria-label': '注册方式切换' },
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': String(method === 'code'),
            className: `auth-mode-tab${method === 'code' ? ' active' : ''}`,
            onClick: () => { setMethod('code'); setError(''); }
          },
          h(Icon, { name: 'shield' }),
          h('span', null, '验证码注册')
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': String(method === 'password'),
            className: `auth-mode-tab${method === 'password' ? ' active' : ''}`,
            onClick: () => { setMethod('password'); setError(''); }
          },
          h(Icon, { name: 'lock' }),
          h('span', null, '密码注册')
        )
      ),
      h(
        'form',
        { className: 'auth-form', onSubmit: handleSubmit, noValidate: true },
        h(
          'div',
          { className: 'auth-field' },
          h('label', { htmlFor: 'reg-account' }, '手机号 / 邮箱'),
          h(
            'div',
            { className: 'auth-input-wrap' },
            h(Icon, { name: 'mail' }),
            h('input', {
              id: 'reg-account',
              name: 'account',
              type: 'text',
              autoComplete: 'username',
              placeholder: '请输入手机号或邮箱地址',
              value: account,
              onChange: (e) => { setAccount(e.target.value); if (error) setError(''); }
            })
          )
        ),
        method === 'code' && h(
          'div',
          { className: 'auth-field' },
          h('label', { htmlFor: 'reg-code' }, '验证码'),
          h(
            'div',
            { className: 'auth-code-row' },
            h(
              'div',
              { className: 'auth-input-wrap' },
              h(Icon, { name: 'shield' }),
              h('input', {
                id: 'reg-code',
                name: 'code',
                type: 'text',
                inputMode: 'numeric',
                maxLength: 6,
                autoComplete: 'one-time-code',
                placeholder: '请输入 6 位验证码',
                value: code,
                onChange: (e) => { setCode(e.target.value); if (error) setError(''); }
              })
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'auth-code-btn',
                disabled: countdown > 0,
                onClick: handleSendCode
              },
              countdown > 0 ? `${countdown}s 后重发` : '获取验证码'
            )
          )
        ),
        h(
          'div',
          { className: 'auth-field' },
          h('label', { htmlFor: 'reg-password' }, '设置密码'),
          h(
            'div',
            { className: 'auth-input-wrap' },
            h(Icon, { name: 'lock' }),
            h('input', {
              id: 'reg-password',
              name: 'password',
              type: showPwd ? 'text' : 'password',
              autoComplete: 'new-password',
              placeholder: '请设置密码（至少 6 位）',
              value: password,
              onChange: (e) => { setPassword(e.target.value); if (error) setError(''); }
            }),
            h(
              'button',
              {
                type: 'button',
                className: 'auth-eye-btn',
                'aria-label': showPwd ? '隐藏密码' : '显示密码',
                onClick: () => setShowPwd((v) => !v)
              },
              h(Icon, { name: showPwd ? 'eyeOff' : 'eye' })
            )
          )
        ),
        h(
          'div',
          { className: 'auth-field' },
          h('label', { htmlFor: 'reg-confirm-password' }, '确认密码'),
          h(
            'div',
            { className: 'auth-input-wrap' },
            h(Icon, { name: 'lock' }),
            h('input', {
              id: 'reg-confirm-password',
              name: 'confirmPassword',
              type: showPwd ? 'text' : 'password',
              autoComplete: 'new-password',
              placeholder: '请再次输入密码',
              value: confirmPwd,
              onChange: (e) => { setConfirmPwd(e.target.value); if (error) setError(''); }
            })
          )
        ),
        error && h('div', { className: 'auth-error', role: 'alert' }, h(Icon, { name: 'alert' }), h('span', null, error)),
        h(
          'button',
          { type: 'submit', className: 'btn btn-primary auth-submit-btn' },
          '立即注册',
          h(Icon, { name: 'arrowRight' })
        )
      ),
      h(
        'div',
        { className: 'auth-footer-tip register-footer-row' },
        h(
          'span',
          null,
          '已有账号？',
          h(
            'button',
            {
              type: 'button',
              className: 'auth-switch-link',
              onClick: () => setLoginModalOpen(true)
            },
            '立即登录'
          )
        ),
        h(Link, { className: 'register-back-link', to: '/home' }, '返回学习首页')
      )
    )
  );
}
