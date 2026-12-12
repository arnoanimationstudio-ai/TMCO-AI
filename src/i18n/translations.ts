import { Language, VehicleStatus, VehicleType, DriverStatus, WindowId } from '../types/logistics';

export const WINDOW_META: Record<
  WindowId,
  {
    shortTitle: { fa: string; en: string };
    fullTitle: { fa: string; en: string };
    subtitle: { fa: string; en: string };
  }
> = {
  'ai-assistant': {
    shortTitle: { fa: 'گزارشگر AI', en: 'AI Assistant' },
    fullTitle: { fa: 'دستیار هوش مصنوعی Cloudflare و گزارش‌ساز عملیات', en: 'Cloudflare AI Reporting & Operations Assistant' },
    subtitle: { fa: 'تحلیل متنی زنده وضعیت ناوگان، هاب‌ها و گلوگاه‌های مسیر', en: 'Automated text synthesis across fleet, hubs & corridor alerts' },
  },
  telemetry: {
    shortTitle: { fa: 'تله‌متری زنده', en: 'Live Telemetry' },
    fullTitle: { fa: 'داشبورد تله‌متری ناوگان، رانندگان و سکوهای هاب', en: 'Live Fleet, Drivers, Corridors & Hub Telemetry' },
    subtitle: { fa: 'پایش نوارهای ظرفیت، سکوهای بارگیری و شاخص‌های اعزام', en: 'Real-time capacity bars, dock grid & active corridor progress' },
  },
  'weather-route': {
    shortTitle: { fa: 'جاده و جوی', en: 'Weather & POIs' },
    fullTitle: { fa: 'پایش وضعیت جوی، ترافیک جاده‌ای و نقاط مسیر', en: 'Weather, Road Conditions & Route POIs' },
    subtitle: { fa: 'هشدارهای اقلیمی، تعمیرات جاده و جایگاه‌های گازوئیل و باسکول', en: 'Corridor weather alerts, roadworks & diesel/weighbridge POIs' },
  },
  'smart-dispatch': {
    shortTitle: { fa: 'دیسپچ هوشمند', en: 'Smart Dispatch' },
    fullTitle: { fa: 'میز دیسپچ هوشمند و موتور تطبیق ناوگان به بار', en: 'Smart Dispatch & Fleet-to-Cargo Workbench' },
    subtitle: { fa: 'پیشنهاد خودکار بهینه‌ترین خودرو، راننده، مسیر و سکوی تخلیه', en: 'Cross-panel optimal vehicle, driver, route & dock matcher' },
  },
  'maintenance-waybill': {
    shortTitle: { fa: 'فنی و بارنامه', en: 'Waybill & Fleet' },
    fullTitle: { fa: 'نگهداری پیش‌بینانه ناوگان، سوخت و بارنامه الکترونیک', en: 'Predictive Maintenance, Fuel & Electronic Waybill' },
    subtitle: { fa: 'پایش سلامت تایر و ترمز، انحراف سوخت و تعهد زمان تحویل (SLA)', en: 'Service health, fuel variance, OTD SLA countdown & seal checks' },
  },
  'support-desk': {
    shortTitle: { fa: 'پشتیبانی میدانی', en: 'Field Support' },
    fullTitle: { fa: 'میز پشتیبانی عملیات میدانی و امداد جاده‌ای', en: 'Support & Field Operations Ticketing Desk' },
    subtitle: { fa: 'مدیریت تیکت‌های امداد جاده‌ای، تأخیر سکو و مغایرت بارنامه', en: 'Roadside breakdown, dock delay & waybill SLA ticket handling' },
  },
  'profile-rbac': {
    shortTitle: { fa: 'پروفایل و دسترسی', en: 'Profile & RBAC' },
    fullTitle: { fa: 'مشخصات اپراتور و ماتریس سطوح دسترسی (RBAC)', en: 'Operator Profile & RBAC Permissions Matrix' },
    subtitle: { fa: 'اطلاعات سازمانی شرکت تمکو (هلدینگ فاخر) و دسترسی پنجره‌ها', en: 'TMCO (Fakher Holding) role details & module permissions' },
  },
};

export function getVehicleTypeLabel(type: VehicleType, lang: Language): string {
  const map: Record<VehicleType, { fa: string; en: string }> = {
    tent_trailer: { fa: 'تریلی چادری', en: 'Tent Trailer' },
    double_truck: { fa: 'کامیون جفت', en: 'Double Truck' },
    box_van: { fa: 'کامیونت مسقف', en: 'Box Van' },
    reefer: { fa: 'یخچال‌دار', en: 'Reefer' },
  };
  return map[type][lang];
}

export function getVehicleStatusLabel(status: VehicleStatus, lang: Language): string {
  const map: Record<VehicleStatus, { fa: string; en: string }> = {
    empty_ready: { fa: 'خالی و آماده اعزام', en: 'Empty / Ready' },
    in_transit: { fa: 'در حال عملیات', en: 'In Transit' },
    reserved: { fa: 'رزرو شده', en: 'Reserved' },
    maintenance: { fa: 'در تعمیرگاه', en: 'Maintenance' },
  };
  return map[status][lang];
}

export function getDriverStatusLabel(status: DriverStatus, lang: Language): string {
  const map: Record<DriverStatus, { fa: string; en: string }> = {
    on_route: { fa: 'در حال عملیات', en: 'On Route' },
    mandatory_rest: { fa: 'استراحت اجباری', en: 'Mandatory Rest' },
    standby: { fa: 'آماده‌باش', en: 'Standby / Ready' },
  };
  return map[status][lang];
}
