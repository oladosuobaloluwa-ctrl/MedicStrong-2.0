import React, { useState } from 'react';
import { Download, Smartphone, Laptop, Share2, X, Check, ExternalLink, Globe } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const appUrl = 'https://ais-pre-j6x4rizwdnmd6gvgxemwua-541982272333.europe-west2.run.app';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleMainClick = () => {
    if (isInstallable) {
      install();
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleMainClick}
        title="Install MedicStrong for offline study on phone, tablet, or desktop"
        className={`flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] font-bold text-white transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'w-full min-h-[40px] px-3 py-2 text-xs' : 'min-h-[44px] px-4 py-2 text-xs md:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1120]/70 backdrop-blur-sm sm:p-4 animate-fadeIn">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-5 sm:p-6 shadow-2xl text-[#0F172A] dark:text-[#F1F5F9] max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#334155]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Install MedicStrong App</h3>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    Offline medical curriculum, files &amp; flashcards
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#1D4ED8] dark:text-[#60A5FA] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Direct App Link</span>
                </span>
                <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">PWA Ready</span>
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={appUrl}
                  className="w-full sm:flex-1 min-h-[44px] bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#394A40] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-[#F1F5F9] font-mono select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <a
                  href={appUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#EFF6FF] dark:bg-[#334155] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </a>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="p-3.5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] space-y-1.5">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  <h4 className="text-xs font-bold">Android (Chrome / Brave)</h4>
                </div>
                <ol className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-1 pl-5 list-decimal leading-relaxed">
                  <li>Open the direct link in Chrome on your phone.</li>
                  <li>Tap the menu dots (<strong>⋮</strong>) and choose <strong>Install app</strong>.</li>
                </ol>
              </div>

              <div className="p-3.5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] space-y-1.5">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" />
                  <h4 className="text-xs font-bold">iPhone &amp; iPad (Safari)</h4>
                </div>
                <ol className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-1 pl-5 list-decimal leading-relaxed">
                  <li>Open the link in Safari, tap <strong>Share</strong>, then tap <strong>Add to Home Screen</strong>.</li>
                </ol>
              </div>

              <div className="p-3.5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] space-y-1.5">
                <div className="flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-[#8C4A27] dark:text-[#FDBA74]" />
                  <h4 className="text-xs font-bold">Windows &amp; Mac</h4>
                </div>
                <ol className="text-xs text-[#475569] dark:text-[#94A3B8] space-y-1 pl-5 list-decimal leading-relaxed">
                  <li>Open in Chrome or Edge and click the <strong>Install</strong> icon in the address bar.</li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="mt-4 w-full min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
