/* =========================================================
   Router/RouterContext.js — 基于 react-router-dom 的路由封装与 Hook
   ========================================================= */
import React, { createContext, useContext, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  HashRouter,
  Link as RRLink,
  useLocation,
  useNavigate
} from 'react-router-dom';
import { parseLocation, normalizePath, DEFAULT_PATH } from './routes.js';

const h = React.createElement;
const RouterContext = createContext(null);

function RouterBridge({ children, onBeforeNavigate }) {
  const location = useLocation();
  const rrNavigate = useNavigate();
  const preserveScrollRef = useRef(false);

  const route = useMemo(() => parseLocation(location), [location]);

  // 访问根路径 "/" 或空 hash 时，统一重定向至 "/home"
  useEffect(() => {
    if (location.pathname === '/' || !window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      rrNavigate(DEFAULT_PATH, { replace: true });
    }
  }, [location.pathname, rrNavigate]);

  // 路由切换时同步关闭移动端抽屉/搜索框，并按需回到顶部
  useEffect(() => {
    if (typeof onBeforeNavigate === 'function') {
      onBeforeNavigate(route);
    }
    if (!preserveScrollRef.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    preserveScrollRef.current = false;
  }, [location.pathname, location.search]);

  const navigate = useCallback((to, options = {}) => {
    const target = normalizePath(to);
    const { replace = false, preserveScroll = false } = options;
    preserveScrollRef.current = Boolean(preserveScroll);
    rrNavigate(target, { replace });
  }, [rrNavigate]);

  const isRouteActive = useCallback((navKey) => {
    if (!navKey) return false;
    return route.activeNav === navKey || route.name === navKey;
  }, [route.activeNav, route.name]);

  const value = useMemo(() => ({
    route,
    navigate,
    isRouteActive,
    setPreserveScroll: (flag) => { preserveScrollRef.current = Boolean(flag); }
  }), [route, navigate, isRouteActive]);

  return h(RouterContext.Provider, { value }, children);
}

export function RouterProvider({ children, onBeforeNavigate }) {
  return h(HashRouter, null, h(RouterBridge, { onBeforeNavigate }, children));
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside <RouterProvider>');
  }
  return ctx;
}

export function Link({ to, replace = false, preserveScroll = false, onClick, children, ...rest }) {
  const { setPreserveScroll } = useRouter();
  const target = normalizePath(to);

  function handleClick(event) {
    if (preserveScroll) setPreserveScroll(true);
    if (typeof onClick === 'function') onClick(event);
  }

  return h(RRLink, { ...rest, to: target, replace, onClick: handleClick }, children);
}

export function NavLink({ to, navKey, className = '', activeClassName = 'active', onClick, children, ...rest }) {
  const { isRouteActive } = useRouter();
  const active = isRouteActive(navKey);
  const mergedClass = [className, active ? activeClassName : ''].filter(Boolean).join(' ');

  return h(
    Link,
    {
      ...rest,
      to,
      className: mergedClass,
      'data-nav': navKey,
      'aria-current': active ? 'page' : undefined,
      onClick
    },
    children
  );
}
