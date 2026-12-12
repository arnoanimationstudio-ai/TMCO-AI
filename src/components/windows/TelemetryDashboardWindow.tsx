import React, { useState } from 'react';
import { Activity, Building2, Route, Truck, Users } from 'lucide-react';
import {
  Corridor,
  Driver,
  Language,
  LogisticsHub,
  TelemetrySummary,
  Vehicle,
  VehicleStatus,
  VehicleType,
} from '../../types/logistics';
import {
  getDriverStatusLabel,
  getVehicleStatusLabel,
  getVehicleTypeLabel,
} from '../../i18n/translations';

interface TelemetryDashboardWindowProps {
  lang: Language;
  vehicles: Vehicle[];
  drivers: Driver[];
  hubs: LogisticsHub[];
  corridors: Corridor[];
  summary: TelemetrySummary;
}

const VEHICLE_TYPES: VehicleType[] = ['tent_trailer', 'double_truck', 'box_van', 'reefer'];

export const TelemetryDashboardWindow: React.FC<TelemetryDashboardWindowProps> = ({
  lang,
  vehicles,
  drivers,
  hubs,
  corridors,
  summary,
}) => {
  const [fleetFilter, setFleetFilter] = useState<'all' | VehicleStatus>('all');
  const [selectedHubId, setSelectedHubId] = useState<string>(hubs[0]?.id ?? 'hub-tehran');

  const filteredVehicles =
    fleetFilter === 'all'
      ? vehicles
      : vehicles.filter((v) => v.status === fleetFilter);

  const selectedHub = hubs.find((h) => h.id === selectedHubId) ?? hubs[0];

  const statusColorClass = (status: VehicleStatus) => {
    switch (status) {
      case 'empty_ready':
        return 'text-emerald-700 dark:text-emerald-400';
      case 'in_transit':
        return 'text-cyan-700 dark:text-cyan-400';
      case 'reserved':
        return 'text-amber-700 dark:text-amber-400';
      case 'maintenance':
        return 'text-rose-700 dark:text-rose-400';
    }
  };

  return (
    <div className="h-full overflow-y-auto space-y-4 pe-1">
      {/* Section 1: Fleet & Driver Segmented Telemetry Bars */}
      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-4">
        {/* Fleet Status Breakdown */}
        <section className="2xl:col-span-2 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              {lang === 'fa' ? 'وضعیت لحظه‌ای ناوگان به تفکیک نوع' : 'Live Fleet Status & Vehicle Types'}
            </h2>
            <span className="tabular-nums text-xs font-semibold text-slate-600 dark:text-slate-400">
              {lang === 'fa' ? `کل ناوگان: ${summary.totalVehicles} دستگاه` : `Total: ${summary.totalVehicles} Units`}
            </span>
          </div>

          {/* Segmented Fleet Horizontal Bar */}
          <div className="space-y-2">
            <div className="h-3 w-full rounded-sm overflow-hidden flex bg-slate-100 dark:bg-slate-800">
              <div
                style={{ width: `${(summary.emptyReadyVehicles / summary.totalVehicles) * 100}%` }}
                className="bg-emerald-500"
                title={lang === 'fa' ? 'خالی و آماده اعزام' : 'Empty / Ready'}
              />
              <div
                style={{ width: `${(summary.inTransitVehicles / summary.totalVehicles) * 100}%` }}
                className="bg-cyan-500"
                title={lang === 'fa' ? 'در حال عملیات' : 'In Transit'}
              />
              <div
                style={{ width: `${(summary.reservedVehicles / summary.totalVehicles) * 100}%` }}
                className="bg-amber-500"
                title={lang === 'fa' ? 'رزرو' : 'Reserved'}
              />
              <div
                style={{ width: `${(summary.maintenanceVehicles / summary.totalVehicles) * 100}%` }}
                className="bg-rose-500"
                title={lang === 'fa' ? 'در تعمیرگاه' : 'Maintenance'}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {lang === 'fa' ? 'خالی و آماده اعزام' : 'Empty / Ready'}
                </div>
                <div className="tabular-nums text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {summary.emptyReadyVehicles}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {lang === 'fa' ? 'در حال عملیات' : 'In Transit'}
                </div>
                <div className="tabular-nums text-base font-bold text-cyan-600 dark:text-cyan-400">
                  {summary.inTransitVehicles}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {lang === 'fa' ? 'رزرو شده' : 'Reserved'}
                </div>
                <div className="tabular-nums text-base font-bold text-amber-600 dark:text-amber-400">
                  {summary.reservedVehicles}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {lang === 'fa' ? 'در تعمیرگاه' : 'Maintenance'}
                </div>
                <div className="tabular-nums text-base font-bold text-rose-600 dark:text-rose-400">
                  {summary.maintenanceVehicles}
                </div>
              </div>
            </div>
          </div>

          {/* Vehicle Type Breakdown Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            {VEHICLE_TYPES.map((vType) => {
              const subset = vehicles.filter((v) => v.type === vType);
              const readyCount = subset.filter((v) => v.status === 'empty_ready').length;
              const pct = subset.length > 0 ? Math.round((readyCount / subset.length) * 100) : 0;
              return (
                <div key={vType} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {getVehicleTypeLabel(vType, lang)}
                    </span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {readyCount}/{subset.length} {lang === 'fa' ? 'آماده' : 'Ready'}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all"
                      style={{ width: `${Math.max(12, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Drivers Readiness Panel */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {lang === 'fa' ? 'وضعیت رانندگان' : 'Drivers Status'}
            </h2>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {summary.totalDrivers} {lang === 'fa' ? 'نفر' : 'Total'}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300">
                  {getDriverStatusLabel('on_route', lang)}
                </span>
                <span className="tabular-nums font-semibold text-cyan-600 dark:text-cyan-400">
                  {summary.onRouteDrivers}
                </span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-cyan-500"
                  style={{ width: `${(summary.onRouteDrivers / summary.totalDrivers) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300">
                  {getDriverStatusLabel('standby', lang)}
                </span>
                <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                  {summary.standbyDrivers}
                </span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${(summary.standbyDrivers / summary.totalDrivers) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300">
                  {getDriverStatusLabel('mandatory_rest', lang)}
                </span>
                <span className="tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                  {summary.restDrivers}
                </span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-amber-500"
                  style={{ width: `${(summary.restDrivers / summary.totalDrivers) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 max-h-36 overflow-y-auto">
            {drivers.slice(0, 5).map((drv) => (
              <div
                key={drv.id}
                className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-slate-800/60 last:border-b-0"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {drv.name[lang]}
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400 shrink-0 ms-2">
                  {drv.remainingDriveHours}h · {getDriverStatusLabel(drv.status, lang)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Section 2: Active Corridors & Logistics Hubs + Dock Grid */}
      <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4">
        {/* Active Corridors */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Route className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {lang === 'fa' ? 'کریدورها و محورهای فعال کشوری' : 'Active Logistics Corridors'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa' ? 'میانگین پیشرفت مسیر' : 'Avg Trip Progress'}
            </span>
          </div>

          <div className="space-y-3">
            {corridors.map((cor) => (
              <div key={cor.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {cor.name[lang]}
                  </span>
                  <div className="flex items-center gap-2 tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    <span>
                      {cor.activeTripsCount} {lang === 'fa' ? 'سفر' : 'trips'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cor.distanceKm} km</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {cor.completionAvgPct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      cor.hasClosure
                        ? 'bg-rose-500'
                        : cor.weatherSeverity === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-cyan-500'
                    }`}
                    style={{ width: `${cor.completionAvgPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hubs & Loading Docks Grid */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {lang === 'fa' ? 'ظرفیت هاب‌ها و شبکه سکوهای بارگیری' : 'Hub Capacities & Loading Docks'}
            </h2>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {summary.occupiedDocks}/{summary.totalDocks} {lang === 'fa' ? 'سکو پر' : 'Occupied'}
            </span>
          </div>

          <div className="space-y-2.5">
            {hubs.map((hub) => {
              const occPct = Math.round((hub.occupiedPallets / hub.capacityPallets) * 100);
              const isNearFull = occPct >= 85;
              const isSelected = hub.id === selectedHub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedHubId(hub.id)}
                  className={`w-full text-start p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-50 dark:bg-slate-800/70 border-amber-500/60'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {hub.name[lang]}
                    </span>
                    <span className="tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                      {occPct}% ({hub.occupiedPallets}/{hub.capacityPallets}{' '}
                      {lang === 'fa' ? 'پالت' : 'plt'})
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden mb-1.5">
                    <div
                      className={`h-full ${
                        isNearFull ? 'bg-rose-500' : occPct >= 65 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${occPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {hub.occupiedTons} / {hub.capacityTons} {lang === 'fa' ? 'تن' : 'T'}
                    </span>
                    <span>
                      {lang === 'fa'
                        ? `سکوهای پر: ${hub.occupiedDocks} · سکوهای خالی: ${hub.emptyDocks}`
                        : `Occupied Docks: ${hub.occupiedDocks} · Empty: ${hub.emptyDocks}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Visual Dock Bar Grid for Selected Hub */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fa'
                  ? `آرایه سکوهای ${selectedHub.city.fa}`
                  : `${selectedHub.city.en} Dock Bay Grid`}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'سبز: خالی · کهربایی: در حال بارگیری/تخلیه' : 'Green: Empty · Amber: Occupied'}
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {selectedHub.docks.map((dock) => (
                <div
                  key={dock.id}
                  className={`px-1.5 py-1.5 rounded border text-center tabular-nums text-[11px] ${
                    dock.status === 'empty'
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/12 border-amber-500/40 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  <div className="font-semibold">{dock.code.split('-')[1]}</div>
                  <div className="text-[10px] truncate opacity-85">
                    {dock.vehicleCode ?? (lang === 'fa' ? 'خالی' : 'FREE')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Section 3: Filterable Live Fleet Roster Table */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            {lang === 'fa' ? 'لیست لحظه‌ای ناوگان و پلاک‌های عملیاتی' : 'Live Fleet Unit Roster'}
          </h2>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(['all', 'empty_ready', 'in_transit', 'reserved', 'maintenance'] as const).map(
              (statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setFleetFilter(statusKey)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    fleetFilter === statusKey
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {statusKey === 'all'
                    ? lang === 'fa'
                      ? 'همه'
                      : 'All'
                    : getVehicleStatusLabel(statusKey, lang)}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'کد ناوگان' : 'Unit'}</th>
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'پلاک انتظامی' : 'Plate'}</th>
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'مدل و نوع' : 'Model & Type'}</th>
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'موقعیت هاب' : 'Current Hub'}</th>
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'ظرفیت' : 'Capacity'}</th>
                <th className="py-2 px-2 text-start font-medium">{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredVehicles.map((v) => {
                const hub = hubs.find((h) => h.id === v.currentHubId);
                return (
                  <tr
                    key={v.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-2 px-2 font-mono-tabular font-semibold text-slate-900 dark:text-white">
                      {v.code}
                    </td>
                    <td className="py-2 px-2 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {lang === 'fa' ? v.plateFa : v.plateEn}
                    </td>
                    <td className="py-2 px-2 text-slate-700 dark:text-slate-200">
                      {v.model[lang]} ·{' '}
                      <span className="text-slate-500 dark:text-slate-400">
                        {getVehicleTypeLabel(v.type, lang)}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-slate-600 dark:text-slate-300">
                      {hub?.city[lang]}
                    </td>
                    <td className="py-2 px-2 font-mono-tabular text-slate-700 dark:text-slate-300">
                      {v.capacityTons} {lang === 'fa' ? 'تن' : 'T'}
                    </td>
                    <td className={`py-2 px-2 font-semibold ${statusColorClass(v.status)}`}>
                      {getVehicleStatusLabel(v.status, lang)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
