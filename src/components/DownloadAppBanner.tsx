import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  Laptop,
  X,
  Check,
  Share2,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

const DIRECT_APP_URL = 'https://ais-pre-j6x4rizwdnmd6gvgxemwua-541982272333.europe-west2.run.app';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  isIOS: boolean;
  isAndroid: boolean;
  isInstallable: boolean;
  onNativeInstall: () => void;
}

export const InstallGuideModal: React.FC<GuideModalProps> = ({
  isOpen,
  onClose,
  isIOS,
  isAndroid,
  isInstallable,
  onNativeInstall
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DIRECT_APP_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1120]/70 backdrop-blur-xs sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-5 sm:p-6 shadow-2xl text-[#0F172A] dark:text-[#F1F5F9] max-h-[90dvh] overflow-y-auto space-y-4 pb-safe"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold leading-tight">
                Download MedicStrong App
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Install straight from this site — works offline, no app store needed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download guide"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isInstallable && (
          <button
            type="button"
            onClick={async () => {
              await onNativeInstall();
              onClose();
            }}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Install MedicStrong Now (1 Tap)</span>
          </button>
        )}

        {/* Step-by-step device instructions */}
        <div className="space-y-2.5">
          <div
            className={`p-3.5 rounded-2xl border space-y-1.5 ${
              isAndroid
                ? 'bg-[#EFF6FF] dark:bg-[#1E3A2C]/60 border-[#1D4ED8]'
                : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <h4 className="text-xs font-bold">Android Phone (Chrome)</h4>
              </div>
              {isAndroid && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#1D4ED8] text-white">
                  Your Device
                </span>
              )}
            </div>
            <ol className="text-xs text-[#3F4A41] dark:text-[#CBD5E1] space-y-1 pl-5 list-decimal leading-relaxed">
              <li>Open the app link in <strong>Chrome</strong>.</li>
              <li>Tap the three dots (<strong>⋮</strong>) at the top-right corner.</li>
              <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
              <li>Tap <strong>Install</strong> to place MedicStrong on your phone.</li>
            </ol>
          </div>

          <div
            className={`p-3.5 rounded-2xl border space-y-1.5 ${
              isIOS
                ? 'bg-[#FEF8EB] dark:bg-[#3B2A12]/50 border-[#B45309]'
                : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24]" />
                <h4 className="text-xs font-bold">iPhone &amp; iPad (Safari)</h4>
              </div>
              {isIOS && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#B45309] text-white">
                  Your Device
                </span>
              )}
            </div>
            <ol className="text-xs text-[#3F4A41] dark:text-[#CBD5E1] space-y-1 pl-5 list-decimal leading-relaxed">
              <li>Open the app link in <strong>Safari</strong>.</li>
              <li>Tap the <strong>Share</strong> icon at the bottom of the screen.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong> at the top-right corner.</li>
            </ol>
          </div>

          <div
            className={`p-3.5 rounded-2xl border space-y-1.5 ${
              !isAndroid && !isIOS
                ? 'bg-[#EFF6FF] dark:bg-[#1E3A2C]/60 border-[#1D4ED8]'
                : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-[#8C4A27] dark:text-[#FDBA74]" />
                <h4 className="text-xs font-bold">Laptop &amp; Desktop (Chrome / Edge)</h4>
              </div>
              {!isAndroid && !isIOS && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#1D4ED8] text-white">
                  Your Device
                </span>
              )}
            </div>
            <ol className="text-xs text-[#3F4A41] dark:text-[#CBD5E1] space-y-1 pl-5 list-decimal leading-relaxed">
              <li>Open the app link in <strong>Chrome</strong> or <strong>Edge</strong>.</li>
              <li>Click the <strong>Install</strong> icon inside the right side of the address bar.</li>
              <li>Click <strong>Install</strong> to open MedicStrong as its own desktop app.</li>
            </ol>
          </div>
        </div>

        {/* Direct app link copy/open */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] space-y-2">
          <div className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
            Direct App Link (for installing outside preview)
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              readOnly
              value={DIRECT_APP_URL}
              aria-label="Direct MedicStrong app link"
              className="w-full sm:flex-1 min-w-0 min-h-[44px] bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#394A40] rounded-xl px-3 py-2 text-xs text-[#0F172A] dark:text-[#F1F5F9] font-mono select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={DIRECT_APP_URL}
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-[#EFF6FF] dark:bg-[#334155] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open</span>
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-xl bg-[#1E293B] hover:bg-[#2C4739] text-white font-bold text-xs cursor-pointer transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};

interface BannerProps {
  variant?: 'dashboard' | 'compact';
}

export const DownloadAppBanner: React.FC<BannerProps> = ({ variant = 'dashboard' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically hide once the app is already installed in standalone mode
  if (isInstalled) {
    return null;
  }

  const handleAction = () => {
    if (isInstallable) {
      install();
    } else {
      setShowGuide(true);
    }
  };

  if (variant === 'compact') {
    return (
      <>
        <div className="p-3.5 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A2C]/60 border border-[#BFDBFE] dark:border-[#2E4D3D] flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                Download the App Here
              </div>
              <div className="text-[11px] text-[#3F594A] dark:text-[#B7D7C5] truncate">
                Install free on Android, iPhone, or PC
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAction}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
          >
            <span>{isInstallable ? 'Install' : 'How To'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <InstallGuideModal
          isOpen={showGuide}
          onClose={() => setShowGuide(false)}
          isIOS={isIOS}
          isAndroid={isAndroid}
          isInstallable={isInstallable}
          onNativeInstall={install}
        />
      </>
    );
  }

  return (
    <>
      <section className="rounded-3xl bg-[#EFF6FF] dark:bg-[#1B2C22] border border-[#C4DACB] dark:border-[#2E4D3D] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
              Download the MedicStrong App Right From This Site
            </h3>
            <p className="text-xs text-[#3F594A] dark:text-[#B7D7C5] leading-relaxed">
              Add it to your phone or computer home screen for one-tap offline study — no app store needed.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleAction}
            className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isInstallable ? 'Download Now' : 'How to Download'}</span>
          </button>
          {isInstallable && (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#C4DACB] dark:border-[#334155] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              Steps
            </button>
          )}
        </div>
      </section>

      <InstallGuideModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        isIOS={isIOS}
        isAndroid={isAndroid}
        isInstallable={isInstallable}
        onNativeInstall={install}
      />
    </>
  );
};
