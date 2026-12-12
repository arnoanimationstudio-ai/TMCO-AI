import {
  CargoLoad,
  Corridor,
  Driver,
  Language,
  LogisticsHub,
  SupportTicket,
  Vehicle,
  WaybillRecord,
} from '../types/logistics';
import { computeTelemetrySummary } from './dispatchEngine';

export interface OperationalSnapshot {
  vehicles: Vehicle[];
  drivers: Driver[];
  hubs: LogisticsHub[];
  corridors: Corridor[];
  cargoLoads: CargoLoad[];
  waybills: WaybillRecord[];
  tickets: SupportTicket[];
}

export async function generateAiOperationalReport(
  prompt: string,
  lang: Language,
  snapshot: OperationalSnapshot,
  cloudflareConfig: {
    endpointUrl: string;
    bearerToken: string;
    simulatedMode: boolean;
  }
): Promise<{ text: string; source: 'cloudflare_worker' | 'tmco_simulator' }> {
  const endpoint = cloudflareConfig.endpointUrl.trim();
  const summary = computeTelemetrySummary(
    snapshot.vehicles,
    snapshot.drivers,
    snapshot.hubs,
    snapshot.corridors
  );

  // If user disabled simulated mode and provided a real Cloudflare Worker URL, invoke it
  if (!cloudflareConfig.simulatedMode && endpoint.length > 0) {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (cloudflareConfig.bearerToken.trim()) {
        headers.Authorization = `Bearer ${cloudflareConfig.bearerToken.trim()}`;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          language: lang,
          organization: 'TMCO - Fakher Holding',
          telemetryContext: {
            summary,
            hubs: snapshot.hubs.map((h) => ({
              name: h.name[lang],
              occupancyPct: Math.round((h.occupiedPallets / h.capacityPallets) * 100),
              emptyDocks: h.emptyDocks,
              totalDocks: h.totalDocks,
            })),
            corridors: snapshot.corridors.map((c) => ({
              name: c.name[lang],
              weatherSeverity: c.weatherSeverity,
              hasClosure: c.hasClosure,
              activeTripsCount: c.activeTripsCount,
            })),
          },
        }),
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await response.json()) as {
            report?: string;
            response?: string;
            result?: { response?: string };
            text?: string;
          };
          const extracted =
            data.report || data.response || data.result?.response || data.text;
          if (extracted && typeof extracted === 'string') {
            return { text: extracted, source: 'cloudflare_worker' };
          }
        } else {
          const plain = await response.text();
          if (plain.trim()) {
            return { text: plain.trim(), source: 'cloudflare_worker' };
          }
        }
      }
      // Fallback gracefully with diagnostic note if worker returns non-OK or empty
      const fallback = buildLocalReport(prompt, lang, snapshot);
      const note =
        lang === 'fa'
          ? `\n\n> توجه: اتصال به آدرس Cloudflare Worker (${response.status}) کامل نشد؛ گزارش بالا بر اساس موتور شبیه‌ساز زنده تمکو تولید شده است.`
          : `\n\n> Note: Cloudflare Worker returned HTTP ${response.status}; synthesized locally using Live TMCO Telemetry Engine.`;
      return { text: `${fallback}${note}`, source: 'tmco_simulator' };
    } catch {
      const fallback = buildLocalReport(prompt, lang, snapshot);
      const note =
        lang === 'fa'
          ? `\n\n> توجه: دسترسی به Cloudflare Worker در مرورگر مسدود یا ناموفق بود؛ گزارش از موتور شبیه‌ساز زنده تمکو تولید شد.`
          : `\n\n> Note: Could not reach Cloudflare Worker endpoint from browser; synthesized locally using Live TMCO Telemetry Engine.`;
      return { text: `${fallback}${note}`, source: 'tmco_simulator' };
    }
  }

  // Simulated Live TMCO Data Mode
  return {
    text: buildLocalReport(prompt, lang, snapshot),
    source: 'tmco_simulator',
  };
}

