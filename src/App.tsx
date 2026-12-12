import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CARGO_LOADS,
  INITIAL_CORRIDORS,
  INITIAL_DRIVERS,
  INITIAL_HUBS,
  INITIAL_POIS,
  INITIAL_TICKETS,
  INITIAL_VEHICLES,
  INITIAL_WAYBILLS,
} from './data/seedData';
import {
  AiChatMessage,
  CargoLoad,
  Corridor,
  Driver,
  Language,
  LogisticsHub,
  SupportTicket,
  ThemeMode,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  Vehicle,
  WaybillRecord,
  WindowId,
} from './types/logistics';
import { computeTelemetrySummary } from './utils/dispatchEngine';
import { buildLocalReport } from './utils/reportSynthesizer';
import { StartupPreloader } from './components/StartupPreloader';
import { TopBar } from './components/TopBar';
import { BottomTickerBar, TopTelemetryBar } from './components/TelemetryStrips';
import { WindowDock } from './components/WindowDock';
import { CloudflareAiWindow } from './components/windows/CloudflareAiWindow';
import { TelemetryDashboardWindow } from './components/windows/TelemetryDashboardWindow';
import { WeatherRouteWindow } from './components/windows/WeatherRouteWindow';
import { SmartDispatchWindow } from './components/windows/SmartDispatchWindow';
import { MaintenanceWaybillWindow } from './components/windows/MaintenanceWaybillWindow';
import { SupportDeskWindow } from './components/windows/SupportDeskWindow';
import { ProfileRbacWindow } from './components/windows/ProfileRbacWindow';

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [showPreloader, setShowPreloader] = useState(!autostart);

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('tmco_lang');
    return saved === 'en' ? 'en' : 'fa';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('tmco_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [activeWindow, setActiveWindow] = useState<WindowId>('ai-assistant');
  const [secondaryWindow, setSecondaryWindow] = useState<WindowId>('telemetry');
  const [splitMode, setSplitMode] = useState(false);
  const [pinnedWindows, setPinnedWindows] = useState<WindowId[]>([
    'ai-assistant',
    'smart-dispatch',
  ]);

  // Operational state (cross-window synchronized)
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [hubs, setHubs] = useState<LogisticsHub[]>(INITIAL_HUBS);
  const [corridors, setCorridors] = useState<Corridor[]>(INITIAL_CORRIDORS);
  const [cargoLoads, setCargoLoads] = useState<CargoLoad[]>(INITIAL_CARGO_LOADS);
  const [waybills, setWaybills] = useState<WaybillRecord[]>(INITIAL_WAYBILLS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);

  const [cloudflareConfig, setCloudflareConfig] = useState(() => {
    try {
      const raw = localStorage.getItem('tmco_cf_config');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore parse errors
    }
    return {
      endpointUrl: '',
      bearerToken: '',
      simulatedMode: true,
    };
  });

  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>(() => [
    {
      id: 'init-report',
      role: 'assistant',
      timestamp: '08:00',
      source: 'tmco_simulator',
      content: buildLocalReport('گزارش وضعیت ناوگان و هاب‌ها در ۲۴ ساعت گذشته', 'fa', {
        vehicles: INITIAL_VEHICLES,
        drivers: INITIAL_DRIVERS,
        hubs: INITIAL_HUBS,
        corridors: INITIAL_CORRIDORS,
        cargoLoads: INITIAL_CARGO_LOADS,
        waybills: INITIAL_WAYBILLS,
        tickets: INITIAL_TICKETS,
      }),
    },
  ]);

  // Sync HTML dir, lang, and .dark class, plus initial welcome report language
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    localStorage.setItem('tmco_lang', lang);

    const promptText =
      lang === 'fa'
        ? 'گزارش وضعیت ناوگان و هاب‌ها در ۲۴ ساعت گذشته'
        : '24h Fleet & Hub Operational Status Report';
    setAiMessages((prev) =>
      prev.map((m) =>
        m.id === 'init-report'
          ? {
              ...m,
              content: buildLocalReport(promptText, lang, {
                vehicles,
                drivers,
                hubs,
                corridors,
                cargoLoads,
                waybills,
                tickets,
              }),
            }
          : m
      )
    );
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('tmco_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tmco_cf_config', JSON.stringify(cloudflareConfig));
  }, [cloudflareConfig]);

  const summary = useMemo(
    () => computeTelemetrySummary(vehicles, drivers, hubs, corridors),
    [vehicles, drivers, hubs, corridors]
  );

  const snapshot = useMemo(
    () => ({
      vehicles,
      drivers,
      hubs,
      corridors,
      cargoLoads,
      waybills,
      tickets,
    }),
    [vehicles, drivers, hubs, corridors, cargoLoads, waybills, tickets]
  );

  const handleTogglePin = (id: WindowId) => {
    setPinnedWindows((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmDispatch = (payload: {
    cargoId: string;
    vehicleId: string;
    driverId: string;
    corridorId: string;
  }) => {
    const cargo = cargoLoads.find((c) => c.id === payload.cargoId);
    const vehicle = vehicles.find((v) => v.id === payload.vehicleId);
    const driver = drivers.find((d) => d.id === payload.driverId);
    const corridor = corridors.find((c) => c.id === payload.corridorId);
    if (!cargo || !vehicle || !driver || !corridor) return;

    const newWaybillNo = `WB-1405-${88440 + waybills.length}`;

    setCargoLoads((prev) =>
      prev.map((c) =>
        c.id === cargo.id
          ? {
              ...c,
              status: 'dispatched',
              assignedVehicleId: vehicle.id,
              assignedDriverId: driver.id,
              assignedCorridorId: corridor.id,
              waybillNumber: newWaybillNo,
            }
          : c
      )
    );

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicle.id ? { ...v, status: 'in_transit' } : v
      )
    );

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driver.id
          ? { ...d, status: 'on_route', assignedVehicleId: vehicle.id }
          : d
      )
    );

    setCorridors((prev) =>
      prev.map((c) =>
        c.id === corridor.id
          ? { ...c, activeTripsCount: c.activeTripsCount + 1 }
          : c
      )
    );

    // Reserve an unloading dock at destination hub
    setHubs((prev) =>
      prev.map((h) => {
        if (h.id !== cargo.destinationHubId || h.emptyDocks <= 0) return h;
        let occupiedOne = false;
        const nextDocks = h.docks.map((dock) => {
          if (!occupiedOne && dock.status === 'empty') {
            occupiedOne = true;
            return {
              ...dock,
              status: 'occupied' as const,
              vehicleCode: vehicle.code,
              operation: 'unloading' as const,
            };
          }
          return dock;
        });
        return {
          ...h,
          occupiedDocks: h.occupiedDocks + 1,
          emptyDocks: h.emptyDocks - 1,
          docks: nextDocks,
        };
      })
    );

    setWaybills((prev) => [
      {
        id: `wb-${Date.now()}`,
        waybillNumber: newWaybillNo,
        cargoTitle: cargo.title,
        corridorId: corridor.id,
        vehicleCode: vehicle.code,
        plateFa: vehicle.plateFa,
        driverName: driver.name,
        otdSlaRemainingHours: corridor.estimatedHours,
        otdProgressPct: 8,
        sealCode: `SL-${99450 + prev.length}`,
        sealVerified: true,
        weightVerifiedKg: Math.round(cargo.weightTons * 1000),
        slaStatus: 'on_time',
      },
      ...prev,
    ]);
  };

  const handleToggleSealVerified = (waybillId: string) => {
    setWaybills((prev) =>
      prev.map((wb) =>
        wb.id === waybillId ? { ...wb, sealVerified: !wb.sealVerified } : wb
      )
    );
  };

  const handleCreateTicket = (payload: {
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    vehicleCode: string;
    location: string;
    description: string;
  }) => {
    const newId = `tkt-${Date.now()}`;
    const newCode = `TCK-${3100 + tickets.length}`;
    const now = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newTicket: SupportTicket = {
      id: newId,
      code: newCode,
      title: { fa: payload.title, en: payload.title },
      category: payload.category,
      priority: payload.priority,
      status: 'open',
      vehicleCode: payload.vehicleCode,
      hubOrCorridor: { fa: payload.location, en: payload.location },
      slaMinutesRemaining: payload.priority === 'critical' ? 15 : 45,
      createdAt: now,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: { fa: 'آرش کیانی (اپراتور)', en: 'Arash Kiani (Operator)' },
          role: 'operator',
          timestamp: now,
          text: { fa: payload.description, en: payload.description },
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleReplyTicket = (ticketId: string, text: string) => {
    const now = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: { fa: 'آرش کیانی (مرکز فرمان)', en: 'Arash Kiani (Command Desk)' },
                  role: 'operator',
                  timestamp: now,
                  text: { fa: text, en: text },
                },
              ],
            }
          : t
      )
    );
  };

  const handleUpdateTicketStatus = (ticketId: string, status: TicketStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
  };

  const renderWindow = (id: WindowId) => {
    switch (id) {
      case 'ai-assistant':
        return (
          <CloudflareAiWindow
            lang={lang}
            snapshot={snapshot}
            cloudflareConfig={cloudflareConfig}
            onUpdateConfig={setCloudflareConfig}
            messages={aiMessages}
            onAddMessage={(msg) => setAiMessages((prev) => [...prev, msg])}
          />
        );
      case 'telemetry':
        return (
          <TelemetryDashboardWindow
            lang={lang}
            vehicles={vehicles}
            drivers={drivers}
            hubs={hubs}
            corridors={corridors}
            summary={summary}
          />
        );
      case 'weather-route':
        return (
          <WeatherRouteWindow
            lang={lang}
            corridors={corridors}
            pois={INITIAL_POIS}
          />
        );
      case 'smart-dispatch':
        return (
          <SmartDispatchWindow
            lang={lang}
            cargoLoads={cargoLoads}
            vehicles={vehicles}
            drivers={drivers}
            corridors={corridors}
            hubs={hubs}
            onConfirmDispatch={handleConfirmDispatch}
          />
        );
      case 'maintenance-waybill':
        return (
          <MaintenanceWaybillWindow
            lang={lang}
            vehicles={vehicles}
            waybills={waybills}
            corridors={corridors}
            onToggleSealVerified={handleToggleSealVerified}
          />
        );
      case 'support-desk':
        return (
          <SupportDeskWindow
            lang={lang}
            tickets={tickets}
            onCreateTicket={handleCreateTicket}
            onReplyTicket={handleReplyTicket}
            onUpdateTicketStatus={handleUpdateTicketStatus}
          />
        );
      case 'profile-rbac':
        return <ProfileRbacWindow lang={lang} />;
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {showPreloader && (
        <StartupPreloader lang={lang} onComplete={() => setShowPreloader(false)} />
      )}

      <TopBar
        lang={lang}
        theme={theme}
        activeWindow={activeWindow}
        splitMode={splitMode}
        onToggleLang={() => setLang((prev) => (prev === 'fa' ? 'en' : 'fa'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onToggleSplit={() => setSplitMode((prev) => !prev)}
        onOpenProfile={() => setActiveWindow('profile-rbac')}
      />

      <TopTelemetryBar
        lang={lang}
        summary={summary}
        onNavigateWindow={(id) => setActiveWindow(id)}
      />

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <WindowDock
          lang={lang}
          activeWindow={activeWindow}
          secondaryWindow={secondaryWindow}
          splitMode={splitMode}
          pinnedWindows={pinnedWindows}
          onSelectWindow={(id) => setActiveWindow(id)}
          onSelectSecondary={(id) => setSecondaryWindow(id)}
          onTogglePin={handleTogglePin}
        />

        <main className="flex-1 min-w-0 min-h-0 p-3 md:p-4 overflow-hidden">
          {splitMode ? (
            <div className="h-full grid grid-cols-1 xl:grid-cols-2 gap-4 min-h-0">
              <div className="h-full min-h-0 overflow-hidden">
                {renderWindow(activeWindow)}
              </div>
              <div className="h-full min-h-0 overflow-hidden">
                {renderWindow(secondaryWindow)}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-0 overflow-hidden">
              {renderWindow(activeWindow)}
            </div>
          )}
        </main>
      </div>

      <BottomTickerBar
        lang={lang}
        corridors={corridors}
        tickets={tickets}
        summary={summary}
      />
    </div>
  );
}
