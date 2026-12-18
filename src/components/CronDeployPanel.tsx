import { useState } from 'react';
import { Check, Copy, Play, RefreshCw } from 'lucide-react';
import { AlertThresholds, CronRunResult, ManagerAction } from '../types/screener.ts';

interface CronDeployPanelProps {
  thresholds: AlertThresholds;
  onThresholdsChange: (next: AlertThresholds) => void;
  autoRefreshEnabled: boolean;
  onToggleAutoRefresh: (enabled: boolean) => void;
  nextRefreshSeconds: number;
}

function formatCompactMoney(val: number | null): string {
  if (val === null) return '—';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(0)}M`;
  return `${sign}$${abs.toFixed(0)}`;
}

function getActionColorClass(action: ManagerAction): string {
  switch (action) {
    case 'STRONG BUY SETUP':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'ACCUMULATE':
      return 'text-sky-700 dark:text-sky-400';
    case 'TAKE PROFIT / WAIT':
      return 'text-amber-700 dark:text-amber-400';
    case 'AVOID / HIGH RISK':
      return 'text-red-700 dark:text-red-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export function CronDeployPanel({
  thresholds,
  onThresholdsChange,
  autoRefreshEnabled,
  onToggleAutoRefresh,
  nextRefreshSeconds,
}: CronDeployPanelProps) {
  const [cronResult, setCronResult] = useState<CronRunResult | null>(null);
  const [testing, setTesting] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://nama-app-anda.vercel.app';
  const cronUrl = `${origin}/api/cron?rsiOversold=${thresholds.rsiOversold}&dailyMovePct=${thresholds.dailyMovePct}&volumeSpike=${thresholds.volumeSpike}`;
  const vercelTemplateUrl = `https://<domain-vercel-anda>.vercel.app/api/cron?rsiOversold=${thresholds.rsiOversold}&dailyMovePct=${thresholds.dailyMovePct}&volumeSpike=${thresholds.volumeSpike}`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const runCronRequest = async (sendTelegramTest: boolean) => {
    if (sendTelegramTest) setTestingTelegram(true);
    else setTesting(true);
    setTestError(null);

    try {
      const notifyParam = sendTelegramTest ? 'notify=1&forceTest=1' : 'notify=0';
      const res = await fetch(
        `/api/cron?${notifyParam}&rsiOversold=${thresholds.rsiOversold}&dailyMovePct=${thresholds.dailyMovePct}&volumeSpike=${thresholds.volumeSpike}`
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as CronRunResult;
      setCronResult(data);
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : 'Gagal menjalankan ping ke /api/cron'
      );
    } finally {
      setTesting(false);
      setTestingTelegram(false);
    }
  };

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Radar SEC 8-K, Cronjob 5 Menit &amp; Memo Telegram
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Memindai otomatis 22 saham Small/Mid-Cap terhadap dokumen resmi SEC EDGAR (Akuisisi Item 2.01, Kontrak Material Item 1.01, 13D), neraca Nasdaq, dan sinyal teknikal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runCronRequest(false)}
            disabled={testing || testingTelegram}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {testing ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {testing ? 'Memindai SEC & Pasar...' : 'Uji Ping /api/cron'}
          </button>

          <button
            type="button"
            onClick={() => runCronRequest(true)}
            disabled={testing || testingTelegram}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            {testingTelegram ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {testingTelegram ? 'Mengirim Memo...' : 'Kirim Tes Telegram'}
          </button>
        </div>
      </div>

      {/* Alert Rule Controls + Client Auto-Refresh */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label
            htmlFor="rule-rsi"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Batas RSI Oversold (&le;)
          </label>
          <input
            id="rule-rsi"
            type="number"
            min={15}
            max={55}
            value={thresholds.rsiOversold}
            onChange={(e) =>
              onThresholdsChange({
                ...thresholds,
                rsiOversold: Math.max(15, Math.min(55, Number(e.target.value) || 35)),
              })
            }
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label
            htmlFor="rule-move"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Gerak Harian Minimal (%)
          </label>
          <input
            id="rule-move"
            type="number"
            min={1}
            max={25}
            step={0.5}
            value={thresholds.dailyMovePct}
            onChange={(e) =>
              onThresholdsChange({
                ...thresholds,
                dailyMovePct: Math.max(1, Math.min(25, Number(e.target.value) || 5)),
              })
            }
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label
            htmlFor="rule-vol"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Lonjakan Volume (x Rata2 30H)
          </label>
          <input
            id="rule-vol"
            type="number"
            min={1.1}
            max={10}
            step={0.1}
            value={thresholds.volumeSpike}
            onChange={(e) =>
              onThresholdsChange({
                ...thresholds,
                volumeSpike: Math.max(1.1, Math.min(10, Number(e.target.value) || 1.8)),
              })
            }
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="flex flex-col justify-between">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Auto-Refresh Browser (5 Menit)
          </span>
          <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
            <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
              {autoRefreshEnabled ? `Berikutnya ${formatCountdown(nextRefreshSeconds)}` : 'Nonaktif'}
            </span>
            <button
              type="button"
              onClick={() => onToggleAutoRefresh(!autoRefreshEnabled)}
              className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                autoRefreshEnabled
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {autoRefreshEnabled ? 'Aktif' : 'Aktifkan'}
            </button>
          </div>
        </div>
      </div>

      {/* Live Test Error */}
      {testError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          Gagal memindai endpoint cron: {testError}
        </div>
      )}

      {/* Live Test Output */}
      {cronResult && (
        <div className="space-y-4">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Hasil Respons Live /api/cron
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  <span>Dipindai: {cronResult.scannedCount} saham</span>
                  <span aria-hidden="true">·</span>
                  <span>SEC 8-K/13D baru: {cronResult.secEventCount}</span>
                  <span aria-hidden="true">·</span>
                  <span>Alert terpicu: {cronResult.alertCount}</span>
                  <span aria-hidden="true">·</span>
                  <span>Durasi: {cronResult.durationMs} ms</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      cronResult.notificationsSent.telegram
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : cronResult.notificationsSent.telegramConfigured
                        ? 'text-slate-600 dark:text-slate-300'
                        : 'text-amber-700 dark:text-amber-400'
                    }
                  >
                    {cronResult.notificationsSent.telegram
                      ? 'Telegram: Memo Terkirim'
                      : cronResult.notificationsSent.telegramConfigured
                      ? 'Telegram: Siap (Env Terdeteksi)'
                      : 'Telegram: Env Belum Terdeteksi'}
                  </span>
                </div>
                {cronResult.notificationsSent.telegramError && (
                  <div className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                    Catatan Telegram: {cronResult.notificationsSent.telegramError}
                  </div>
                )}
              </div>
              <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                HTTP 200 OK
              </span>
            </div>

            {cronResult.alerts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">Ticker &amp; Cap</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">Aksi &amp; Skor 5-Pilar</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">DNA 4-Filter</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">Rencana Deal (Prob %)</th>
                      <th className="px-4 py-2.5 font-medium text-right whitespace-nowrap">TP2 / SL (R:R)</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">Pemicu Alert</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {cronResult.alerts.map((alert) => (
                      <tr key={alert.symbol}>
                        <td className="px-4 py-2.5">
                          <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {alert.symbol}{' '}
                            <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
                              {formatCompactMoney(alert.marketCapUsd)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            ${alert.price.toFixed(2)} ({alert.changePercent >= 0 ? '+' : ''}
                            {alert.changePercent.toFixed(2)}%)
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className={`text-xs font-bold ${getActionColorClass(alert.managerAction)}`}>
                            {alert.managerAction}
                          </div>
                          <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            Skor {alert.convictionScore}/100 · {alert.volumeFlowBias}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {alert.stageStatus.split(' · ')[0]} · {alert.quarterlyTrendLabel}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {alert.dilutionStatus} · {alert.insiderSignal}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          <div
                            className={`font-mono font-semibold tabular-nums ${
                              alert.pendingDeal.probabilityPct >= 70
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : alert.pendingDeal.probabilityPct >= 50
                                ? 'text-sky-700 dark:text-sky-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {alert.pendingDeal.probabilityPct}% · {alert.pendingDeal.dealType}
                          </div>
                          <div className="max-w-[220px] truncate text-slate-500 dark:text-slate-400">
                            {alert.pendingDeal.headline}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">
                          <div className="text-emerald-700 dark:text-emerald-400">
                            TP2 ${alert.tradePlan.target2.toFixed(2)} (+{alert.tradePlan.target2Pct.toFixed(0)}%)
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            SL ${alert.tradePlan.stopLoss.toFixed(2)} · 1:{alert.tradePlan.riskRewardRatio.toFixed(1)}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                          {alert.triggers.join(' · ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-6 text-sm text-slate-600 dark:text-slate-400">
                Semua {cronResult.scannedCount} saham berhasil dipindai. Belum ada saham yang melampaui ambang alert saat ini — memo di bawah menampilkan 3 setup keyakinan tertinggi.
              </div>
            )}
          </section>

          {/* Fund Manager Telegram Memo Preview */}
          {cronResult.memoPreview && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Preview Memo Riset Fund Manager (Format Telegram)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Memuat 4-Filter DNA Historis (Kuartal, Anti-Dilusi, RS vs SPY &amp; Stage, Insider Form 4 P/S), Probabilitas Rencana Akuisisi/Kontrak (%), Radar SEC 8-K/13D, dan Trade Plan ATR.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('memo-preview', cronResult.memoPreview)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {copiedKey === 'memo-preview' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'memo-preview' ? 'Tersalin' : 'Salin Memo'}
                </button>
              </div>
              <pre className="mt-3 max-h-[460px] overflow-auto whitespace-pre-wrap rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {cronResult.memoPreview}
              </pre>
            </section>
          )}
        </div>
      )}

      {/* Turnkey Vercel + cron-job.org Setup Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Panduan Setup GitHub &rarr; Vercel &rarr; Cronjob 5 Menit
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Endpoint <code className="font-mono text-xs">/api/cron</code> otomatis memprioritaskan alert apabila emiten merilis SEC Form 8-K Akuisisi (Item 2.01), Kontrak Material (Item 1.01), atau kepemilikan institusi SC 13D.
        </p>

        <div className="mt-5 space-y-4">
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                1. URL Target untuk cron-job.org (Interval: Setiap 5 Menit)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('vercel-url', vercelTemplateUrl)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copiedKey === 'vercel-url' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'vercel-url' ? 'Tersalin' : 'Salin URL'}
              </button>
            </div>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-slate-100">
              {vercelTemplateUrl}
            </pre>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              URL aktif saat ini untuk pengujian:{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">{cronUrl}</span>
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                2. Header Keamanan Opsional (jika CRON_SECRET diset di Vercel)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('auth-header', 'Authorization: Bearer GANTI_DENGAN_CRON_SECRET')}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copiedKey === 'auth-header' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'auth-header' ? 'Tersalin' : 'Salin Header'}
              </button>
            </div>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-slate-100">
              Authorization: Bearer GANTI_DENGAN_CRON_SECRET
            </pre>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              3. Environment Variables di Vercel (Settings &rarr; Environment Variables)
            </span>
            <ul className="mt-2 space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
              <li>TELEGRAM_BOT_TOKEN &amp; TELEGRAM_CHAT_ID — Wajib untuk kirim Memo Fund Manager ke Telegram</li>
              <li>TELEGRAM_ALWAYS_NOTIFY=false — Set true jika ingin menerima briefing meski 0 alert terpicu</li>
              <li>CRON_SECRET — Token rahasia agar hanya cronjob Anda yang dapat memicu /api/cron</li>
              <li>CRON_SYMBOLS — Daftar ticker kustom dipisah koma (default: 22 saham Small/Mid-Cap)</li>
              <li>DISCORD_WEBHOOK_URL — Opsional untuk kirim notifikasi ke channel Discord</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
