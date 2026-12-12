import {
  CargoLoad,
  Corridor,
  DispatchRecommendation,
  Driver,
  LogisticsHub,
  TelemetrySummary,
  Vehicle,
} from '../types/logistics';

export function computeTelemetrySummary(
  vehicles: Vehicle[],
  drivers: Driver[],
  hubs: LogisticsHub[],
  corridors: Corridor[]
): TelemetrySummary {
  const totalVehicles = vehicles.length;
  const emptyReadyVehicles = vehicles.filter((v) => v.status === 'empty_ready').length;
  const inTransitVehicles = vehicles.filter((v) => v.status === 'in_transit').length;
  const reservedVehicles = vehicles.filter((v) => v.status === 'reserved').length;
  const maintenanceVehicles = vehicles.filter((v) => v.status === 'maintenance').length;
  const fleetAvailabilityPct =
    totalVehicles > 0
      ? Math.round(((emptyReadyVehicles + inTransitVehicles) / totalVehicles) * 100)
      : 0;

  const totalDrivers = drivers.length;
  const onRouteDrivers = drivers.filter((d) => d.status === 'on_route').length;
  const standbyDrivers = drivers.filter((d) => d.status === 'standby').length;
  const restDrivers = drivers.filter((d) => d.status === 'mandatory_rest').length;
  const activeDriversPct =
    totalDrivers > 0 ? Math.round(((onRouteDrivers + standbyDrivers) / totalDrivers) * 100) : 0;

  const totalPalletsCapacity = hubs.reduce((acc, h) => acc + h.capacityPallets, 0);
  const occupiedPallets = hubs.reduce((acc, h) => acc + h.occupiedPallets, 0);
  const hubOccupancyPct =
    totalPalletsCapacity > 0 ? Math.round((occupiedPallets / totalPalletsCapacity) * 100) : 0;

  const totalDocks = hubs.reduce((acc, h) => acc + h.totalDocks, 0);
  const occupiedDocks = hubs.reduce((acc, h) => acc + h.occupiedDocks, 0);
  const emptyDocks = hubs.reduce((acc, h) => acc + h.emptyDocks, 0);

  const allAlerts = corridors.flatMap((c) => c.alerts);
  const activeAlertsCount = allAlerts.length;
  const severeAlertsCount = allAlerts.filter(
    (a) => a.severity === 'severe' || a.severity === 'warning'
  ).length;

  return {
    totalVehicles,
    emptyReadyVehicles,
    inTransitVehicles,
    reservedVehicles,
    maintenanceVehicles,
    fleetAvailabilityPct,
    totalDrivers,
    onRouteDrivers,
    standbyDrivers,
    restDrivers,
    activeDriversPct,
    totalPalletsCapacity,
    occupiedPallets,
    hubOccupancyPct,
    totalDocks,
    occupiedDocks,
    emptyDocks,
    activeAlertsCount,
    severeAlertsCount,
  };
}

