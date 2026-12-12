import React, { useState } from 'react';
import {
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Send,
  Settings2,
} from 'lucide-react';
import { AiChatMessage, Language } from '../../types/logistics';
import {
  generateAiOperationalReport,
  OperationalSnapshot,
} from '../../utils/reportSynthesizer';

interface CloudflareAiWindowProps {
  lang: Language;
  snapshot: OperationalSnapshot;
  cloudflareConfig: {
    endpointUrl: string;
    bearerToken: string;
    simulatedMode: boolean;
  };
  onUpdateConfig: (next: {
    endpointUrl: string;
    bearerToken: string;
    simulatedMode: boolean;
  }) => void;
  messages: AiChatMessage[];
  onAddMessage: (msg: AiChatMessage) => void;
}

const QUICK_PROMPTS = [
  {
    fa: 'گزارش وضعیت ناوگان و هاب‌ها در ۲۴ ساعت گذشته',
    en: '24h Fleet & Hub Operational Status Report',
  },
  {
    fa: 'تحلیل گلوگاه‌های مسیر تهران–اصفهان',
    en: 'Analyze Tehran–Isfahan Corridor Bottlenecks',
  },
  {
    fa: 'خلاصه وضعیت رانندگان آماده اعزام و هشدارهای جوی',
    en: 'Standby Drivers & Active Weather Advisories Summary',
  },
];

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-slate-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

