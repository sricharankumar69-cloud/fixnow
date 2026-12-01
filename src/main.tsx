import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import './styles/globals.css';

declare global {
  interface Window {
    __fixnowMounted?: boolean;
    __fixnowBootTimer?: number;
  }
}

window.__fixnowMounted = true;
if (window.__fixnowBootTimer) {
  clearTimeout(window.__fixnowBootTimer);
}

const dismissLoader = () => {
  const loader = document.getElementById('app-loader');
  if (loader) {
    loader.classList.add('fade-out');
    window.setTimeout(() => loader.remove(), 350);
  }
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// Ensure initial HTML loader is always dismissed once React mounts
requestAnimationFrame(dismissLoader);
