import React, { useEffect, useState } from 'react';
import { Language } from '../types/logistics';
import { TmcoEmblem } from './TmcoEmblem';

interface StartupPreloaderProps {
  lang: Language;
  onComplete: () => void;
}

const MODULES = [
  {
    fa: 'اتصال به سامانه GPS و تله‌متری ناوگان تمکو',
    en: 'Connecting Fleet GPS & Telemetry Stream',
    pct: 25,
  },
  {
    fa: 'همگام‌سازی ظرفیت هاب‌ها و سکوهای بارگیری',
    en: 'Syncing Hub Capacities & Dock Grids',
    pct: 55,
  },
  {
    fa: 'دریافت لایه‌های جوی، ترافیکی و نقاط مسیر',
    en: 'Fetching Weather, Road & Route POI Layers',
    pct: 82,
  },
  {
    fa: 'راه‌اندازی موتور تحلیل و گزارش‌ساز Cloudflare AI',
    en: 'Initializing Cloudflare AI Operations Engine',
    pct: 100,
  },
];

export const StartupPreloader: React.FC<StartupPreloaderProps> = ({ lang, onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIndex(1), 320);
    const t2 = window.setTimeout(() => setStepIndex(2), 680);
    const t3 = window.setTimeout(() => setStepIndex(3), 1040);
    const t4 = window.setTimeout(() => setFading(true), 1600);
    const t5 = window.setTimeout(() => onComplete(), 1900);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [onComplete]);

  const current = MODULES[stepIndex];

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B12] text-slate-100 px-6 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-md border border-slate-800 bg-[#0D1320] rounded-xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <TmcoEmblem size={52} />
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-white">
              {lang === 'fa' ? 'TMCO | مرکز فرماندهی تمکو' : 'TMCO Command OS'}
            </div>
            <div className="text-xs text-amber-400/90 mt-0.5">
              {lang === 'fa'
                ? 'شرکت مدیریت تأمین لجستیک نوین ایده پارس · هلدینگ فاخر'
                : 'Fakher Holding · Road-Freight & Fleet Supply'}
            </div>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">{current[lang]}</span>
            <span className="font-mono-tabular text-cyan-400 font-semibold">{current.pct}%</span>
          </div>
          <div className="h-2 w-full bg-slate-800/90 rounded-sm overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-cyan-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${current.pct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          {MODULES.map((mod, idx) => {
            const done = idx < stepIndex;
            const active = idx === stepIndex;
            return (
              <div
                key={mod.en}
                className={`flex items-center justify-between text-xs ${
                  done
                    ? 'text-emerald-400'
                    : active
                    ? 'text-slate-100 font-medium'
                    : 'text-slate-500'
                }`}
              >
                <span className="truncate">{mod[lang]}</span>
                <span className="font-mono-tabular shrink-0 ms-3">
                  {done ? (lang === 'fa' ? 'تأیید' : 'OK') : active ? '...' : '—'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onComplete}
            className="text-xs text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
          >
            {lang === 'fa' ? 'ورود سریع به میز کار' : 'Skip to Command Desk'}
          </button>
        </div>
      </div>
    </div>
  );
};
