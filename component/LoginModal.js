/* =========================================================
   component/LoginModal.js — 顶层登录弹窗组件（半透明灰暗遮罩 + 双登录模式）
   支持：1. 验证码登录  2. 密码登录（账号支持邮箱或手机号）
   ========================================================= */
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from '../Router/index.js';
import { useApp, validateAccount } from './courseStore.js';
import { Icon } from './Icon.js';

const h = React.createElement;

export function LoginModal() {
  const { navigate } = useRouter();
  const { loginModalOpen, setLoginModalOpen, loginAccount, showToast } = useApp();

  const [method, setMethod] = useState('code'); // 'code' | 'password'
  const [account, setAccount] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');

  const accountInputRef = useRef(null);

  useEffect(() => {
    if (loginModalOpen) {
      setError('');
      requestAnimationFrame(() => {
        if (accountInputRef.current) accountInputRef.current.focus();
      });
    }
  }, [loginModalOpen]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  if (!loginModalOpen) return null;

  function closeModal() {
    setLoginModalOpen(false);
    setError('');
  }

  function handleSendCode() {
    const check = validateAccount(account);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setError('');
    setCountdown(60);
    showToast(`验证码已发送至${check.type === 'phone' ? '手机' : '邮箱'}（演示验证码：123456）`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const res = loginAccount({ account, method, password, code });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setError('');
    setCode('');
    setPassword('');
  }

  function handleGoRegister(event) {
    event.preventDefault();
    setLoginModalOpen(false);
    setError('');
    navigate('/register');
  }

  return h(
    'div',
    {
      className: 'auth-modal-backdrop',
      id: 'login-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'login-modal-title',
      onClick: (e) => {
        if (e.target === e.currentTarget) closeModal();
      }
    },
    h(
      'div',
      { className: 'auth-modal-card', role: 'document' },
      h(
        'button',
        {
          type: 'button',
          className: 'auth-modal-close',
          'aria-label': '关闭登录弹窗',
          onClick: closeModal
        },
        h(Icon, { name: 'x', strokeWidth: 2 })
      ),
      h(
        'div',
        { className: 'auth-modal-head' },
        h('span', { className: 'auth-brand-badge' }, 'ML'),
        h('h2', { id: 'login-modal-title' }, '登录 ML 研习手册'),
        h('p', null, '使用手机号或邮箱登录，继续你的机器学习之旅')
      ),
      h(
        'div',
        { className: 'auth-mode-tabs', role: 'tablist', 'aria-label': '登录方式切换' },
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
          h('span', null, '验证码登录')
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
          h('span', null, '密码登录')
        )
      ),
      h(
        'form',
        { className: 'auth-form', onSubmit: handleSubmit, noValidate: true },
        h(
          'div',
          { className: 'auth-field' },
          h('label', { htmlFor: 'login-account' }, '手机号 / 邮箱'),
          h(
            'div',
            { className: 'auth-input-wrap' },
            h(Icon, { name: 'mail' }),
            h('input', {
              ref: accountInputRef,
              id: 'login-account',
              name: 'account',
              type: 'text',
              autoComplete: 'username',
              placeholder: '请输入手机号或邮箱地址',
              value: account,
              onChange: (e) => { setAccount(e.target.value); if (error) setError(''); }
            })
          )
        ),
        method === 'code'
          ? h(
            'div',
            { className: 'auth-field' },
            h('label', { htmlFor: 'login-code' }, '验证码'),
            h(
              'div',
              { className: 'auth-code-row' },
              h(
                'div',
                { className: 'auth-input-wrap' },
                h(Icon, { name: 'shield' }),
                h('input', {
                  id: 'login-code',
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
          )
          : h(
            'div',
            { className: 'auth-field' },
            h('label', { htmlFor: 'login-password' }, '登录密码'),
            h(
              'div',
              { className: 'auth-input-wrap' },
              h(Icon, { name: 'lock' }),
              h('input', {
                id: 'login-password',
                name: 'password',
                type: showPwd ? 'text' : 'password',
                autoComplete: 'current-password',
                placeholder: '请输入密码（至少 6 位）',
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
        error && h('div', { className: 'auth-error', role: 'alert' }, h(Icon, { name: 'alert' }), h('span', null, error)),
        h(
          'button',
          { type: 'submit', className: 'btn btn-primary auth-submit-btn' },
          method === 'code' ? '验证码登录' : '密码登录',
          h(Icon, { name: 'arrowRight' })
        )
      ),
      h(
        'div',
        { className: 'auth-footer-tip' },
        h('span', null, '没有账号？'),
        h(
          'a',
          {
            href: '#/register',
            className: 'auth-switch-link',
            id: 'go-register-link',
            onClick: handleGoRegister
          },
          '点击注册'
        )
      )
    )
  );
}
