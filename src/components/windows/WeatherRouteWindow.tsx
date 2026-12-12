import React, { useState } from 'react';
import {
  AlertTriangle,
  CloudRain,
  Coffee,
  Construction,
  Eye,
  Fuel,
  MapPin,
  Scale,
  Thermometer,
  Wind,
} from 'lucide-react';
import { Corridor, Language, RoutePoi } from '../../types/logistics';

interface WeatherRouteWindowProps {
  lang: Language;
  corridors: Corridor[];
  pois: RoutePoi[];
}

type PoiFilter = 'all' | 'fuel_diesel' | 'rest_complex' | 'weighbridge';

export const WeatherRouteWindow: React.FC<WeatherRouteWindowProps> = ({
  lang,
  corridors,
  pois,
}) => {
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>(
    corridors[0]?.id ?? 'cor-thn-isf'
  );
  const [poiFilter, setPoiFilter] = useState<PoiFilter>('all');

  const corridor =
    corridors.find((c) => c.id === selectedCorridorId) ?? corridors[0];

  const corridorPois = pois.filter(
    (p) =>
      p.corridorId === corridor.id &&
      (poiFilter === 'all' || p.category === poiFilter)
  );

  const severityLabel = (sev: Corridor['weatherSeverity']) => {
    const map = {
      clear: { fa: 'عادی و صاف', en: 'Clear / Nominal', cls: 'text-emerald-600 dark:text-emerald-400' },
      advisory: { fa: 'احتیاط مقطعی', en: 'Advisory', cls: 'text-cyan-600 dark:text-cyan-400' },
      warning: { fa: 'هشدار جوی', en: 'Weather Warning', cls: 'text-amber-600 dark:text-amber-400' },
      severe: { fa: 'بحرانی / محدودیت تردد', en: 'Severe / Restricted', cls: 'text-rose-600 dark:text-rose-400' },
    };
    return map[sev];
  };

  const trafficLabel = (lvl: Corridor['trafficLevel']) => {
    const map = {
      smooth: { fa: 'روان', en: 'Smooth' },
      moderate: { fa: 'نیمه‌سنگین', en: 'Moderate' },
      congested: { fa: 'سنگین و متراکم', en: 'Congested' },
    };
    return map[lvl][lang];
  };

  const sevInfo = severityLabel(corridor.weatherSeverity);

  return (
    <div className="h-full overflow-y-auto space-y-4 pe-1">
      {/* Corridor Selector Strip */}
      <div className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
          {lang === 'fa' ? 'انتخاب کریدور مسیر:' : 'Select Corridor:'}
        </span>
        {corridors.map((c) => {
          const active = c.id === corridor.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCorridorId(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50'
              }`}
            >
              {c.name[lang]}
            </button>
          );
        })}
      </div>

      {/* Weather & Traffic Layer Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weather Telemetry */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              {lang === 'fa' ? 'پایش اقلیمی و دید افقی محور' : 'Corridor Weather Telemetry'}
            </h2>
            <span className={`text-xs font-semibold ${sevInfo.cls}`}>
              {sevInfo[lang]}
            </span>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
            {corridor.weatherLabel[lang]}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                <span>{lang === 'fa' ? 'دما' : 'Temp'}</span>
              </div>
              <div className="tabular-nums text-lg font-bold text-slate-900 dark:text-white">
                {corridor.temperatureC}°C
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Wind className="w-3.5 h-3.5 text-cyan-500" />
                <span>{lang === 'fa' ? 'سرعت باد' : 'Wind'}</span>
              </div>
              <div className="tabular-nums text-lg font-bold text-slate-900 dark:text-white">
                {corridor.windKmh} km/h
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Eye className="w-3.5 h-3.5 text-emerald-500" />
                <span>{lang === 'fa' ? 'دید افقی' : 'Visibility'}</span>
              </div>
              <div className="tabular-nums text-lg font-bold text-slate-900 dark:text-white">
                {corridor.visibilityKm} km
              </div>
            </div>
          </div>
        </section>

        {/* Road & Traffic Layer */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Construction className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {lang === 'fa' ? 'لایه ترافیک، تعمیرات جاده‌ای و گلوگاه‌ها' : 'Road Conditions, Traffic & Alerts'}
            </h2>
            <span className="tabular-nums text-xs text-slate-600 dark:text-slate-300">
              {lang === 'fa' ? 'ترافیک:' : 'Traffic:'} {trafficLabel(corridor.trafficLevel)}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span>
              {lang === 'fa' ? 'مسافت کل:' : 'Distance:'}{' '}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {corridor.distanceKm} km
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'fa' ? 'زمان استاندارد:' : 'Est. Transit:'}{' '}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {corridor.estimatedHours}h
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {corridor.hasConstruction
                ? lang === 'fa'
                  ? 'عملیات عمرانی فعال'
                  : 'Roadwork Active'
                : lang === 'fa'
                ? 'فاقد کارگاه عمرانی'
                : 'No Roadworks'}
            </span>
          </div>

          <div className="space-y-2 pt-1">
            {corridor.alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border text-xs ${
                  alert.severity === 'severe'
                    ? 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-200'
                    : alert.severity === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-200'
                    : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-semibold mb-1">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {alert.segment[lang]}
                  </span>
                  <span className="tabular-nums uppercase text-[10px]">
                    {alert.type}
                  </span>
                </div>
                <p>{alert.description[lang]}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Google Places-Style Route POIs */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {lang === 'fa'
              ? 'نقاط خدمات جاده‌ای و سوخت مسیر (Route POIs)'
              : 'Google Places-Style Route POIs (Fuel, Rest & Weighbridges)'}
          </h2>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(
              [
                { id: 'all', fa: 'همه نقاط', en: 'All POIs' },
                { id: 'fuel_diesel', fa: 'جایگاه گازوئیل', en: 'Diesel Stations' },
                { id: 'rest_complex', fa: 'مجتمع رفاهی', en: 'Rest Complexes' },
                { id: 'weighbridge', fa: 'باسکول', en: 'Weighbridges' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPoiFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  poiFilter === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab[lang]}
              </button>
            ))}
          </div>
        </div>

        {corridorPois.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {lang === 'fa'
              ? 'نقطه‌ای با این فیلتر در کریدور انتخابی ثبت نشده است.'
              : 'No POIs matched this filter on the selected corridor.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {corridorPois.map((poi) => {
              const Icon =
                poi.category === 'fuel_diesel'
                  ? Fuel
                  : poi.category === 'weighbridge'
                  ? Scale
                  : Coffee;
              return (
                <div
                  key={poi.id}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-xs text-slate-900 dark:text-white">
                      <Icon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>{poi.name[lang]}</span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      KM {poi.kmMarker}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {poi.statusText[lang]}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-800/80">
                    <span>
                      {lang === 'fa' ? 'امتیاز رانندگان:' : 'Driver Rating:'}{' '}
                      <strong className="font-mono-tabular text-slate-800 dark:text-slate-200">
                        {poi.rating}/5
                      </strong>
                    </span>
                    {poi.queueMinutes !== undefined && (
                      <span className="font-mono-tabular">
                        {lang === 'fa' ? `صف: ${poi.queueMinutes} دقیقه` : `Queue: ${poi.queueMinutes}m`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
