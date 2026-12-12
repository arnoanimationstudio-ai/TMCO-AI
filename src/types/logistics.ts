export type Language = 'fa' | 'en';
export type ThemeMode = 'dark' | 'light';

export type WindowId =
  | 'ai-assistant'
  | 'telemetry'
  | 'weather-route'
  | 'smart-dispatch'
  | 'maintenance-waybill'
  | 'support-desk'
  | 'profile-rbac';

export type VehicleType = 'tent_trailer' | 'double_truck' | 'box_van' | 'reefer';
export type VehicleStatus = 'empty_ready' | 'in_transit' | 'reserved' | 'maintenance';
export type DriverStatus = 'on_route' | 'mandatory_rest' | 'standby';

export interface BilingualText {
  fa: string;
  en: string;
}

export interface Vehicle {
  id: string;
  code: string;
  plateFa: string;
  plateEn: string;
  type: VehicleType;
  model: BilingualText;
  status: VehicleStatus;
  currentHubId: string;
  capacityTons: number;
  odometerKm: number;
  nextServiceKm: number;
  tireHealthPct: number;
  brakeHealthPct: number;
  fuelVariancePct: number; // e.g., -2.1% to +4.5% vs baseline
  gpsSignal: 'strong' | 'weak';
}

export interface Driver {
  id: string;
  name: BilingualText;
  employeeCode: string;
  phone: string;
  status: DriverStatus;
  currentHubId: string;
  assignedVehicleId: string | null;
  remainingDriveHours: number;
  rating: number;
  licenseClass: string;
}

export interface DockSlot {
  id: string;
  code: string;
  status: 'occupied' | 'empty';
  vehicleCode?: string;
  operation?: 'loading' | 'unloading';
}

export interface LogisticsHub {
  id: string;
  name: BilingualText;
  city: BilingualText;
  capacityPallets: number;
  occupiedPallets: number;
  capacityTons: number;
  occupiedTons: number;
  totalDocks: number;
  occupiedDocks: number;
  emptyDocks: number;
  docks: DockSlot[];
}

export type WeatherSeverity = 'clear' | 'advisory' | 'warning' | 'severe';
export type TrafficLevel = 'smooth' | 'moderate' | 'congested';

export interface RoutePoi {
  id: string;
  corridorId: string;
  category: 'fuel_diesel' | 'rest_complex' | 'weighbridge';
  name: BilingualText;
  kmMarker: number;
  statusText: BilingualText;
  fuelAvailable?: boolean;
  queueMinutes?: number;
  rating: number;
}

export interface CorridorSegmentAlert {
  id: string;
  segment: BilingualText;
  type: 'weather' | 'construction' | 'bottleneck';
  severity: WeatherSeverity;
  description: BilingualText;
}

export interface Corridor {
  id: string;
  name: BilingualText;
  originHubId: string;
  destinationHubId: string;
  distanceKm: number;
  estimatedHours: number;
  activeTripsCount: number;
  completionAvgPct: number;
  temperatureC: number;
  windKmh: number;
  visibilityKm: number;
  weatherSeverity: WeatherSeverity;
  weatherLabel: BilingualText;
  trafficLevel: TrafficLevel;
  hasConstruction: boolean;
  hasClosure: boolean;
  alerts: CorridorSegmentAlert[];
}

export interface CargoLoad {
  id: string;
  referenceCode: string;
  title: BilingualText;
  client: BilingualText;
  originHubId: string;
  destinationHubId: string;
  weightTons: number;
  pallets: number;
  requiredVehicleType: VehicleType;
  priority: 'critical' | 'high' | 'normal';
  deadlineText: BilingualText;
  status: 'pending' | 'dispatched';
  assignedVehicleId?: string;
  assignedDriverId?: string;
  assignedCorridorId?: string;
  waybillNumber?: string;
}

export interface WaybillRecord {
  id: string;
  waybillNumber: string;
  cargoTitle: BilingualText;
  corridorId: string;
  vehicleCode: string;
  plateFa: string;
  driverName: BilingualText;
  otdSlaRemainingHours: number;
  otdProgressPct: number;
  sealCode: string;
  sealVerified: boolean;
  weightVerifiedKg: number;
  slaStatus: 'on_time' | 'at_risk' | 'delivered';
}

export type TicketCategory = 'breakdown' | 'dock_delay' | 'waybill_issue' | 'gps_support';
export type TicketPriority = 'critical' | 'high' | 'medium' | 'low';
export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface TicketMessage {
  id: string;
  sender: BilingualText;
  role: 'operator' | 'driver' | 'field_tech';
  timestamp: string;
  text: BilingualText;
}

export interface SupportTicket {
  id: string;
  code: string;
  title: BilingualText;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  vehicleCode: string;
  hubOrCorridor: BilingualText;
  slaMinutesRemaining: number;
  createdAt: string;
  messages: TicketMessage[];
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  timestamp: string;
  content: string;
  source: 'cloudflare_worker' | 'tmco_simulator';
}

export interface RbacPermissionRow {
  windowId: WindowId;
  moduleName: BilingualText;
  read: boolean;
  create: boolean;
  edit: boolean;
  approve: boolean;
  scopeNote: BilingualText;
}

export interface DispatchRecommendation {
  vehicle: Vehicle;
  driver: Driver;
  corridor: Corridor;
  destinationHub: LogisticsHub;
  score: number;
  isEligible: boolean;
  reasonsFa: string[];
  reasonsEn: string[];
}

export interface TelemetrySummary {
  totalVehicles: number;
  emptyReadyVehicles: number;
  inTransitVehicles: number;
  reservedVehicles: number;
  maintenanceVehicles: number;
  fleetAvailabilityPct: number;
  totalDrivers: number;
  onRouteDrivers: number;
  standbyDrivers: number;
  restDrivers: number;
  activeDriversPct: number;
  totalPalletsCapacity: number;
  occupiedPallets: number;
  hubOccupancyPct: number;
  totalDocks: number;
  occupiedDocks: number;
  emptyDocks: number;
  activeAlertsCount: number;
  severeAlertsCount: number;
}
