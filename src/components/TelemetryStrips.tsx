import React from 'react';
import { AlertTriangle, Building2, Truck, Users } from 'lucide-react';
import { Corridor, Language, SupportTicket, TelemetrySummary, WindowId } from '../types/logistics';

interface TopTelemetryBarProps {
  lang: Language;
  summary: TelemetrySummary;
  onNavigateWindow: (id: WindowId) => void;
}

export const TopTelemetryBar: React.FC<TopTelemetryBarProps> = ({
  lang,
  summary,
  onNavigateWindow,
}) => {
  const readyAndTransit = summary.emptyReadyVehicles + summary.inTransitVehicles;
  const activeDrivers = summary.onRouteDrivers + summary.standbyDrivers;

  return (
    <div
      data-testid="top-telemetry-bar"
      className="shrink-0 border-b border-slate-200 dark:border-slate-800/90 bg-slate-100/70 dark:bg-[#0B101B] px-4 py-2 grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {/* Bar 1: Fleet Availability */}
      <button
        type="button"
        onClick={() => onNavigateWindow('telemetry')}
        className="text-start flex flex-col gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Truck className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            {lang === 'fa' ? 'آماده‌به‌کاری ناوگان' : 'Fleet Availability'}
          </span>
          <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
            {readyAndTransit}/{summary.totalVehicles} · {summary.fleetAvailabilityPct}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
          <div
            className="h-full bg-cyan-500 transition-all duration-300"
            style={{ width: `${summary.fleetAvailabilityPct}%` }}
          />
        </div>
      </button>

      {/* Bar 2: Active Drivers */}
      <button
        type="button"
        onClick={() => onNavigateWindow('telemetry')}
        className="text-start flex flex-col gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {lang === 'fa' ? 'رانندگان فعال و آماده‌باش' : 'Active Drivers'}
          </span>
          <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
            {activeDrivers}/{summary.totalDrivers} · {summary.activeDriversPct}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${summary.activeDriversPct}%` }}
          />
        </div>
      </button>

      {/* Bar 3: Hub Occupancy */}
      <button
        type="button"
        onClick={() => onNavigateWindow('telemetry')}
        className="text-start flex flex-col gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {lang === 'fa' ? 'اشغال هاب‌ها و سکوها' : 'Hub Occupancy'}
          </span>
          <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
            {summary.hubOccupancyPct}% · {summary.emptyDocks}{' '}
            {lang === 'fa' ? 'سکوی خالی' : 'Free Docks'}
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${summary.hubOccupancyPct}%` }}
          />
        </div>
      </button>

      {/* Bar 4: Active Weather / Road Alerts */}
      <button
        type="button"
        onClick={() => onNavigateWindow('weather-route')}
        className="text-start flex flex-col gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-rose-500/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            {lang === 'fa' ? 'هشدارهای جوی و جاده‌ای' : 'Weather & Road Alerts'}
          </span>
          <span className="tabular-nums font-semibold text-rose-600 dark:text-rose-400">
            {summary.activeAlertsCount}{' '}
            {lang === 'fa'
              ? `(${summary.severeAlertsCount} سطح بالا)`
              : `(${summary.severeAlertsCount} High)`}
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
          <div
            className="h-full bg-rose-500 transition-all duration-300"
            style={{ width: `${Math.min(100, summary.activeAlertsCount * 14)}%` }}
          />
        </div>
      </button>
    </div>
  );
};

interface BottomTickerBarProps {
  lang: Language;
  corridors: Corridor[];
  tickets: SupportTicket[];
  summary: TelemetrySummary;
}

export const BottomTickerBar: React.FC<BottomTickerBarProps> = ({
  lang,
  corridors,
  tickets,
  summary,
}) => {
  const tickerItems: string[] = [];

  for (const corridor of corridors) {
    for (const alert of corridor.alerts) {
      tickerItems.push(
        `${corridor.name[lang]} · ${alert.segment[lang]}: ${alert.description[lang]}`
      );
    }
  }

  for (const ticket of tickets.filter((t) => t.status !== 'resolved')) {
    tickerItems.push(
      `${ticket.code} (${ticket.vehicleCode}) · ${ticket.title[lang]}`
    );
  }

  const joinedText = tickerItems.join('   ◆   ');

  return (
    <footer
      data-testid="bottom-telemetry-bar"
      className="h-9 shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] px-4 flex items-center justify-between gap-4 text-xs"
    >
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
          {lang === 'fa' ? 'نوار هشدار عملیات' : 'Operations Alert Ticker'}
        </span>
        <span className="hidden sm:inline text-slate-400 dark:text-slate-600">|</span>
        <span className="hidden sm:inline tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
          {lang === 'fa'
            ? `آماده اعزام: ${summary.emptyReadyVehicles} خودرو · سکوهای خالی: ${summary.emptyDocks}`
            : `Ready Fleet: ${summary.emptyReadyVehicles} · Open Docks: ${summary.emptyDocks}`}
        </span>
      </div>

      {/* Scrolling Ticker */}
      <div className="ticker-container flex-1 overflow-hidden relative whitespace-nowrap">
        <div
          className={`inline-flex items-center gap-8 text-slate-700 dark:text-slate-300 ${
            lang === 'fa' ? 'animate-ticker-rtl' : 'animate-ticker-ltr'
          }`}
        >
          <span>{joinedText}</span>
          <span aria-hidden="true">{joinedText}</span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-2 shrink-0 font-mono-tabular text-slate-500 dark:text-slate-400 whitespace-nowrap">
        <span>TMCO OS</span>
        <span aria-hidden="true">·</span>
        <span>{lang === 'fa' ? 'هلدینگ فاخر' : 'Fakher Holding'}</span>
      </div>
    </footer>
  );
};
