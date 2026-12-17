import { ArrowUpRight, Calculator, Trash2, X } from 'lucide-react';
import { ScreenedStock } from '../types/screener.ts';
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

export function StockDetailDrawer({
  stock,
  isCustom,
  onClose,
  onSimulate,
  onRemoveCustom,
}: StockDetailDrawerProps) {
  if (!stock) return null;

  const isUp = stock.changePercent >= 0;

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
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{stock.exchange}</span>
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
          {/* Live Price Summary */}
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
              <div className="text-xs text-slate-500 dark:text-slate-400">Sinyal Screener</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {stock.signal}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Sumber: {stock.dataSource === 'yahoo' ? 'Yahoo Finance' : 'Stooq'}
              </div>
            </div>
          </div>

          {/* 1Y Chart */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Pergerakan 1 Tahun & Garis Tren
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
                Posisi {stock.rangePositionPct.toFixed(0)}%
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

          {/* Technical Metrics Table */}
          <section className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Indikator Teknikal Hold 6–12 Bulan
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">RSI (14 Hari)</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {stock.rsi14 !== null ? stock.rsi14.toFixed(1) : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Diskon dari 52M High</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {stock.drawdownFromHighPct.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Jarak ke 52M High</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                  +{stock.impliedUpsidePct?.toFixed(1) ?? '0.0'}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Return 6 Bulan</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {formatSignedPct(stock.return6mPct)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Return 1 Tahun</div>
                <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {formatSignedPct(stock.return1yPct)}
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
                <div className="text-xs text-slate-500 dark:text-slate-400">Alasan Sinyal</div>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {stock.signalReasons.map((reason) => (
                    <li key={reason}>• {reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Catalyst & Risk Thesis */}
          <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Katalis Utama (6–12 Bulan)</span>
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
                Risiko Utama yang Wajib Dipantau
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
