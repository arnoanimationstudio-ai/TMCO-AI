import React, { useState } from 'react';
import { Building, Check, Clock, ShieldCheck, User, X } from 'lucide-react';
import { Language } from '../../types/logistics';
import { RBAC_MATRIX } from '../../data/seedData';

interface ProfileRbacWindowProps {
  lang: Language;
}

export const ProfileRbacWindow: React.FC<ProfileRbacWindowProps> = ({ lang }) => {
  const [imgError, setImgError] = useState(false);

  const renderPermCell = (allowed: boolean) =>
    allowed ? (
      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
        <Check className="w-3.5 h-3.5" />
        <span>{lang === 'fa' ? 'مجاز' : 'Yes'}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-600">
        <X className="w-3.5 h-3.5" />
        <span>{lang === 'fa' ? 'محدود' : 'No'}</span>
      </span>
    );

  return (
    <div className="h-full overflow-y-auto space-y-4 pe-1">
      {/* Operator Profile Card */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-xl overflow-hidden border border-amber-500/40 bg-slate-800 shrink-0 flex items-center justify-center">
            {!imgError ? (
              <img
                src="/src/assets/images/operator_avatar_1797066869122.jpg"
                alt={lang === 'fa' ? 'آرش کیانی - سرپرست عملیات تمکو' : 'Arash Kiani - TMCO Operations Lead'}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-9 h-9 text-amber-400" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'آرش کیانی' : 'Arash Kiani'}
              </h2>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="tabular-nums text-xs font-semibold text-amber-600 dark:text-amber-400">
                EMP-TMCO-1048
              </span>
            </div>

            <div className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
              {lang === 'fa'
                ? 'سرپرست عملیات ناوگان و دیسپچ هوشمند'
                : 'Fleet Operations & Smart Dispatch Supervisor'}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-amber-500" />
                {lang === 'fa'
                  ? 'TMCO — شرکت مدیریت تأمین لجستیک نوین ایده پارس (زیرمجموعه هلدینگ فاخر)'
                  : 'TMCO — Fakher Holding Specialized Road-Freight Subsidiary'}
              </span>
              <span className="flex items-center gap-1.5 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                {lang === 'fa'
                  ? 'شیفت فعال: نوبت صبح و میانی (۰۶:۰۰ الی ۱۸:۰۰)'
                  : 'Active Shift: Alpha Day Command (06:00 – 18:00 IRST)'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Structured RBAC Permissions Matrix */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {lang === 'fa'
              ? 'ماتریس سطوح دسترسی مبتنی بر نقش (RBAC Matrix)'
              : 'Role-Based Access Control (RBAC) Matrix'}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {lang === 'fa' ? 'نقش: سرپرست ارشد عملیات' : 'Role: Senior Ops Supervisor'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'پنجره عملیاتی' : 'Platform Module'}
                </th>
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'مشاهده (Read)' : 'Read'}
                </th>
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'ایجاد (Create)' : 'Create'}
                </th>
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'ویرایش (Edit)' : 'Edit'}
                </th>
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'تأیید نهایی (Approve)' : 'Approve'}
                </th>
                <th className="py-2.5 px-2 text-start font-medium">
                  {lang === 'fa' ? 'حوزه اختیارات' : 'Authorization Scope'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {RBAC_MATRIX.map((row) => (
                <tr
                  key={row.windowId}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                >
                  <td className="py-2.5 px-2 font-semibold text-slate-900 dark:text-white">
                    {row.moduleName[lang]}
                  </td>
                  <td className="py-2.5 px-2">{renderPermCell(row.read)}</td>
                  <td className="py-2.5 px-2">{renderPermCell(row.create)}</td>
                  <td className="py-2.5 px-2">{renderPermCell(row.edit)}</td>
                  <td className="py-2.5 px-2">{renderPermCell(row.approve)}</td>
                  <td className="py-2.5 px-2 text-slate-600 dark:text-slate-400">
                    {row.scopeNote[lang]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
