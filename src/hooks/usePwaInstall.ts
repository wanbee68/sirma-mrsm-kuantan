import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __sirmaInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(
      () => window.__sirmaInstallPrompt || null
    );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });
  const [showGuideModal, setShowGuideModal] = useState(false);

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const syncPrompt = () => {
      if (window.__sirmaInstallPrompt) {
        setDeferredPrompt(window.__sirmaInstallPrompt);
      }
    };

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const evt = e as BeforeInstallPromptEvent;
      window.__sirmaInstallPrompt = evt;
      setDeferredPrompt(evt);
    };

    const handleInstalled = () => {
      window.__sirmaInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowGuideModal(false);
    };

    syncPrompt();
    window.addEventListener('sirma-pwa-prompt-ready', syncPrompt);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('sirma-pwa-prompt-ready', syncPrompt);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (isInstalled) return;
    const promptEvt = deferredPrompt || window.__sirmaInstallPrompt;
    if (promptEvt) {
      try {
        await promptEvt.prompt();
        const choice = await promptEvt.userChoice;
        if (choice.outcome === 'accepted') {
          window.__sirmaInstallPrompt = null;
          setDeferredPrompt(null);
          setIsInstalled(true);
          return;
        }
      } catch {
        // Fallback to manual guide modal
      }
    }
    setShowGuideModal(true);
  };

  return {
    canNativePrompt: Boolean(deferredPrompt),
    isInstalled,
    isIos,
    showGuideModal,
    setShowGuideModal,
    triggerInstall,
  };
}
