/* =========================================================
   app.js — ML 研习手册 React 应用入口文件（基于 npm React 包）
   ========================================================= */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './component/App.js';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(React.createElement(App));
}
