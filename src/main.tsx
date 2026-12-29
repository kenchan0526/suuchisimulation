import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PWA_OFFLINE_READY_EVENT } from './config/siteConfig';
import './index.css';

// オフライン完全対応PWA用の Service Worker 自動登録（autoUpdate）
registerSW({
  immediate: true,
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent(PWA_OFFLINE_READY_EVENT));
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
