import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ConvictionTier, ManagerAction, RiskLevel, ScreenedStock } from '../types/screener.ts';

interface CatalystBoardProps {
  stocks: ScreenedStock[];
  onSelectStock: (stock: ScreenedStock) => void;
}

const TIER_FILTERS: Array<'Semua' | ConvictionTier> = [
  'Semua',
  'Tier 1 · Supply Bottleneck',
  'Tier 2 · Asymmetric Inflection',
  'Tier 3 · Micro/Small Biner',
];

const RISK_FILTERS: Array<'Semua' | RiskLevel> = ['Semua', 'Moderat', 'Tinggi', 'Ekstrem'];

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

export function CatalystBoard({ stocks, onSelectStock }: CatalystBoardProps) {
  const [tierFilter, setTierFilter] = useState<'Semua' | ConvictionTier>('Semua');
  const [riskFilter, setRiskFilter] = useState<'Semua' | RiskLevel>('Semua');

  const curatedStocks = useMemo(
    () => stocks.filter((s) => s.sector !== 'Custom'),
    [stocks]
  );

  const regimeSummary = useMemo(() => {
    const strongBuy = curatedStocks.filter((s) => s.managerAction === 'STRONG BUY SETUP').length;
    const secFresh = curatedStocks.filter((s) => s.verified.hasFreshMajorFiling).length;
    const netCashCount = curatedStocks.filter(
      (s) => s.verified.financialHealthGrade === 'Sehat (Net Cash)'
    ).length;
    const avgScore =
      curatedStocks.length > 0
        ? curatedStocks.reduce((acc, s) => acc + s.pillarScore.total, 0) / curatedStocks.length
        : 0;
    return { strongBuy, secFresh, netCashCount, avgScore };
  }, [curatedStocks]);

  const filtered = useMemo(() => {
    return curatedStocks
      .filter((s) => {
        if (tierFilter !== 'Semua' && s.tier !== tierFilter) return false;
        if (riskFilter !== 'Semua' && s.riskLevel !== riskFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.verified.hasFreshMajorFiling !== b.verified.hasFreshMajorFiling) {
          return a.verified.hasFreshMajorFiling ? -1 : 1;
        }
        return b.pillarScore.total - a.pillarScore.total;
      });
  }, [curatedStocks, tierFilter, riskFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Briefing Supply Bottleneck &amp; Radar SEC EDGAR
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Fokus khusus Small &amp; Mid-Cap ($88M–$15B) dengan ruang ekspansi besar, diverifikasi langsung dari laporan keuangan Nasdaq, konsensus analis Wall Street, dan dokumen resmi SEC 8-K/13D.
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

      {/* Verified Regime Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Strong Buy Setup</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {regimeSummary.strongBuy}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Skor 5-Pilar tinggi + R:R ideal
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Filing SEC 8-K/13D Baru</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-700 dark:text-sky-400">
            {regimeSummary.secFresh}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Akuisisi, kontrak, atau 13D &le;14H
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Neraca Sehat (Net Cash)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.netCashCount} / {curatedStocks.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Kas terverifikasi melebihi utang
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Rata-Rata Skor 5-Pilar</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.avgScore.toFixed(0)}/100
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Semua emiten &le;$16B Market Cap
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
              const v = stock.verified;
              const topSec = v.secFilings[0] ?? null;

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
                        <span className="font-mono font-medium tabular-nums text-slate-700 dark:text-slate-300">
                          Cap {formatCompactMoney(v.marketCapUsd)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{stock.tier}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            v.financialHealthGrade === 'Sehat (Net Cash)'
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : v.financialHealthGrade === 'Waspada Utang'
                              ? 'font-medium text-red-700 dark:text-red-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }
                        >
                          {v.financialHealthGrade}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-50">
                        {stock.catalystTitle}
                      </h2>

                      <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Supply Bottleneck: {stock.supplyBottleneck}
                      </p>

                      {topSec && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={
                              topSec.isHighImpact
                                ? 'font-semibold text-sky-700 dark:text-sky-400'
                                : 'font-medium text-slate-600 dark:text-slate-400'
                            }
                          >
                            SEC EDGAR ({topSec.filingDate}): {topSec.form} · {topSec.category}
                          </span>
                          <a
                            href={topSec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-0.5 text-sky-700 hover:underline dark:text-sky-400"
                          >
                            Verifikasi
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      )}

                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {stock.thesis}
                      </p>

                      {/* Verified Financial & Trade Plan Strip */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                        <span>
                          Rev {formatCompactMoney(v.revenueUsd)}
                          {v.revenueGrowthYoY !== null
                            ? ` (${v.revenueGrowthYoY >= 0 ? '+' : ''}${v.revenueGrowthYoY.toFixed(0)}% YoY)`
                            : ''}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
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
                      </div>

                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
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
                      {v.analystTargetAvg !== null && stock.analystUpsidePct !== null && (
                        <div className="mt-1 text-xs text-sky-700 dark:text-sky-400">
                          Analis ${v.analystTargetAvg.toFixed(2)} ({stock.analystUpsidePct >= 0 ? '+' : ''}
                          {stock.analystUpsidePct.toFixed(0)}%)
                        </div>
                      )}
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
