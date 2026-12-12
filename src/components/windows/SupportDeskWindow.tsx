import React, { useState } from 'react';
import { Clock, LifeBuoy, MessageSquare, Plus, Send, X } from 'lucide-react';
import {
  Language,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../../types/logistics';

interface SupportDeskWindowProps {
  lang: Language;
  tickets: SupportTicket[];
  onCreateTicket: (payload: {
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    vehicleCode: string;
    location: string;
    description: string;
  }) => void;
  onReplyTicket: (ticketId: string, text: string) => void;
  onUpdateTicketStatus: (ticketId: string, status: TicketStatus) => void;
}

export const SupportDeskWindow: React.FC<SupportDeskWindowProps> = ({
  lang,
  tickets,
  onCreateTicket,
  onReplyTicket,
  onUpdateTicketStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id ?? '');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // New ticket form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TicketCategory>('breakdown');
  const [newPriority, setNewPriority] = useState<TicketPriority>('high');
  const [newVehicleCode, setNewVehicleCode] = useState('TM-101');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Reply input
  const [replyText, setReplyText] = useState('');

  const filteredTickets =
    statusFilter === 'all'
      ? tickets
      : tickets.filter((t) => t.status === statusFilter);

  const selectedTicket =
    tickets.find((t) => t.id === selectedTicketId) ?? filteredTickets[0] ?? null;

  const categoryLabel = (cat: TicketCategory) => {
    const map: Record<TicketCategory, { fa: string; en: string }> = {
      breakdown: { fa: 'امداد جاده‌ای', en: 'Roadside Breakdown' },
      dock_delay: { fa: 'تأخیر در سکو', en: 'Hub / Dock Delay' },
      waybill_issue: { fa: 'مغایرت بارنامه', en: 'Waybill / Cargo Issue' },
      gps_support: { fa: 'پشتیبانی GPS و سیستم', en: 'GPS / System Support' },
    };
    return map[cat][lang];
  };

  const priorityLabel = (prio: TicketPriority) => {
    const map: Record<TicketPriority, { fa: string; en: string; cls: string }> = {
      critical: { fa: 'بحرانی', en: 'Critical', cls: 'text-rose-600 dark:text-rose-400' },
      high: { fa: 'فوری', en: 'High', cls: 'text-amber-600 dark:text-amber-400' },
      medium: { fa: 'متوسط', en: 'Medium', cls: 'text-cyan-600 dark:text-cyan-400' },
      low: { fa: 'عادی', en: 'Low', cls: 'text-slate-500 dark:text-slate-400' },
    };
    return map[prio];
  };

  const statusLabel = (st: TicketStatus) => {
    const map: Record<TicketStatus, { fa: string; en: string }> = {
      open: { fa: 'باز', en: 'Open' },
      in_progress: { fa: 'در حال پیگیری', en: 'In Progress' },
      resolved: { fa: 'بسته شده', en: 'Resolved' },
    };
    return map[st][lang];
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    onCreateTicket({
      title: newTitle.trim(),
      category: newCategory,
      priority: newPriority,
      vehicleCode: newVehicleCode.trim() || 'TM-101',
      location: newLocation.trim() || (lang === 'fa' ? 'هاب مرکزی تهران' : 'Tehran Central Hub'),
      description: newDescription.trim(),
    });
    setNewTitle('');
    setNewLocation('');
    setNewDescription('');
    setShowCreateForm(false);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    onReplyTicket(selectedTicket.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      {/* Toolbar */}
      <div className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
          {(['all', 'open', 'in_progress', 'resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st === 'all' ? (lang === 'fa' ? 'همه تیکت‌ها' : 'All Tickets') : statusLabel(st)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
        >
          {showCreateForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>
            {showCreateForm
              ? lang === 'fa'
                ? 'بستن فرم'
                : 'Close Form'
              : lang === 'fa'
              ? 'ثبت تیکت عملیات جدید'
              : 'New Support Ticket'}
          </span>
        </button>
      </div>

      {/* Create Ticket Inline Drawer */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmitTicket}
          className="bg-white dark:bg-[#0D1320] border border-amber-500/40 rounded-xl p-4 space-y-3 shrink-0"
        >
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            {lang === 'fa' ? 'ثبت درخواست امداد یا پشتیبانی میدانی' : 'Create Field Operations Ticket'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label htmlFor="tkt-title" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'عنوان مشکل' : 'Issue Title'}
              </label>
              <input
                id="tkt-title"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  lang === 'fa'
                    ? 'مثلاً: نیاز به تعویض سنسور دما یخچال'
                    : 'e.g., Reefer temperature sensor calibration needed'
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="tkt-cat" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'دسته‌بندی' : 'Category'}
              </label>
              <select
                id="tkt-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="breakdown">{categoryLabel('breakdown')}</option>
                <option value="dock_delay">{categoryLabel('dock_delay')}</option>
                <option value="waybill_issue">{categoryLabel('waybill_issue')}</option>
                <option value="gps_support">{categoryLabel('gps_support')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="tkt-prio" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'اولویت' : 'Priority'}
              </label>
              <select
                id="tkt-prio"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TicketPriority)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="critical">{priorityLabel('critical')[lang]}</option>
                <option value="high">{priorityLabel('high')[lang]}</option>
                <option value="medium">{priorityLabel('medium')[lang]}</option>
                <option value="low">{priorityLabel('low')[lang]}</option>
              </select>
            </div>

            <div>
              <label htmlFor="tkt-veh" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'کد خودرو' : 'Vehicle Code'}
              </label>
              <input
                id="tkt-veh"
                value={newVehicleCode}
                onChange={(e) => setNewVehicleCode(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg font-mono-tabular bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="tkt-loc" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'محور یا هاب' : 'Hub / Corridor'}
              </label>
              <input
                id="tkt-loc"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder={lang === 'fa' ? 'تهران – اصفهان' : 'Tehran – Isfahan'}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tkt-desc" className="block text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'fa' ? 'توضیحات گزارش' : 'Initial Report Details'}
              </label>
              <input
                id="tkt-desc"
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder={
                  lang === 'fa'
                    ? 'شرح دقیق وضعیت و اقدام فوری مورد نیاز...'
                    : 'Describe field issue and immediate dispatch need...'
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors cursor-pointer"
            >
              {lang === 'fa' ? 'ثبت و ارسال به واحد پشتیبانی' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Ticket List + Interactive Conversation Drawer */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Ticket List */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-y-auto space-y-2">
          {filteredTickets.map((tkt) => {
            const prio = priorityLabel(tkt.priority);
            const active = selectedTicket?.id === tkt.id;
            return (
              <button
                key={tkt.id}
                type="button"
                onClick={() => setSelectedTicketId(tkt.id)}
                className={`w-full text-start p-3 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-cyan-500/8 border-cyan-500/50'
                    : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {tkt.code} · {tkt.vehicleCode}
                  </span>
                  <span className={`font-semibold ${prio.cls}`}>{prio[lang]}</span>
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {tkt.title[lang]}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {categoryLabel(tkt.category)} · {statusLabel(tkt.status)}
                  </span>
                  <span className="font-mono-tabular flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {tkt.status === 'resolved'
                      ? lang === 'fa'
                        ? 'تکمیل'
                        : 'Closed'
                      : `${tkt.slaMinutesRemaining}m SLA`}
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Interactive Ticket Conversation Drawer */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden">
          {!selectedTicket ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
              {lang === 'fa' ? 'یک تیکت را انتخاب کنید' : 'Select a ticket to inspect conversation'}
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    <LifeBuoy className="w-3.5 h-3.5 text-amber-500" />
                    <span>{selectedTicket.code}</span>
                    <span>·</span>
                    <span>{selectedTicket.hubOrCorridor[lang]}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedTicket.title[lang]}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['open', 'in_progress', 'resolved'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateTicketStatus(selectedTicket.id, st)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                        selectedTicket.status === st
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {statusLabel(st)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedTicket.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      msg.role === 'operator'
                        ? 'bg-amber-500/8 border-amber-500/30 ms-6'
                        : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 me-6'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {msg.sender[lang]}
                      </span>
                      <span className="font-mono-tabular">{msg.timestamp}</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      {msg.text[lang]}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B101B] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  aria-label={lang === 'fa' ? 'پاسخ یا دستور پشتیبانی' : 'Ticket reply message'}
                  placeholder={
                    lang === 'fa'
                      ? 'ارسال پیام یا دستور هماهنگی به راننده / امداد...'
                      : 'Send dispatch update or field instruction...'
                  }
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-45 text-slate-950 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'ارسال' : 'Reply'}</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
