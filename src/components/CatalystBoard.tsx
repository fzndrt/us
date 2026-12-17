import { useMemo, useState } from 'react';
import { RiskLevel, ScreenedStock } from '../types/screener.ts';

interface CatalystBoardProps {
  stocks: ScreenedStock[];
  onSelectStock: (stock: ScreenedStock) => void;
}

const RISK_FILTERS: Array<'Semua' | RiskLevel> = ['Semua', 'Moderat', 'Tinggi', 'Ekstrem'];

export function CatalystBoard({ stocks, onSelectStock }: CatalystBoardProps) {
  const [riskFilter, setRiskFilter] = useState<'Semua' | RiskLevel>('Semua');

  const filtered = useMemo(() => {
    const base = stocks.filter((s) => s.sector !== 'Custom');
    if (riskFilter === 'Semua') return base;
    return base.filter((s) => s.riskLevel === riskFilter);
  }, [stocks, riskFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Kalender Katalis & Tesis 6–12 Bulan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ringkasan pemicu bisnis utama dan risiko untuk saham AS berpotensi tinggi sepanjang 2027, dipasangkan dengan harga live.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {RISK_FILTERS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setRiskFilter(level)}
              className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                riskFilter === level
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {level === 'Semua' ? 'Semua Risiko' : `Risiko ${level}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Tidak ada saham pada kategori risiko ini.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((stock) => {
              const isUp = stock.changePercent >= 0;
              return (
                <article
                  key={stock.symbol}
                  onClick={() => onSelectStock(stock)}
                  className="cursor-pointer px-5 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {stock.symbol}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{stock.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{stock.sector}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            stock.riskLevel === 'Ekstrem'
                              ? 'font-medium text-red-700 dark:text-red-400'
                              : stock.riskLevel === 'Tinggi'
                              ? 'font-medium text-amber-700 dark:text-amber-400'
                              : 'font-medium text-emerald-700 dark:text-emerald-400'
                          }
                        >
                          Risiko {stock.riskLevel}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-50">
                        {stock.catalystTitle}
                      </h2>

                      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {stock.thesis}
                      </p>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-red-700 dark:text-red-400">Risiko:</span>{' '}
                        {stock.keyRisk}
                      </p>
                    </div>

                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Jadwal: {stock.catalystDate}
                      </div>
                      <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
                        ${stock.price.toFixed(2)}
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          isUp
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {stock.changePercent.toFixed(2)}% · {stock.signal}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Dari 52M High: {stock.drawdownFromHighPct.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
