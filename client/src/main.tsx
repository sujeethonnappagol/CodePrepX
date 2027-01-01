import React from 'react';
import ReactDOM from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import App from './App';
import './style.css';
import './reference.css';
const queryClient=new QueryClient();
if (import.meta.env.PROD && typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev')) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
  }
  window.location.replace(`https://codeprepx.dpdns.org${window.location.pathname}${window.location.search}${window.location.hash}`);
}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><App/></BrowserRouter></QueryClientProvider></React.StrictMode>);
