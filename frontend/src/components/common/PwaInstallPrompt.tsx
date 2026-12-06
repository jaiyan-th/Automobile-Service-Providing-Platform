import { Download, Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'rc_pwa_install_dismissed';

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosTip, setIsIosTip] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (dismissed) return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    if (isIos && isSafari) {
      setIsIosTip(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsIosTip(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [dismissed]);

  const handleDismiss = () => {
    setDismissed(true);
    setDeferredPrompt(null);
    setIsIosTip(false);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      handleDismiss();
    } else {
      setDeferredPrompt(null);
    }
  };

  if (dismissed || (!deferredPrompt && !isIosTip)) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Install mobile app"
      className="fixed inset-x-3 bottom-20 z-30 rounded-[10px] border border-[#1E293B] bg-[#0B1320]/95 p-3.5 text-white shadow-xl backdrop-blur-md md:hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <img
            src="/icon.svg"
            alt="RoadConnect App"
            className="h-9 w-9 shrink-0 rounded-[8px] border border-[#38BDF8]/30"
          />
          <div>
            <p className="font-heading text-xs font-bold text-white">
              Use RoadConnect as a Mobile App
            </p>
            {deferredPrompt ? (
              <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                Install for faster roadside access from your home screen.
              </p>
            ) : (
              <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[#94A3B8]">
                Tap <Share className="inline h-3 w-3 text-[#38BDF8]" /> then{' '}
                <span className="font-semibold text-white">Add to Home Screen</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="rounded-[6px] p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {deferredPrompt && (
        <div className="mt-2.5 flex justify-end">
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#056CB8] px-3.5 py-1.5 font-poppins text-[11px] font-semibold text-white transition hover:bg-[#045694]"
          >
            <Download className="h-3.5 w-3.5" />
            Install App
          </button>
        </div>
      )}
    </div>
  );
}
