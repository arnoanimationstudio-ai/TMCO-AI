import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CARGO_LOADS,
  INITIAL_CORRIDORS,
  INITIAL_DRIVERS,
  INITIAL_HUBS,
  INITIAL_VEHICLES,
} from '../data/seedData';
import { computeTelemetrySummary, evaluateDispatchCandidates } from './dispatchEngine';
import { buildLocalReport } from './reportSynthesizer';

test('computeTelemetrySummary calculates accurate fleet, driver, hub, and dock counts', () => {
  const summary = computeTelemetrySummary(
    INITIAL_VEHICLES,
    INITIAL_DRIVERS,
    INITIAL_HUBS,
    INITIAL_CORRIDORS
  );

  assert.equal(summary.totalVehicles, 12);
  assert.equal(summary.emptyReadyVehicles, 5);
  assert.equal(summary.inTransitVehicles, 3);
  assert.equal(summary.reservedVehicles, 2);
  assert.equal(summary.maintenanceVehicles, 2);
  assert.equal(summary.totalDocks, 52);
  assert.equal(summary.occupiedDocks, 33);
  assert.equal(summary.emptyDocks, 19);
  assert.equal(summary.activeAlertsCount, 6);
});

test('evaluateDispatchCandidates prioritizes ready vehicle at origin hub with matching type and standby driver', () => {
  const steelCoils = INITIAL_CARGO_LOADS[0]; // Tehran -> Isfahan, tent_trailer, 21.5t
  const results = evaluateDispatchCandidates(
    steelCoils,
    INITIAL_VEHICLES,
    INITIAL_DRIVERS,
    INITIAL_CORRIDORS,
    INITIAL_HUBS
  );

  assert.ok(results.length > 0);
  const top = results[0];
  assert.equal(top.isEligible, true);
  assert.equal(top.vehicle.id, 'veh-101');
  assert.equal(top.driver.id, 'drv-01');
  assert.equal(top.corridor.id, 'cor-thn-isf');
  assert.ok(top.score >= 90);
});

test('evaluateDispatchCandidates disqualifies drivers in mandatory rest and vehicles in reserved state', () => {
  const reeferCargo = INITIAL_CARGO_LOADS[1]; // Tehran -> Isfahan, reefer
  const results = evaluateDispatchCandidates(
    reeferCargo,
    INITIAL_VEHICLES,
    INITIAL_DRIVERS,
    INITIAL_CORRIDORS,
    INITIAL_HUBS
  );

  const top = results[0];
  assert.equal(top.vehicle.id, 'veh-102');
  assert.equal(top.driver.id, 'drv-02');
  assert.equal(top.isEligible, true);

  const reservedCombo = results.find((r) => r.vehicle.id === 'veh-108');
  assert.ok(reservedCombo);
  assert.equal(reservedCombo.isEligible, false);

  const restDriverCombo = results.find((r) => r.driver.status === 'mandatory_rest');
  assert.ok(restDriverCombo);
  assert.equal(restDriverCombo.isEligible, false);
});

test('buildLocalReport synthesizes live metrics in both Persian and English', () => {
  const reportFa = buildLocalReport('گزارش وضعیت ناوگان و هاب‌ها در ۲۴ ساعت گذشته', 'fa', {
    vehicles: INITIAL_VEHICLES,
    drivers: INITIAL_DRIVERS,
    hubs: INITIAL_HUBS,
    corridors: INITIAL_CORRIDORS,
    cargoLoads: INITIAL_CARGO_LOADS,
    waybills: [],
    tickets: [],
  });
  assert.ok(reportFa.includes('12') || reportFa.includes('۱۲'));
  assert.ok(reportFa.includes('تمکو'));

  const reportEn = buildLocalReport('Analyze Tehran-Isfahan bottlenecks', 'en', {
    vehicles: INITIAL_VEHICLES,
    drivers: INITIAL_DRIVERS,
    hubs: INITIAL_HUBS,
    corridors: INITIAL_CORRIDORS,
    cargoLoads: INITIAL_CARGO_LOADS,
    waybills: [],
    tickets: [],
  });
  assert.ok(reportEn.includes('Tehran – Isfahan'));
  assert.ok(reportEn.includes('Kashan'));
});