const FormattedReportContent: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  return (
    <div dir="auto" className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={idx}
              className="text-sm font-bold text-amber-700 dark:text-amber-300 pb-1 border-b border-slate-200 dark:border-slate-800/80 mb-2"
            >
              {renderInlineBold(trimmed.replace(/^###\s+/, ''))}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={idx}
              className="text-base font-bold text-slate-900 dark:text-white pb-1"
            >
              {renderInlineBold(trimmed.replace(/^##\s+/, ''))}
            </h3>
          );
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 ps-2">
              <span className="text-cyan-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" aria-hidden="true" />
              <div className="flex-1">{renderInlineBold(trimmed.slice(2))}</div>
            </div>
          );
        }
        if (trimmed.startsWith('> ')) {
          return (
            <div
              key={idx}
              className="mt-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200"
            >
              {renderInlineBold(trimmed.slice(2))}
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
};

export const CloudflareAiWindow: React.FC<CloudflareAiWindowProps> = ({
  lang,
  snapshot,
  cloudflareConfig,
  onUpdateConfig,
  messages,
  onAddMessage,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleRunPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const now = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    onAddMessage({
      id: `usr-${Date.now()}`,
      role: 'user',
      timestamp: now,
      content: trimmed,
      source: cloudflareConfig.simulatedMode ? 'tmco_simulator' : 'cloudflare_worker',
    });

    setPromptInput('');
    setLoading(true);

    try {
      const result = await generateAiOperationalReport(
        trimmed,
        lang,
        snapshot,
        cloudflareConfig
      );

      onAddMessage({
        id: `ai-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        content: result.text,
        source: result.source,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, content: string, asPlainText: boolean) => {
    const output = asPlainText
      ? content.replace(/^#{1,6}\s+/gm, '').replace(/\*\*/g, '')
      : content;
    try {
      await navigator.clipboard.writeText(output);
      setCopiedId(`${id}-${asPlainText ? 'txt' : 'md'}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleExport = (content: string, ext: 'md' | 'txt') => {
    const output =
      ext === 'txt'
        ? content.replace(/^#{1,6}\s+/gm, '').replace(/\*\*/g, '')
        : content;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tmco-ops-report-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0D1320] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Window Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bot className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'fa'
                ? 'دستیار هوش مصنوعی Cloudflare و گزارش‌ساز عملیات'
                : 'Cloudflare Workers AI · Operations Report Assistant'}
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>
                {cloudflareConfig.simulatedMode
                  ? lang === 'fa'
                    ? 'حالت شبیه‌ساز زنده داده‌های تمکو فعال است'
                    : 'Simulated Live TMCO Data Mode Active'
                  : lang === 'fa'
                  ? 'متصل به Endpoint خارجی Cloudflare Worker'
                  : 'External Cloudflare Worker Mode'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5 text-amber-500" />
          <span>{lang === 'fa' ? 'تنظیمات API کلادفلر' : 'Cloudflare API Settings'}</span>
          {drawerOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible Cloudflare API Settings Drawer */}
      {drawerOpen && (
        <div className="px-4 py-3 bg-slate-50 dark:bg-[#090D16] border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cf-endpoint-url"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                {lang === 'fa' ? 'آدرس Cloudflare Worker Endpoint' : 'Cloudflare Worker Endpoint URL'}
              </label>
              <input
                id="cf-endpoint-url"
                type="url"
                dir="ltr"
                value={cloudflareConfig.endpointUrl}
                onChange={(e) =>
                  onUpdateConfig({ ...cloudflareConfig, endpointUrl: e.target.value })
                }
                placeholder="https://tmco-ops-ai.workers.dev/api/report"
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono-tabular bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label
                htmlFor="cf-bearer-token"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                {lang === 'fa' ? 'توکن احراز هویت Bearer (اختیاری)' : 'Bearer Token (Optional)'}
              </label>
              <input
                id="cf-bearer-token"
                type="password"
                dir="ltr"
                value={cloudflareConfig.bearerToken}
                onChange={(e) =>
                  onUpdateConfig({ ...cloudflareConfig, bearerToken: e.target.value })
                }
                placeholder="cf_live_••••••••••••"
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono-tabular bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={cloudflareConfig.simulatedMode}
                onChange={(e) =>
                  onUpdateConfig({ ...cloudflareConfig, simulatedMode: e.target.checked })
                }
                className="rounded border-slate-400 text-cyan-600 focus:ring-cyan-500"
              />
              <span>
                {lang === 'fa'
                  ? 'استفاده از حالت شبیه‌ساز زنده داده‌های تمکو (بدون نیاز به سرور خارجی)'
                  : 'Enable Simulated Live TMCO Data Mode (works out of the box)'}
              </span>
            </label>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'تنظیمات به صورت خودکار در مرورگر ذخیره می‌شود'
                : 'Settings saved locally in browser'}
            </span>
          </div>
        </div>
      )}

      {/* Quick Action Prompt Chips */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0B101B] flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {lang === 'fa' ? 'گزارش‌های سریع:' : 'Quick Reports:'}
        </span>
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip.en}
            type="button"
            onClick={() => handleRunPrompt(chip[lang])}
            className="px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500/60 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
          >
            {chip[lang]}
          </button>
        ))}
      </div>

      {/* Report / Conversation Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`w-full rounded-xl border p-4 ${
                msg.role === 'user'
                  ? 'bg-amber-500/10 border-amber-500/30 text-slate-900 dark:text-slate-100 max-w-2xl'
                  : 'bg-slate-50 dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {msg.role === 'user'
                    ? lang === 'fa'
                      ? 'درخواست اپراتور'
                      : 'Operator Query'
                    : msg.source === 'cloudflare_worker'
                    ? 'Cloudflare Workers AI'
                    : lang === 'fa'
                    ? 'موتور تحلیل زنده تمکو'
                    : 'TMCO Live Synthesis Engine'}
                </span>
                <span className="font-mono-tabular">{msg.timestamp}</span>
              </div>

              <FormattedReportContent content={msg.content} />

              {msg.role === 'assistant' && (
                <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content, false)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 cursor-pointer"
                  >
                    {copiedId === `${msg.id}-md` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{lang === 'fa' ? 'کپی Markdown' : 'Copy Markdown'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content, true)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 cursor-pointer"
                  >
                    {copiedId === `${msg.id}-txt` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{lang === 'fa' ? 'کپی متن ساده' : 'Copy Plain Text'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExport(msg.content, 'md')}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'fa' ? 'خروجی فایل .MD' : 'Export .MD'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-xs text-cyan-600 dark:text-cyan-400 font-medium px-2">
            {lang === 'fa'
              ? 'در حال تجمیع تله‌متری ناوگان، هاب‌ها و وضعیت جوی...'
              : 'Synthesizing fleet, hub, and corridor weather telemetry...'}
          </div>
        )}
      </div>

      {/* Prompt Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleRunPrompt(promptInput);
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B101B] flex items-center gap-2"
      >
        <input
          type="text"
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          aria-label={lang === 'fa' ? 'متن درخواست گزارش عملیاتی' : 'Operational report prompt'}
          placeholder={
            lang === 'fa'
              ? 'درخواست تحلیل یا گزارش جدید را بنویسید (مثلاً: وضعیت سکوهای هاب مشهد و ترافیک جاده‌ای)...'
              : 'Ask for an operational summary, bottleneck check, or fleet readiness report...'
          }
          className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={!promptInput.trim() || loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 transition-colors cursor-pointer shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'تولید گزارش' : 'Generate'}</span>
        </button>
      </form>
    </div>
  );
};
