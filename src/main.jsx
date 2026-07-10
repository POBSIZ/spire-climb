import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';

// 레거시 엔진(restart 등)이 React 셸 존재를 감지하는 플래그
window.__REACT_SHELL__ = true;

ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
