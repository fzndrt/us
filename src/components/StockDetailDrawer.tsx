import { ArrowUpRight, Calculator, FileCheck2, Trash2, X } from 'lucide-react';
import { ManagerAction, ScreenedStock } from '../types/screener.ts';
import { PriceHistoryChart } from './Sparkline.tsx';

interface StockDetailDrawerProps {
  stock: ScreenedStock | null;
  isCustom: boolean;
  onClose: () => void;
  onSimulate: (symbol: string) => void;
  onRemoveCustom: (symbol: string) => void;
}

function formatCompactNumber(val: number): string {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return String(val);
}

function formatCompactMoney(val: number | null): string {
  if (val === null) return '—';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) return `${sign}$${(abs / 1_000_000_000_000).toFixed(2)}T`;
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatSignedPct(val: number | null): string {
  if (val === null) return '—';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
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
      return 'text-slate-700 dark:text-slate-300';
  }
}

export function StockDetailDrawer({
  stock,
  isCustom,
  onClose,
  onSimulate,
  onRemoveCustom,
}: StockDetailDrawerProps) {
  if (!stock) return null;

  const isUp = stock.changePercent >= 0;
  const v = stock.verified;
  const totalAnalysts = v.analystBuyCount + v.analystHoldCount + v.analystSellCount;

  const pillars = [
    { label: 'Fundamental & Neraca', value: stock.pillarScore.fundamental, max: 20 },
    { label: 'Ruang Cap & Valuasi', value: stock.pillarScore.runway, max: 20 },
    { label: 'Radar SEC & Katalis', value: stock.pillarScore.secCatalyst, max: 20 },
    { label: 'Teknikal & R:R', value: stock.pillarScore.technical, max: 20 },
    { label: 'Flow & Supply', value: stock.pillarScore.flow, max: 20 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-drawer-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{stock.exchange}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{stock.tier}</span>
              <span aria-hidden="true">·</span>
              <span>{stock.sector}</span>
              <span aria-hidden="true">·</span>
              <span>Risiko {stock.riskLevel}</span>
            </div>
            <h2
              id="stock-drawer-title"
              className="mt-1 truncate text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              <span className="font-mono">{stock.symbol}</span> — {stock.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Tutup panel detail"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 px-6 py-5">
          {/* Live Price & Manager Conviction Summary */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
            <div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                ${stock.price.toFixed(2)}
              </div>
              <div
                className={`mt-1 font-mono text-sm font-medium tabular-nums ${
                  isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                }`}
              >
                {isUp ? '+' : ''}
                {stock.change.toFixed(2)} ({isUp ? '+' : ''}
                {stock.changePercent.toFixed(2)}%) hari ini
              </div>
            </div>
            <div className="text-right">
              <div className={`text-sm font-bold ${getActionColorClass(stock.managerAction)}`}>
                {stock.managerAction}
              </div>
              <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                Skor 5-Pilar: {stock.pillarScore.total}/100
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Cap {formatCompactMoney(v.marketCapUsd)} · {v.marketCapBucket}
              </div>
            </div>
          </div>

          {/* 5-Pillar Transparent Conviction Breakdown */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Rincian Skor Keyakinan 5-Pilar (Terverifikasi)
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Total {stock.pillarScore.total} / 100
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pillars.map((p) => {
                const pct = Math.max(4, Math.min(100, (p.value / p.max) * 100));
                return (
                  <div key={p.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{p.label}</span>
                      <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {p.value}/{p.max}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${
                          p.value >= 15
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : p.value >= 10
                            ? 'bg-sky-600 dark:bg-sky-400'
                            : 'bg-slate-500 dark:bg-slate-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Filter Historical Multibagger DNA */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                DNA Multibagger Historis (4 Filter Semesteran–Tahunan)
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Data Kuartalan, Cash Flow, SPY &amp; SEC XML
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3.5 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  1. Akselerasi Kuartalan {v.latestQuarterDate ? `(${v.latestQuarterDate})` : ''}
                </div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    v.quarterlyTrendLabel === 'Akselerasi Kuat' || v.quarterlyTrendLabel === 'Infleksi Positif'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.quarterlyTrendLabel === 'Melambat'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {v.quarterlyTrendLabel}
                  {v.operatingLeverageInflection ? ' · Operating Leverage ↑' : ''}
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Rev Q {formatCompactMoney(v.quarterlyRevLatestUsd)} · QoQ {formatSignedPct(v.quarterlyRevQoQPct)} · 3Q {formatSignedPct(v.quarterlyRev3QChangePct)}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  2. Disiplin Anti-Dilusi (Cash Flow)
                </div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    v.dilutionStatus === 'Anti-Dilusi / Buyback'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.dilutionStatus === 'Dilusi Tinggi (Waspada)'
                      ? 'text-red-700 dark:text-red-400'
                      : v.dilutionStatus === 'Dilusi Sedang'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {v.dilutionStatus}
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {v.dilutionPctOfCap !== null
                    ? `${v.dilutionPctOfCap < 0 ? 'Buyback' : 'Emisi'} ${Math.abs(v.dilutionPctOfCap).toFixed(1)}% Cap`
                    : 'Emisi —'}
                  {' · '}OCF {formatCompactMoney(v.operatingCashFlowUsd)}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  3. Relative Strength vs S&amp;P 500 &amp; Stage
                </div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    stock.stageStatus === 'Stage 2 · Uptrend Institusional'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : stock.stageStatus === 'Stage 1 · Base Akumulasi'
                      ? 'text-sky-700 dark:text-sky-400'
                      : stock.stageStatus === 'Stage 4 · Downtrend'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {stock.stageStatus}
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  RS 6B {formatSignedPct(stock.rsVsSpy6mPct)} · RS 1T {formatSignedPct(stock.rsVsSpy1yPct)} vs SPY
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  4. Insider SEC Form 4 (Buy P vs Sell S · 60H)
                </div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    v.insiderSignal === 'Net Insider Buy (P)'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.insiderSignal === 'Net Insider Sell (S)'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {v.insiderSignal}
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Buy: {v.insiderBuyCount60d} ({formatCompactMoney(v.insiderBuyValueUsd)}) · Sell: {v.insiderSellCount60d} ({formatCompactMoney(v.insiderSellValueUsd)})
                </div>
              </div>
            </div>
          </section>

          {/* Pending Acquisition / Contract / Regulatory Deal Probability */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Rencana Akuisisi / Kontrak &amp; Probabilitas Terjadi
                </h3>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {stock.pendingDeal.dealType} · {stock.pendingDeal.status}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <span
                  className={`text-lg font-bold ${
                    stock.pendingDeal.probabilityPct >= 70
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : stock.pendingDeal.probabilityPct >= 50
                      ? 'text-sky-700 dark:text-sky-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {stock.pendingDeal.probabilityPct}%
                </span>
                <div className="font-sans text-xs text-slate-500 dark:text-slate-400">
                  {stock.pendingDeal.probabilityLabel}
                </div>
              </div>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full ${
                  stock.pendingDeal.probabilityPct >= 70
                    ? 'bg-emerald-600 dark:bg-emerald-400'
                    : stock.pendingDeal.probabilityPct >= 50
                    ? 'bg-sky-600 dark:bg-sky-400'
                    : 'bg-amber-600 dark:bg-amber-400'
                }`}
                style={{ width: `${Math.max(5, Math.min(100, stock.pendingDeal.probabilityPct))}%` }}
              />
            </div>

            <div className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {stock.pendingDeal.headline}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {stock.pendingDeal.explanation}
            </p>

            <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">Dasar Skor Probabilitas:</span>{' '}
              {stock.pendingDeal.probabilityBasis}
            </div>

            {stock.pendingDeal.supportingFactors.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {stock.pendingDeal.supportingFactors.map((factor) => (
                  <li key={factor}>• {factor}</li>
                ))}
              </ul>
            )}

            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-medium text-red-700 dark:text-red-400">Penghambat / Risiko Batal:</span>{' '}
              {stock.pendingDeal.blockingRisk}
            </p>
          </section>

          {/* Verified Corporate Financials & Third-Party Consensus */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Data Keuangan &amp; Verifikasi Pihak Ketiga
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {v.financialPeriod ? `Periode ${v.financialPeriod}` : 'Data Live Nasdaq'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Market Cap &amp; Ruang</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCompactMoney(v.marketCapUsd)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{v.marketCapBucket}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Kesehatan Neraca</div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    v.financialHealthGrade === 'Sehat (Net Cash)'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.financialHealthGrade === 'Waspada Utang'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {v.financialHealthGrade}
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Kas {formatCompactMoney(v.cashAndStInvUsd)} · Utang {formatCompactMoney(v.totalDebtUsd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Revenue &amp; Pertumbuhan</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCompactMoney(v.revenueUsd)}
                </div>
                <div
                  className={`font-mono text-xs tabular-nums ${
                    v.revenueGrowthYoY !== null && v.revenueGrowthYoY >= 20
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  YoY {formatSignedPct(v.revenueGrowthYoY)} · GM {v.grossMarginPct !== null ? `${v.grossMarginPct.toFixed(0)}%` : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Valuasi Price / Sales</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {v.priceToSales !== null ? `${v.priceToSales.toFixed(1)}x` : '—'}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Konsensus Analis Wall Street
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {v.analystTargetAvg !== null ? `$${v.analystTargetAvg.toFixed(2)}` : '—'}
                  {stock.analystUpsidePct !== null && (
                    <span
                      className={`ml-1.5 text-xs ${
                        stock.analystUpsidePct >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      ({formatSignedPct(stock.analystUpsidePct)})
                    </span>
                  )}
                  {v.analystTargetHigh !== null && (
                    <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                      High ${v.analystTargetHigh.toFixed(2)}
                    </span>
                  )}
                </div>
                {totalAnalysts > 0 && (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Buy {v.analystBuyCount} · Hold {v.analystHoldCount} · Sell {v.analystSellCount}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Official SEC EDGAR Regulatory Radar */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Radar Dokumen Resmi SEC EDGAR (90 Hari)
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Form 4 (30H): {v.insiderFilings30d} · {v.insiderSignal}
              </span>
            </div>

            {v.secFilings.length > 0 ? (
              <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800/80 dark:border-slate-800/80">
                {v.secFilings.map((f, idx) => (
                  <div
                    key={`${f.form}-${f.filingDate}-${idx}`}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {f.form}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span
                          className={
                            f.isHighImpact
                              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {f.category}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {f.filingDate}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {f.summary}
                      </p>
                    </div>
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      SEC
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Tidak ada filing 8-K akuisisi/kontrak material atau 13D/G dalam 90 hari terakhir (atau emiten asing non-EDGAR 8-K).
              </p>
            )}
          </section>

          {/* ATR-Based Trade Plan */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Rencana Eksekusi (ATR 14H &amp; Target Konsensus)
              </h3>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                R:R 1 : {stock.tradePlan.riskRewardRatio.toFixed(2)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Area Beli Ideal</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  ${stock.tradePlan.entryLow.toFixed(2)} – ${stock.tradePlan.entryHigh.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Target 1 (TP1)</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  ${stock.tradePlan.target1.toFixed(2)} (+{stock.tradePlan.target1Pct.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Target 2 (TP2)</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  ${stock.tradePlan.target2.toFixed(2)} (+{stock.tradePlan.target2Pct.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Stop-Loss (ATR)</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-red-700 dark:text-red-400">
                  ${stock.tradePlan.stopLoss.toFixed(2)} ({stock.tradePlan.stopLossPct.toFixed(1)}%)
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">Porsi Disarankan</div>
                <div className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {stock.tradePlan.suggestedAllocation}
                </div>
              </div>
            </div>
          </section>

          {/* 1Y Chart */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Pergerakan 1 Tahun &amp; Garis Tren
            </h3>
            <PriceHistoryChart
              history={stock.history}
              sma50={stock.sma50}
              sma200={stock.sma200}
              positive={(stock.return1yPct ?? stock.changePercent) >= 0}
            />
          </section>

          {/* Quantitative Technical Metrics Grid */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Indikator Teknikal &amp; Arus Volume Live
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">RSI (14 Hari)</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {stock.rsi14 !== null ? stock.rsi14.toFixed(1) : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">MACD Histogram</div>
                <div
                  className={`mt-0.5 font-mono font-medium tabular-nums ${
                    stock.macdHistogram === null
                      ? 'text-slate-400'
                      : stock.macdHistogram >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {stock.macdHistogram !== null
                    ? `${stock.macdHistogram >= 0 ? '+' : ''}${stock.macdHistogram.toFixed(3)}`
                    : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Arus Volume 20H</div>
                <div
                  className={`mt-0.5 font-mono text-xs font-medium tabular-nums ${
                    stock.volumeFlowBias === 'Akumulasi'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : stock.volumeFlowBias === 'Distribusi'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {stock.volumeFlowBias} ({stock.upDownVolumeRatio.toFixed(2)}x)
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">ATR 14H / Volatilitas</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {stock.atrPct !== null ? `${stock.atrPct.toFixed(1)}%` : '—'}
                  {stock.annualizedVolPct !== null ? ` · ${stock.annualizedVolPct.toFixed(0)}%/thn` : ''}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Return 3B / 6B</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {formatSignedPct(stock.return3mPct)} / {formatSignedPct(stock.return6mPct)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Volume / Rata2 30H</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCompactNumber(stock.volume)} ({stock.volumeRatio.toFixed(2)}x)
                </div>
              </div>
            </div>

            {stock.signalReasons.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Faktor Utama Penilaian Mesin
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {stock.signalReasons.map((reason) => (
                    <li key={reason}>• {reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Supply Bottleneck, Macro Tailwind & Risk */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Supply Bottleneck &amp; Kelangkaan Struktural
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {stock.supplyBottleneck}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800/80">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Katalis Utama ({stock.horizonLabel})</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {stock.catalystDate}
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {stock.catalystTitle}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {stock.thesis}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800/80">
              <div className="text-xs font-medium text-red-700 dark:text-red-400">
                Risiko Utama &amp; Invalidation Thesis
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {stock.keyRisk}
              </p>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulate(stock.symbol)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <Calculator className="h-3.5 w-3.5" />
              Simulasi Modal
            </button>
            <a
              href={`https://finance.yahoo.com/quote/${encodeURIComponent(stock.symbol)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Yahoo Finance
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {isCustom && (
            <button
              type="button"
              onClick={() => {
                onRemoveCustom(stock.symbol);
                onClose();
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Kustom
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