export function evaluateDispatchCandidates(
  cargo: CargoLoad,
  vehicles: Vehicle[],
  drivers: Driver[],
  corridors: Corridor[],
  hubs: LogisticsHub[]
): DispatchRecommendation[] {
  const destinationHub =
    hubs.find((h) => h.id === cargo.destinationHubId) ?? hubs[0];

  // Candidate corridors linking origin -> destination (or matching destination, fallback to best clear corridor)
  const matchingCorridors = corridors.filter(
    (c) => c.originHubId === cargo.originHubId && c.destinationHubId === cargo.destinationHubId
  );
  const candidateCorridors =
    matchingCorridors.length > 0 ? matchingCorridors : corridors.slice(0, 2);

  const recommendations: DispatchRecommendation[] = [];

  for (const corridor of candidateCorridors) {
    for (const vehicle of vehicles) {
      // Only consider vehicles not permanently out in maintenance unless needed for diagnostics
      if (vehicle.status === 'maintenance' || vehicle.status === 'in_transit') {
        continue;
      }

      for (const driver of drivers) {
        if (driver.status === 'on_route') {
          continue;
        }

        let score = 26;
        let isEligible = true;
        const reasonsFa: string[] = [];
        const reasonsEn: string[] = [];

        // 1. Vehicle readiness & location at origin hub
        if (vehicle.status === 'empty_ready' && vehicle.currentHubId === cargo.originHubId) {
          score += 24;
          reasonsFa.push('خودرو خالی و مستقر در هاب مبدا');
          reasonsEn.push('Empty & stationed at origin hub');
        } else if (vehicle.status === 'empty_ready') {
          score += 8;
          reasonsFa.push('خودرو آماده اعزام (نیازمند جابجایی به مبدا)');
          reasonsEn.push('Ready vehicle (requires repositioning)');
        } else {
          score -= 18;
          isEligible = false;
          reasonsFa.push('خودرو در وضعیت رزرو قرار دارد');
          reasonsEn.push('Vehicle is currently reserved');
        }

        // 2. Vehicle type & tonnage match
        if (vehicle.type === cargo.requiredVehicleType) {
          score += 15;
          reasonsFa.push('تطابق کامل نوع کاربری ناوگان با محموله');
          reasonsEn.push('Exact fleet body type match');
        } else {
          score -= 22;
          isEligible = false;
          reasonsFa.push('عدم تطابق نوع ناوگان مورد نیاز محموله');
          reasonsEn.push('Vehicle body type mismatch');
        }

        if (vehicle.capacityTons >= cargo.weightTons) {
          score += 5;
        } else {
          score -= 25;
          isEligible = false;
          reasonsFa.push('ظرفیت تناژ خودرو کمتر از وزن محموله است');
          reasonsEn.push('Payload exceeds vehicle tonnage');
        }

        // 3. Driver availability & HOS remaining hours
        if (driver.status === 'mandatory_rest') {
          score -= 35;
          isEligible = false;
          reasonsFa.push('راننده در دوره استراحت اجباری است');
          reasonsEn.push('Driver in mandatory rest window');
        } else if (driver.status === 'standby') {
          if (driver.remainingDriveHours >= Math.min(corridor.estimatedHours, 8)) {
            score += 12;
            reasonsFa.push(`راننده آماده‌باش با ${driver.remainingDriveHours} ساعت مجاز رانندگی`);
            reasonsEn.push(`Standby driver with ${driver.remainingDriveHours}h drive hours left`);
          } else {
            score -= 10;
            reasonsFa.push('ساعات رانندگی باقیمانده راننده کمتر از زمان مسیر است');
            reasonsEn.push('Insufficient remaining driving hours for route');
          }
        }

        // Bonus if driver is paired with this vehicle; slight penalty if pulling from another active unit
        if (driver.assignedVehicleId === vehicle.id) {
          score += 7;
          reasonsFa.push('راننده هم‌اکنون به این کشنده تخصیص یافته است');
          reasonsEn.push('Driver already paired with this unit');
        } else if (driver.assignedVehicleId && driver.assignedVehicleId !== vehicle.id) {
          score -= 3;
        }

        // 4. Corridor weather & road safety
        if (corridor.hasClosure || corridor.weatherSeverity === 'severe') {
          score -= 30;
          isEligible = false;
          reasonsFa.push('مسیر دارای محدودیت تردد یا هشدار شدید جوی است');
          reasonsEn.push('Corridor has severe weather or closure');
        } else if (corridor.weatherSeverity === 'clear') {
          score += 5;
          reasonsFa.push('مسیر جوی کاملاً صاف و بدون انسداد');
          reasonsEn.push('Clear weather and smooth corridor');
        } else {
          score -= 3;
          reasonsFa.push('مسیر دارای هشدار جوی یا تعمیرات مقطعی است');
          reasonsEn.push('Corridor has advisory weather/roadworks');
        }

        // 5. Destination hub empty dock verification
        if (destinationHub.emptyDocks > 0) {
          score += 4;
          reasonsFa.push(`${destinationHub.emptyDocks} سکوی تخلیه خالی در هاب مقصد آماده است`);
          reasonsEn.push(`${destinationHub.emptyDocks} empty unloading docks at destination`);
        } else {
          score -= 20;
          isEligible = false;
          reasonsFa.push('هیچ سکوی تخلیه خالی در هاب مقصد موجود نیست');
          reasonsEn.push('No empty unloading docks at destination hub');
        }

        const clampedScore = Math.max(5, Math.min(99, score));
        recommendations.push({
          vehicle,
          driver,
          corridor,
          destinationHub,
          score: clampedScore,
          isEligible,
          reasonsFa,
          reasonsEn,
        });
      }
    }
  }

  return recommendations.sort((a, b) => {
    if (a.isEligible !== b.isEligible) {
      return a.isEligible ? -1 : 1;
    }
    return b.score - a.score;
  });
}