export function buildLocalReport(
  prompt: string,
  lang: Language,
  snapshot: OperationalSnapshot
): string {
  const summary = computeTelemetrySummary(
    snapshot.vehicles,
    snapshot.drivers,
    snapshot.hubs,
    snapshot.corridors
  );
  const q = prompt.toLowerCase();

  const tehranIsfahan = snapshot.corridors.find((c) => c.id === 'cor-thn-isf');
  const tehranMashhad = snapshot.corridors.find((c) => c.id === 'cor-thn-mhd');
  const tabrizTehran = snapshot.corridors.find((c) => c.id === 'cor-tbz-thn');
  const mashhadHub = snapshot.hubs.find((h) => h.id === 'hub-mashhad');
  const tehranHub = snapshot.hubs.find((h) => h.id === 'hub-tehran');
  const pendingCargo = snapshot.cargoLoads.filter((c) => c.status === 'pending');
  const openTickets = snapshot.tickets.filter((t) => t.status !== 'resolved');
  const standbyDriversList = snapshot.drivers.filter((d) => d.status === 'standby');

  if (lang === 'fa') {
    if (q.includes('گلوگاه') || q.includes('اصفهان') || q.includes('مسیر')) {
      return [
        `### تحلیل گلوگاه‌ها و وضعیت کریدورهای عملیاتی تمکو (هلدینگ فاخر)`,
        ``,
        `**۱. محور تهران – اصفهان (${tehranIsfahan?.activeTripsCount ?? 14} ناوگان فعال):**`,
        `- وضعیت جوی: ${tehranIsfahan?.weatherLabel.fa ?? 'صاف'} (دما ${tehranIsfahan?.temperatureC ?? 12}°C، دید ${tehranIsfahan?.visibilityKm ?? 14} کیلومتر).`,
        `- گلوگاه شناسایی‌شده: ${tehranIsfahan?.alerts[0]?.description.fa ?? 'ترافیک نیمه‌سنگین در گیت عوارضی کاشان'}.`,
        `- توصیه عملیاتی: اعزام ناوگان چادری و یخچال‌دار از هاب تهران با اولویت بالا مجاز و بدون محدودیت جاده‌ای است.`,
        ``,
        `**۲. هشدارهای بحرانی سایر کریدورها:**`,
        `- محور تبریز – تهران: ${tabrizTehran?.weatherLabel.fa} (محدودیت تردد تریلی در گردنه شبلی).`,
        `- محور تهران – مشهد: ${tehranMashhad?.weatherLabel.fa} و عملیات روکش آسفالت در کیلومتر ۱۲۰ سمنان.`,
        ``,
        `**۳. وضعیت تخلیه هاب مقصد:**`,
        `- هاب اصفهان دارای ${snapshot.hubs.find((h) => h.id === 'hub-isfahan')?.emptyDocks ?? 5} سکوی خالی آماده پذیرش بار است.`,
      ].join('\n');
    }

    if (q.includes('رانند') || q.includes('جوی') || q.includes('اعزام')) {
      const driverLines = standbyDriversList
        .map(
          (d) =>
            `- **${d.name.fa}** (${d.employeeCode}) — باقیمانده ساعت مجاز: **${d.remainingDriveHours} ساعت** | هاب: ${
              snapshot.hubs.find((h) => h.id === d.currentHubId)?.city.fa ?? 'تهران'
            }`
        )
        .join('\n');
      return [
        `### خلاصه وضعیت رانندگان آماده اعزام و هشدارهای جوی`,
        ``,
        `**وضعیت نیروی انسانی ناوگان:**`,
        `- کل رانندگان ثبت‌شده: ${summary.totalDrivers} نفر | در حال عملیات: ${summary.onRouteDrivers} | استراحت اجباری: ${summary.restDrivers}`,
        `- رانندگان آماده‌باش و مجاز به اعزام (${summary.standbyDrivers} نفر):`,
        driverLines,
        ``,
        `**هشدارهای جوی مؤثر بر اعزام:**`,
        `- ${summary.severeAlertsCount} هشدار جوی سطح بالا فعال است (محور تبریز–تهران و گردنه میامی مشهد).`,
        `- ${pendingCargo.length} محموله در صف دیسپچ هوشمند آماده تخصیص خودکار به رانندگان فوق است.`,
      ].join('\n');
    }

    return [
      `### گزارش جامع عملیاتی ناوگان و هاب‌ها — شرکت تمکو (هلدینگ فاخر)`,
      ``,
      `**۱. خلاصه وضعیت ناوگان (${summary.totalVehicles} دستگاه):**`,
      `- خالی و آماده اعزام: **${summary.emptyReadyVehicles}** دستگاه | در حال عملیات: **${summary.inTransitVehicles}** | رزرو: **${summary.reservedVehicles}** | در تعمیرگاه: **${summary.maintenanceVehicles}**`,
      `- نرخ آماده‌به‌کاری کل ناوگان: **${summary.fleetAvailabilityPct}%**`,
      ``,
      `**۲. ظرفیت هاب‌ها و سکوهای بارگیری:**`,
      `- اشغال کل پالت در شبکه: **${summary.hubOccupancyPct}%** (${summary.occupiedPallets.toLocaleString('en-US')} از ${summary.totalPalletsCapacity.toLocaleString('en-US')} پالت)`,
      `- وضعیت سکوها: **${summary.occupiedDocks}** سکوی پر / **${summary.emptyDocks}** سکوی خالی آماده عملیات`,
      `- هاب بحرانی: **${mashhadHub?.name.fa}** با **${mashhadHub ? Math.round((mashhadHub.occupiedPallets / mashhadHub.capacityPallets) * 100) : 91}%** اشغال ظرفیت و تنها ${mashhadHub?.emptyDocks ?? 1} سکوی خالی.`,
      `- هاب مرکزی تهران: ${tehranHub?.emptyDocks ?? 5} سکوی خالی برای بارگیری فوری محموله‌های صف انتظار (${pendingCargo.length} بار).`,
      ``,
      `**۳. ایمنی مسیر، بارنامه‌ها و تیکت‌های باز:**`,
      `- هشدارهای فعال مسیر و جوی: **${summary.activeAlertsCount}** مورد (${summary.severeAlertsCount} مورد سطح هشدار/بحرانی).`,
      `- تیکت‌های پشتیبانی باز: **${openTickets.length}** مورد | بارنامه‌های فعال در جریان: **${snapshot.waybills.length}** مورد.`,
    ].join('\n');
  }

  // English reports
  if (q.includes('bottleneck') || q.includes('isfahan') || q.includes('corridor')) {
    return [
      `### TMCO Corridor Bottleneck & Route Analysis (Fakher Holding)`,
      ``,
      `**1. Tehran – Isfahan Corridor (${tehranIsfahan?.activeTripsCount ?? 14} active trips):**`,
      `- Weather: ${tehranIsfahan?.weatherLabel.en ?? 'Clear'} (${tehranIsfahan?.temperatureC ?? 12}°C, visibility ${tehranIsfahan?.visibilityKm ?? 14} km).`,
      `- Identified Bottleneck: ${tehranIsfahan?.alerts[0]?.description.en ?? 'Moderate queue at Kashan toll plaza'}.`,
      `- Recommendation: Corridor is nominal for Tent Trailer and Reefer dispatch with zero weather restrictions.`,
      ``,
      `**2. Critical Alerts on Adjacent Corridors:**`,
      `- Tabriz – Tehran: ${tabrizTehran?.weatherLabel.en} (heavy trailer restriction at Shebli Pass).`,
      `- Tehran – Mashhad: ${tehranMashhad?.weatherLabel.en} plus single-lane resurfacing at KM 120 Semnan.`,
      ``,
      `**3. Destination Dock Readiness:**`,
      `- Isfahan Hub currently has ${snapshot.hubs.find((h) => h.id === 'hub-isfahan')?.emptyDocks ?? 5} empty unloading docks ready.`,
    ].join('\n');
  }

  if (q.includes('driver') || q.includes('weather') || q.includes('standby')) {
    const driverLines = standbyDriversList
      .map(
        (d) =>
          `- **${d.name.en}** (${d.employeeCode}) — Remaining HOS: **${d.remainingDriveHours}h** | Hub: ${
            snapshot.hubs.find((h) => h.id === d.currentHubId)?.city.en ?? 'Tehran'
          }`
      )
      .join('\n');
    return [
      `### Standby Drivers & Active Weather Advisories Summary`,
      ``,
      `**Driver Readiness Pool:**`,
      `- Total Drivers: ${summary.totalDrivers} | On Route: ${summary.onRouteDrivers} | Mandatory Rest: ${summary.restDrivers}`,
      `- Standby & Dispatch-Ready (${summary.standbyDrivers}):`,
      driverLines,
      ``,
      `**Weather & Road Advisories:**`,
      `- ${summary.severeAlertsCount} high/severe weather alerts active (Tabriz–Tehran blizzard & Meyami Pass snow).`,
      `- ${pendingCargo.length} pending cargo loads awaiting Smart Dispatch assignment.`,
    ].join('\n');
  }

  return [
    `### TMCO Fleet & Hub 24-Hour Executive Operations Report (Fakher Holding)`,
    ``,
    `**1. Fleet Utilization (${summary.totalVehicles} Total Units):**`,
    `- Empty / Ready: **${summary.emptyReadyVehicles}** | In Transit: **${summary.inTransitVehicles}** | Reserved: **${summary.reservedVehicles}** | Maintenance: **${summary.maintenanceVehicles}**`,
    `- Overall Fleet Operational Availability: **${summary.fleetAvailabilityPct}%**`,
    ``,
    `**2. Logistics Hubs & Loading Dock Occupancy:**`,
    `- Network Pallet Occupancy: **${summary.hubOccupancyPct}%** (${summary.occupiedPallets.toLocaleString('en-US')} / ${summary.totalPalletsCapacity.toLocaleString('en-US')} pallets)`,
    `- Dock Grid: **${summary.occupiedDocks}** Occupied / **${summary.emptyDocks}** Empty across 4 hubs`,
    `- Constrained Hub: **${mashhadHub?.name.en}** at **${mashhadHub ? Math.round((mashhadHub.occupiedPallets / mashhadHub.capacityPallets) * 100) : 91}%** capacity (${mashhadHub?.emptyDocks ?? 1} empty dock).`,
    `- Tehran Central Hub: ${tehranHub?.emptyDocks ?? 5} open docks available for ${pendingCargo.length} pending dispatches.`,
    ``,
    `**3. Road Safety, Waybills & Field Support:**`,
    `- Active Corridor Alerts: **${summary.activeAlertsCount}** (${summary.severeAlertsCount} warning/severe).`,
    `- Open Field Support Tickets: **${openTickets.length}** | Tracked e-Waybills: **${snapshot.waybills.length}**.`,
  ].join('\n');
}
