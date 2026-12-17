import { ArrowUpRight, Calculator, Trash2, X } from 'lucide-react';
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
  const pillars = [
    { label: 'Tren & Momentum', value: stock.pillarScore.trend, max: 25 },
    { label: 'Diskon & R:R', value: stock.pillarScore.valuation, max: 25 },
    { label: 'Arus Volume', value: stock.pillarScore.flow, max: 25 },
    { label: 'Katalis Makro', value: stock.pillarScore.catalyst, max: 25 },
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
                Skor 4-Pilar: {stock.pillarScore.total}/100
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Horizon {stock.horizonLabel} · {stock.signal}
              </div>
            </div>
          </div>

          {/* 4-Pillar Transparent Conviction Breakdown */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Rincian Skor Keyakinan 4-Pilar
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Total {stock.pillarScore.total} / 100
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4">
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
                          p.value >= 18
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : p.value >= 12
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

          {/* ATR-Based Trade Plan */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Rencana Eksekusi (Berbasis ATR 14H &amp; 52M)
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
                <div className="text-xs text-slate-500 dark:text-slate-400">Alokasi Portofolio Disarankan</div>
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

          {/* 52W Range Bar */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Rentang 52 Minggu</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                Posisi {stock.rangePositionPct.toFixed(0)}% · Diskon {stock.drawdownFromHighPct.toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-slate-900 dark:bg-slate-200"
                style={{ width: `${Math.max(4, Math.min(100, stock.rangePositionPct))}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              <span>Low: ${stock.fiftyTwoWeekLow.toFixed(2)}</span>
              <span>High: ${stock.fiftyTwoWeekHigh.toFixed(2)}</span>
            </div>
          </section>

          {/* Quantitative Technical Metrics Grid */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Indikator Kuantitatif Live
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
                  Catatan Kuantitatif Mesin
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {stock.signalReasons.map((reason) => (
                    <li key={reason}>• {reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Macro Tailwind, Catalyst & Risk Thesis */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div>
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Pendorong Makro &amp; Sektoral
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {stock.macroTailwind}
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
