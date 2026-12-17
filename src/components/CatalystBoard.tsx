import { useMemo, useState } from 'react';
import { ConvictionTier, ManagerAction, RiskLevel, ScreenedStock } from '../types/screener.ts';

interface CatalystBoardProps {
  stocks: ScreenedStock[];
  onSelectStock: (stock: ScreenedStock) => void;
}

const TIER_FILTERS: Array<'Semua' | ConvictionTier> = [
  'Semua',
  'Tier 1 · Core',
  'Tier 2 · Rebound',
  'Tier 3 · Biner',
];

const RISK_FILTERS: Array<'Semua' | RiskLevel> = ['Semua', 'Moderat', 'Tinggi', 'Ekstrem'];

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

export function CatalystBoard({ stocks, onSelectStock }: CatalystBoardProps) {
  const [tierFilter, setTierFilter] = useState<'Semua' | ConvictionTier>('Semua');
  const [riskFilter, setRiskFilter] = useState<'Semua' | RiskLevel>('Semua');

  const curatedStocks = useMemo(
    () => stocks.filter((s) => s.sector !== 'Custom'),
    [stocks]
  );

  const regimeSummary = useMemo(() => {
    const strongBuy = curatedStocks.filter((s) => s.managerAction === 'STRONG BUY SETUP').length;
    const accumulate = curatedStocks.filter((s) => s.managerAction === 'ACCUMULATE').length;
    const avoid = curatedStocks.filter((s) => s.managerAction === 'AVOID / HIGH RISK').length;
    const flowAccum = curatedStocks.filter((s) => s.volumeFlowBias === 'Akumulasi').length;
    const avgScore =
      curatedStocks.length > 0
        ? curatedStocks.reduce((acc, s) => acc + s.pillarScore.total, 0) / curatedStocks.length
        : 0;
    return { strongBuy, accumulate, avoid, flowAccum, avgScore };
  }, [curatedStocks]);

  const filtered = useMemo(() => {
    return curatedStocks
      .filter((s) => {
        if (tierFilter !== 'Semua' && s.tier !== tierFilter) return false;
        if (riskFilter !== 'Semua' && s.riskLevel !== riskFilter) return false;
        return true;
      })
      .sort((a, b) => b.pillarScore.total - a.pillarScore.total);
  }, [curatedStocks, tierFilter, riskFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Briefing Fund Manager &amp; Katalis H1 2027
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Arsitektur 3-Tier capital gain (Core Growth, Asymmetric Rebound, dan Binary Multi-Bagger) dengan rencana beli, target, dan stop-loss berbasis ATR live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {TIER_FILTERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tierFilter === tier
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tier === 'Semua' ? 'Semua Tier' : tier}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter tingkat risiko"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as 'Semua' | RiskLevel)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {RISK_FILTERS.map((level) => (
              <option key={level} value={level}>
                {level === 'Semua' ? 'Semua Risiko' : `Risiko ${level}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Macro Regime Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Strong Buy Setup</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {regimeSummary.strongBuy}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Skor 4-Pilar tinggi + R:R ideal
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Zona Accumulate</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-700 dark:text-sky-400">
            {regimeSummary.accumulate}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Kandidat cicil bertahap
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Arus Volume Akumulasi</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.flowAccum} / {curatedStocks.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Rasio volume naik 20H dominan
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Rata-Rata Skor 4-Pilar</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.avgScore.toFixed(0)}/100
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {regimeSummary.avoid} emiten berstatus hindari
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Tidak ada saham pada kombinasi Tier dan risiko ini.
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
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {stock.tier}
                        </span>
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

                      <p className="mt-1 text-xs font-medium text-sky-700 dark:text-sky-400">
                        Makro: {stock.macroTailwind}
                      </p>

                      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {stock.thesis}
                      </p>

                      {/* Inline Fund Manager Trade Plan Strip */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                        <span>
                          Beli ${stock.tradePlan.entryLow.toFixed(2)}–${stock.tradePlan.entryHigh.toFixed(2)}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          TP2 ${stock.tradePlan.target2.toFixed(2)} (+{stock.tradePlan.target2Pct.toFixed(0)}%)
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-red-700 dark:text-red-400">
                          SL ${stock.tradePlan.stopLoss.toFixed(2)} ({stock.tradePlan.stopLossPct.toFixed(0)}%)
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          R:R 1:{stock.tradePlan.riskRewardRatio.toFixed(1)}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-sans text-slate-500 dark:text-slate-400">
                          Alokasi {stock.tradePlan.suggestedAllocation}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-red-700 dark:text-red-400">Risiko:</span>{' '}
                        {stock.keyRisk}
                      </p>
                    </div>

                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className={`text-xs font-bold ${getActionColorClass(stock.managerAction)}`}>
                        {stock.managerAction}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Skor {stock.pillarScore.total}/100
                      </div>
                      <div className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-50">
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
                        {stock.changePercent.toFixed(2)}% · {stock.volumeFlowBias}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {stock.catalystDate} · {stock.horizonLabel}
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
