import React from 'react';
import {
  Activity,
  Bot,
  CloudLightning,
  Columns2,
  FileCheck2,
  LifeBuoy,
  Pin,
  Route,
  ShieldCheck,
} from 'lucide-react';
import { Language, WindowId } from '../types/logistics';
import { WINDOW_META } from '../i18n/translations';

interface WindowDockProps {
  lang: Language;
  activeWindow: WindowId;
  secondaryWindow: WindowId;
  splitMode: boolean;
  pinnedWindows: WindowId[];
  onSelectWindow: (id: WindowId) => void;
  onSelectSecondary: (id: WindowId) => void;
  onTogglePin: (id: WindowId) => void;
}

const WINDOW_ORDER: WindowId[] = [
  'ai-assistant',
  'telemetry',
  'weather-route',
  'smart-dispatch',
  'maintenance-waybill',
  'support-desk',
  'profile-rbac',
];

function getWindowIcon(id: WindowId) {
  switch (id) {
    case 'ai-assistant':
      return Bot;
    case 'telemetry':
      return Activity;
    case 'weather-route':
      return CloudLightning;
    case 'smart-dispatch':
      return Route;
    case 'maintenance-waybill':
      return FileCheck2;
    case 'support-desk':
      return LifeBuoy;
    case 'profile-rbac':
      return ShieldCheck;
  }
}

export const WindowDock: React.FC<WindowDockProps> = ({
  lang,
  activeWindow,
  secondaryWindow,
  splitMode,
  pinnedWindows,
  onSelectWindow,
  onSelectSecondary,
  onTogglePin,
}) => {
  // Put pinned windows first, keeping logical order otherwise
  const ordered = [
    ...WINDOW_ORDER.filter((id) => pinnedWindows.includes(id)),
    ...WINDOW_ORDER.filter((id) => !pinnedWindows.includes(id)),
  ];

  return (
    <nav
      aria-label={lang === 'fa' ? 'داک پنجره‌های عملیاتی' : 'Operational Windows Dock'}
      className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-e border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D1320] p-2.5 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto"
    >
      <div className="hidden lg:flex items-center justify-between px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>{lang === 'fa' ? 'پنجره‌های میز فرمان' : 'Command Windows'}</span>
        <span className="font-mono-tabular">{WINDOW_ORDER.length}</span>
      </div>

      {ordered.map((id, index) => {
        const Icon = getWindowIcon(id);
        const isPrimary = activeWindow === id;
        const isSecondary = splitMode && secondaryWindow === id;
        const isPinned = pinnedWindows.includes(id);
        const meta = WINDOW_META[id];

        return (
          <div
            key={id}
            className={`group flex items-center justify-between gap-1 rounded-lg border transition-colors shrink-0 lg:shrink ${
              isPrimary
                ? 'bg-amber-500/12 border-amber-500/45 text-amber-800 dark:text-amber-300'
                : isSecondary
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-800 dark:text-cyan-300'
                : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectWindow(id)}
              aria-current={isPrimary ? 'page' : undefined}
              className="flex-1 flex items-center gap-2.5 px-2.5 py-2 text-start min-w-0 cursor-pointer"
            >
              <Icon className="w-4 h-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate whitespace-nowrap">
                  {meta.shortTitle[lang]}
                </div>
                <div className="hidden lg:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isPrimary
                    ? lang === 'fa'
                      ? 'پنجره اصلی فعال'
                      : 'Active Primary'
                    : isSecondary
                    ? lang === 'fa'
                      ? 'پنجره دوقلو'
                      : 'Split Pane'
                    : `0${index + 1}. ${meta.shortTitle[lang]}`}
                </div>
              </div>
            </button>

            {/* Quick Pin & Split Actions (Desktop) */}
            <div className="hidden lg:flex items-center gap-0.5 pe-1.5">
              {splitMode && !isPrimary && (
                <button
                  type="button"
                  onClick={() => onSelectSecondary(id)}
                  title={lang === 'fa' ? 'باز کردن در پنجره دوم' : 'Open in Split Pane'}
                  aria-label={`${lang === 'fa' ? 'نمایش در پنجره دوم:' : 'Open in split pane:'} ${meta.shortTitle[lang]}`}
                  className={`p-1 rounded hover:bg-cyan-500/20 transition-colors cursor-pointer ${
                    isSecondary ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onTogglePin(id)}
                title={lang === 'fa' ? 'سنجاق کردن پنجره' : 'Pin window'}
                aria-label={`${lang === 'fa' ? 'سنجاق کردن' : 'Pin'} ${meta.shortTitle[lang]}`}
                className={`p-1 rounded hover:bg-amber-500/20 transition-colors cursor-pointer ${
                  isPinned ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 opacity-60 group-hover:opacity-100'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </nav>
  );
};
