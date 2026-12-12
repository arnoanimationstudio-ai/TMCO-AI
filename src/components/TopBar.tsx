import React from 'react';
import { Columns2, Globe, Moon, Square, Sun, UserCheck } from 'lucide-react';
import { Language, ThemeMode, WindowId } from '../types/logistics';
import { WINDOW_META } from '../i18n/translations';
import { TmcoEmblem } from './TmcoEmblem';

interface TopBarProps {
  lang: Language;
  theme: ThemeMode;
  activeWindow: WindowId;
  splitMode: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onToggleSplit: () => void;
  onOpenProfile: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  theme,
  activeWindow,
  splitMode,
  onToggleLang,
  onToggleTheme,
  onToggleSplit,
  onOpenProfile,
}) => {
  const meta = WINDOW_META[activeWindow];

  return (
    <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D1320] px-4 flex items-center justify-between gap-4">
      {/* Brand Zone */}
      <div className="flex items-center gap-2.5 min-w-0">
        <TmcoEmblem size={30} className="shrink-0" />
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
            <span className="sm:hidden">{lang === 'fa' ? 'تمکو' : 'TMCO'}</span>
            <span className="hidden sm:inline">
              {lang === 'fa' ? 'تمکو · هلدینگ فاخر' : 'TMCO · Fakher Holding'}
            </span>
          </span>
          <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="hidden md:inline text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
            {meta.fullTitle[lang]}
          </span>
        </div>
      </div>

      {/* Operational Controls Zone */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSplit}
          aria-pressed={splitMode}
          aria-label={lang === 'fa' ? 'تغییر حالت دو پنجره‌ای' : 'Toggle Split Workspace'}
          className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            splitMode
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-700 dark:text-cyan-300'
              : 'bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          }`}
        >
          {splitMode ? <Columns2 className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">
            {splitMode
              ? lang === 'fa'
                ? 'نمای دوقلو فعال'
                : 'Split View'
              : lang === 'fa'
              ? 'تک‌پنجره‌ای'
              : 'Single View'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span className="font-mono-tabular font-semibold">{lang === 'fa' ? 'FA → EN' : 'EN → FA'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark'
              ? lang === 'fa'
                ? 'تغییر به حالت روز'
                : 'Switch to Daylight Mode'
              : lang === 'fa'
              ? 'تغییر به حالت شب'
              : 'Switch to Night Command Mode'
          }
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-slate-700" />
          )}
          <span className="hidden sm:inline">
            {theme === 'dark'
              ? lang === 'fa'
                ? 'شب'
                : 'Night'
              : lang === 'fa'
              ? 'روز'
              : 'Day'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label={lang === 'fa' ? 'پروفایل اپراتور و دسترسی‌ها' : 'Operator Profile & RBAC'}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">
            {lang === 'fa' ? 'آرش کیانی · سرپرست عملیات' : 'A. Kiani · Ops Lead'}
          </span>
        </button>
      </div>
    </header>
  );
};
