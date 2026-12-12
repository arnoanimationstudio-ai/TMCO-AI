import React, { useState } from 'react';
import { CheckCircle2, FileCheck2, Fuel, ShieldAlert, Wrench } from 'lucide-react';
import { Corridor, Language, Vehicle, WaybillRecord } from '../../types/logistics';

interface MaintenanceWaybillWindowProps {
  lang: Language;
  vehicles: Vehicle[];
  waybills: WaybillRecord[];
  corridors: Corridor[];
  onToggleSealVerified: (waybillId: string) => void;
}

export const MaintenanceWaybillWindow: React.FC<MaintenanceWaybillWindowProps> = ({
  lang,
  vehicles,
  waybills,
  corridors,
  onToggleSealVerified,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'maintenance' | 'waybills'>('all');

  return (
    <div className="h-full overflow-y-auto space-y-4 pe-1">
      {/* Sub-view filter */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
          {(
            [
              { id: 'all', fa: 'نمای یکپارچه فنی و بارنامه', en: 'Combined Fleet & Waybill View' },
              { id: 'waybills', fa: 'بارنامه‌های الکترونیک و SLA', en: 'e-Waybills & OTD SLA' },
              { id: 'maintenance', fa: 'نگهداری پیش‌بینانه و سوخت', en: 'Predictive Maintenance & Fuel' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Electronic Waybill & OTD SLA Tracker */}
      {(activeTab === 'all' || activeTab === 'waybills') && (
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              {lang === 'fa'
                ? 'رهگیری بارنامه‌های الکترونیک، پلمب و تعهد تحویل (OTD SLA)'
                : 'Electronic Waybill, Seal Verification & OTD SLA Tracker'}
            </h2>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {waybills.length} {lang === 'fa' ? 'بارنامه فعال' : 'Active e-Waybills'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'شماره بارنامه' : 'Waybill #'}
                  </th>
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'محموله و مسیر' : 'Cargo & Corridor'}
                  </th>
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'خودرو / راننده' : 'Unit / Driver'}
                  </th>
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'وزن باسکول' : 'Verified Weight'}
                  </th>
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'مهلت تحویل (OTD)' : 'OTD SLA Timer'}
                  </th>
                  <th className="py-2 px-2 text-start font-medium">
                    {lang === 'fa' ? 'وضعیت پلمب' : 'Seal Verification'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {waybills.map((wb) => {
                  const corridor = corridors.find((c) => c.id === wb.corridorId);
                  return (
                    <tr
                      key={wb.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-2 tabular-nums font-bold text-cyan-700 dark:text-cyan-400 whitespace-nowrap">
                        {wb.waybillNumber}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {wb.cargoTitle[lang]}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {corridor?.name[lang]}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {wb.vehicleCode}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {wb.driverName[lang]}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 tabular-nums text-slate-700 dark:text-slate-300">
                        {wb.weightVerifiedKg.toLocaleString('en-US')} kg
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center justify-between gap-2 mb-1 tabular-nums">
                          <span
                            className={`font-semibold ${
                              wb.slaStatus === 'at_risk'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {wb.otdSlaRemainingHours}h {lang === 'fa' ? 'مانده' : 'left'}
                          </span>
                          <span className="text-slate-500">{wb.otdProgressPct}%</span>
                        </div>
                        <div className="h-1.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                          <div
                            className={`h-full ${
                              wb.slaStatus === 'at_risk' ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${wb.otdProgressPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <button
                          type="button"
                          onClick={() => onToggleSealVerified(wb.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            wb.sealVerified
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                          }`}
                        >
                          {wb.sealVerified ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          )}
                          <span className="tabular-nums">{wb.sealCode}</span>
                          <span>
                            {wb.sealVerified
                              ? lang === 'fa'
                                ? 'تأیید شده'
                                : 'Verified'
                              : lang === 'fa'
                              ? 'نیاز به تأیید'
                              : 'Verify Seal'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Predictive Maintenance & Fuel Variance */}
      {(activeTab === 'all' || activeTab === 'maintenance') && (
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {lang === 'fa'
                ? 'سلامت فنی ناوگان، کیلومتر سرویس و انحراف مصرف سوخت'
                : 'Predictive Maintenance, Brake/Tire Health & Fuel Variance'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {vehicles.map((v) => {
              const kmToService = v.nextServiceKm - v.odometerKm;
              const serviceDueSoon = kmToService <= 3000;
              const highFuelVar = v.fuelVariancePct >= 3.0;
              return (
                <div
                  key={v.id}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                        {v.code}
                      </span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{v.model[lang]}</span>
                    </div>
                    <span
                      className={`tabular-nums font-semibold ${
                        serviceDueSoon
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {kmToService <= 0
                        ? lang === 'fa'
                          ? 'سرویس معوق'
                          : 'Overdue'
                        : `${kmToService.toLocaleString('en-US')} km`}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span className="text-slate-500 dark:text-slate-400">
                          {lang === 'fa' ? 'سلامت تایرها' : 'Tire Health'}
                        </span>
                        <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {v.tireHealthPct}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                        <div
                          className={`h-full ${
                            v.tireHealthPct < 65 ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${v.tireHealthPct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span className="text-slate-500 dark:text-slate-400">
                          {lang === 'fa' ? 'سلامت سیستم ترمز' : 'Brake Health'}
                        </span>
                        <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {v.brakeHealthPct}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                        <div
                          className={`h-full ${
                            v.brakeHealthPct < 65 ? 'bg-rose-500' : 'bg-cyan-500'
                          }`}
                          style={{ width: `${v.brakeHealthPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">
                      ODO: {v.odometerKm.toLocaleString('en-US')} km
                    </span>
                    <span
                      className={`flex items-center gap-1 font-semibold ${
                        highFuelVar
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      <Fuel className="w-3 h-3" />
                      {v.fuelVariancePct > 0 ? `+${v.fuelVariancePct}%` : `${v.fuelVariancePct}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
