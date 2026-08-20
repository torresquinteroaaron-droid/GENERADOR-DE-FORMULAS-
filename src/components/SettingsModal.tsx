import React from 'react';
import { ViewerSettings } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { 
  Sliders, 
  X, 
  Sun, 
  Moon, 
  Sparkles, 
  Scissors, 
  Globe,
  Check
} from 'lucide-react';

interface SettingsModalProps {
  settings: ViewerSettings;
  onUpdateSettings: (newSettings: Partial<ViewerSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const { t, lang, setLanguage, formatNumber } = useI18n();

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
    >
      <div
        id="settings-modal-card"
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-100">{t('settings.title')}</h3>
              <p className="text-[11px] sm:text-xs text-slate-400">{t('settings.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 sm:space-y-5 text-xs">
          {/* Language Selector */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>{t('settings.language')}</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('es')}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  lang === 'es'
                    ? 'bg-cyan-950/50 border-cyan-400 text-cyan-300 font-bold shadow-md shadow-cyan-500/10'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">🇪🇸</span>
                  <div className="text-left">
                    <span className="block text-xs font-bold text-slate-100">Español</span>
                    <span className="block text-[10px] text-slate-500">España / Latinoamérica</span>
                  </div>
                </div>
                {lang === 'es' && <Check className="w-4 h-4 text-cyan-400" />}
              </button>

              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  lang === 'en'
                    ? 'bg-cyan-950/50 border-cyan-400 text-cyan-300 font-bold shadow-md shadow-cyan-500/10'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">🇺🇸</span>
                  <div className="text-left">
                    <span className="block text-xs font-bold text-slate-100">English</span>
                    <span className="block text-[10px] text-slate-500">International</span>
                  </div>
                </div>
                {lang === 'en' && <Check className="w-4 h-4 text-cyan-400" />}
              </button>
            </div>
          </div>

          {/* Visual Theme */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-300 block">{t('settings.theme')}</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'dark', label: t('settings.themes.dark'), icon: Moon },
                { id: 'light', label: t('settings.themes.light'), icon: Sun },
                { id: 'academic', label: t('settings.themes.academic'), icon: Sparkles },
              ].map((th) => {
                const Icon = th.icon;
                return (
                  <button
                    key={th.id}
                    onClick={() => onUpdateSettings({ theme: th.id as any })}
                    className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                      settings.theme === th.id
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-300 font-bold'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{th.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scale Sliders */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3.5">
            <span className="font-bold text-slate-300 block">{t('settings.geometricScale')}</span>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>{t('settings.atomScale')}:</span>
                <span className="font-mono text-cyan-400">{formatNumber(settings.atomScale, 2)}x</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="2.0"
                step="0.05"
                value={settings.atomScale}
                onChange={(e) => onUpdateSettings({ atomScale: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>{t('settings.bondScale')}:</span>
                <span className="font-mono text-cyan-400">{formatNumber(settings.bondScale, 2)}x</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="2.5"
                step="0.05"
                value={settings.bondScale}
                onChange={(e) => onUpdateSettings({ bondScale: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Auto Rotation & Vibration */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3.5">
            <span className="font-bold text-slate-300 block">{t('settings.dynamicsTitle')}</span>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>{t('settings.spinSpeed')}:</span>
                <span className="font-mono text-indigo-400">{formatNumber(settings.rotateSpeed, 1)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="3.0"
                step="0.1"
                value={settings.rotateSpeed}
                onChange={(e) => onUpdateSettings({ rotateSpeed: parseFloat(e.target.value) })}
                className="w-full accent-indigo-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>{t('settings.vibrationAmp')}:</span>
                <span className="font-mono text-rose-400">{formatNumber(settings.vibrationAmplitude, 2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.1"
                value={settings.vibrationAmplitude}
                onChange={(e) => onUpdateSettings({ vibrationAmplitude: parseFloat(e.target.value) })}
                className="w-full accent-rose-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Slicing Cross Section Plane */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-amber-400" /> {t('settings.crossSection')}
              </span>
              <button
                onClick={() => onUpdateSettings({ clippingPlane: !settings.clippingPlane })}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  settings.clippingPlane ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.clippingPlane ? (lang === 'es' ? 'Activado' : 'Enabled') : (lang === 'es' ? 'Desactivado' : 'Disabled')}
              </button>
            </div>

            {settings.clippingPlane && (
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>{t('settings.clippingDistance')}:</span>
                  <span className="font-mono text-amber-400">{formatNumber(settings.clippingDistance, 2)} Å</span>
                </div>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.2"
                  value={settings.clippingDistance}
                  onChange={(e) => onUpdateSettings({ clippingDistance: parseFloat(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md active:scale-95"
          >
            {t('settings.applyClose')}
          </button>
        </div>
      </div>
    </div>
  );
};
