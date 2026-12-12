import React, { useMemo, useState } from 'react';
import { CheckCircle2, Package, Route, Sparkles, Truck, User } from 'lucide-react';
import {
  CargoLoad,
  Corridor,
  Driver,
  Language,
  LogisticsHub,
  Vehicle,
} from '../../types/logistics';
import { evaluateDispatchCandidates } from '../../utils/dispatchEngine';
import { getVehicleTypeLabel } from '../../i18n/translations';

interface SmartDispatchWindowProps {
  lang: Language;
  cargoLoads: CargoLoad[];
  vehicles: Vehicle[];
  drivers: Driver[];
  corridors: Corridor[];
  hubs: LogisticsHub[];
  onConfirmDispatch: (payload: {
    cargoId: string;
    vehicleId: string;
    driverId: string;
    corridorId: string;
  }) => void;
}

export const SmartDispatchWindow: React.FC<SmartDispatchWindowProps> = ({
  lang,
  cargoLoads,
  vehicles,
  drivers,
  corridors,
  hubs,
  onConfirmDispatch,
}) => {
  const pendingLoads = cargoLoads.filter((c) => c.status === 'pending');
  const dispatchedLoads = cargoLoads.filter((c) => c.status === 'dispatched');

  const [selectedCargoId, setSelectedCargoId] = useState<string>(
    pendingLoads[0]?.id ?? cargoLoads[0]?.id ?? ''
  );

  const selectedCargo =
    pendingLoads.find((c) => c.id === selectedCargoId) ?? pendingLoads[0] ?? null;

  const recommendations = useMemo(() => {
    if (!selectedCargo) return [];
    return evaluateDispatchCandidates(
      selectedCargo,
      vehicles,
      drivers,
      corridors,
      hubs
    );
  }, [selectedCargo, vehicles, drivers, corridors, hubs]);

  const topRec = recommendations[0] ?? null;
  const [selectedCandidateIdx, setSelectedCandidateIdx] = useState(0);
  const activeCandidate = recommendations[selectedCandidateIdx] ?? topRec;

  const handleDispatch = () => {
    if (!selectedCargo || !activeCandidate) return;
    onConfirmDispatch({
      cargoId: selectedCargo.id,
      vehicleId: activeCandidate.vehicle.id,
      driverId: activeCandidate.driver.id,
      corridorId: activeCandidate.corridor.id,
    });
    setSelectedCandidateIdx(0);
  };

  return (
    <div className="h-full overflow-y-auto space-y-4 pe-1">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left Column: Pending Cargo Loads */}
        <section className="xl:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {lang === 'fa' ? 'صف بارهای آماده اعزام' : 'Pending Cargo Loads'}
            </h2>
            <span className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
              {pendingLoads.length} {lang === 'fa' ? 'محموله' : 'Pending'}
            </span>
          </div>

          {pendingLoads.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {lang === 'fa'
                ? 'تمامی محموله‌های صف انتظار با موفقیت دیسپچ و صادر شدند.'
                : 'All queued cargo loads have been dispatched.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingLoads.map((cargo) => {
                const origin = hubs.find((h) => h.id === cargo.originHubId);
                const dest = hubs.find((h) => h.id === cargo.destinationHubId);
                const isSelected = selectedCargo?.id === cargo.id;
                return (
                  <button
                    key={cargo.id}
                    type="button"
                    onClick={() => {
                      setSelectedCargoId(cargo.id);
                      setSelectedCandidateIdx(0);
                    }}
                    className={`w-full text-start p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/60'
                        : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="tabular-nums font-semibold text-cyan-700 dark:text-cyan-400">
                        {cargo.referenceCode}
                      </span>
                      <span
                        className={`font-semibold ${
                          cargo.priority === 'critical'
                            ? 'text-rose-600 dark:text-rose-400'
                            : cargo.priority === 'high'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {cargo.deadlineText[lang]}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                      {cargo.title[lang]}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span>
                        {origin?.city[lang]} → {dest?.city[lang]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {cargo.weightTons}T ({cargo.pallets} {lang === 'fa' ? 'پالت' : 'plt'})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getVehicleTypeLabel(cargo.requiredVehicleType, lang)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {dispatchedLoads.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {lang === 'fa'
                  ? `محموله‌های اعزام‌شده در این نشست (${dispatchedLoads.length})`
                  : `Dispatched This Session (${dispatchedLoads.length})`}
              </div>
              {dispatchedLoads.map((d) => (
                <div
                  key={d.id}
                  className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {d.referenceCode} · {d.title[lang]}
                  </span>
                  <span className="tabular-nums text-emerald-700 dark:text-emerald-300 shrink-0">
                    {d.waybillNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Cross-Panel Smart Recommendation Engine */}
        <section className="xl:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              {lang === 'fa'
                ? 'موتور تطبیق هوشمند ناوگان، راننده، مسیر و سکوی مقصد'
                : 'Cross-Panel Smart Dispatch Recommendation Engine'}
            </h2>
            {activeCandidate && (
              <span className="tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {activeCandidate.score}% {lang === 'fa' ? 'تطابق بهینه' : 'Optimal Match'}
              </span>
            )}
          </div>

          {!selectedCargo || !activeCandidate ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'یک محموله را از ستون مقابل انتخاب کنید تا پیشنهاد هوشمند نمایش داده شود.'
                : 'Select a pending cargo load to compute optimal fleet & route assignments.'}
            </div>
          ) : (
            <>
              {/* Best Recommended Option Highlight */}
              <div className="p-4 rounded-xl bg-cyan-500/8 border border-cyan-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-800 dark:text-cyan-300">
                    {selectedCandidateIdx === 0
                      ? lang === 'fa'
                        ? 'پیشنهاد هوشمند سیستم (بهینه‌ترین ترکیب)'
                        : 'System Smart Recommendation (Best Match)'
                      : lang === 'fa'
                      ? 'گزینه جایگزین انتخاب‌شده'
                      : 'Selected Alternative Option'}
                  </span>
                  <span className="tabular-nums text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {activeCandidate.score}% {lang === 'fa' ? 'امتیاز تطبیق' : 'Match Score'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
                      <Truck className="w-3.5 h-3.5 text-amber-500" />
                      <span>{lang === 'fa' ? 'خودروی منتخب' : 'Vehicle'}</span>
                    </div>
                    <div className="tabular-nums font-bold text-slate-900 dark:text-white">
                      {activeCandidate.vehicle.code}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {lang === 'fa'
                        ? activeCandidate.vehicle.plateFa
                        : activeCandidate.vehicle.plateEn}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
                      <User className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{lang === 'fa' ? 'راننده آماده اعزام' : 'Driver'}</span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {activeCandidate.driver.name[lang]}
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {activeCandidate.driver.remainingDriveHours}h{' '}
                      {lang === 'fa' ? 'ساعت مجاز' : 'HOS left'}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
                      <Route className="w-3.5 h-3.5 text-cyan-500" />
                      <span>{lang === 'fa' ? 'مسیر و سکوی مقصد' : 'Route & Dest Dock'}</span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {activeCandidate.corridor.name[lang]}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {activeCandidate.destinationHub.emptyDocks}{' '}
                      {lang === 'fa' ? 'سکوی تخلیه خالی' : 'empty docks'}
                    </div>
                  </div>
                </div>

                {/* Why this match was selected */}
                <div className="space-y-1 pt-1">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'fa' ? 'دلایل انتخاب هوشمند سیستم:' : 'Why this option scored highest:'}
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {(lang === 'fa' ? activeCandidate.reasonsFa : activeCandidate.reasonsEn).map(
                      (reason) => (
                        <li key={reason} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{reason}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'fa'
                      ? 'با تأیید اعزام، بارنامه الکترونیک صادر و وضعیت ناوگان، راننده و سکو همزمان به‌روز می‌شود.'
                      : 'Confirming issues an e-Waybill and updates live fleet, driver & hub dock counts.'}
                  </span>
                  <button
                    type="button"
                    disabled={!activeCandidate.isEligible}
                    onClick={handleDispatch}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 transition-colors cursor-pointer"
                  >
                    {lang === 'fa' ? 'تأیید و صدور دستور اعزام' : 'Confirm & Dispatch'}
                  </button>
                </div>
              </div>

              {/* Alternative Evaluated Candidates */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'سایر ترکیب‌های ارزیابی‌شده:' : 'Other Evaluated Combinations:'}
                </div>
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {recommendations.slice(0, 6).map((rec, idx) => (
                    <button
                      key={`${rec.vehicle.id}-${rec.driver.id}-${rec.corridor.id}`}
                      type="button"
                      onClick={() => setSelectedCandidateIdx(idx)}
                      className={`w-full text-start px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        selectedCandidateIdx === idx
                          ? 'bg-slate-100 dark:bg-slate-800 border-cyan-500/50'
                          : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                          {rec.vehicle.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {rec.driver.name[lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {rec.corridor.name[lang]}
                        </span>
                      </div>
                      <span
                        className={`font-mono-tabular font-semibold shrink-0 ${
                          rec.isEligible
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {rec.score}% {!rec.isEligible && (lang === 'fa' ? '(غیرمجاز)' : '(Blocked)')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
