import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useLocation } from 'react-router-dom';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';
import { pendingProgressCount } from './offlineProgress';

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export default function PwaControls() {
  const isAdmin = useLocation().pathname.startsWith('/admin');
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [queued, setQueued] = useState(pendingProgressCount());
  const [iosHelp, setIosHelp] = useState(false);
  const { needRefresh: [needRefresh], offlineReady: [offlineReady], updateServiceWorker } = useRegisterSW();

  useEffect(() => {
    const onInstall = (event: Event) => { event.preventDefault(); setInstall(event as InstallPrompt); };
    const onOnline = () => { setOffline(false); setQueued(pendingProgressCount()); };
    const onOffline = () => setOffline(true);
    const refreshQueue = () => setQueued(pendingProgressCount());
    window.addEventListener('beforeinstallprompt', onInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('codeprepx-offline-queued', refreshQueue);
    window.addEventListener('codeprepx-progress-synced', refreshQueue);
    window.addEventListener('codeprepx-user-changed', refreshQueue);
    return () => { window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); window.removeEventListener('codeprepx-offline-queued', refreshQueue); window.removeEventListener('codeprepx-progress-synced', refreshQueue); window.removeEventListener('codeprepx-user-changed', refreshQueue); };
  }, []);

  async function installApp() {
    if (!install) { if (isIos) setIosHelp(true); else window.alert('Install CodePrepX from your browser menu when installation is supported.'); return; }
    await install.prompt(); await install.userChoice; setInstall(null);
  }

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).navigator.standalone;
  return <div className="pwa-controls">
    {(offline || offlineReady) && <div className="pwa-notice"><WifiOff size={14}/>{offline ? isAdmin ? 'Offline. Admin data requires a connection.' : 'Offline. Cached learning pages may still be available.' : 'CodePrepX is ready for offline access.'}</div>}
    {needRefresh && <div className="pwa-notice"><span>A new version is ready.</span><button onClick={() => updateServiceWorker(true)}><RefreshCw size={14}/> Update</button></div>}
    {queued > 0 && <div className="pwa-notice"><span>{queued} progress change{queued === 1 ? '' : 's'} waiting to sync.</span></div>}
    {iosHelp && <div className="pwa-modal-backdrop" onClick={() => setIosHelp(false)}><section className="pwa-modal" onClick={e => e.stopPropagation()}><button className="pwa-close" onClick={() => setIosHelp(false)} aria-label="Close"><X size={18}/></button><h2>Install CodePrepX</h2><p>In Safari, tap <b>Share</b>, then choose <b>Add to Home Screen</b>.</p></section></div>}
    {(install || isIos) && <button className="outline-button install-app-button" onClick={installApp}><Download size={14}/>{install ? 'Install app' : 'Add to Home Screen'}</button>}
  </div>;
}
