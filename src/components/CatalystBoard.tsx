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

type DnaStageFilter =
  | 'all'
  | 'stage2'
  | 'stage1'
  | 'dealHigh'
  | 'accelerating'
  | 'antiDilution';

export function CatalystBoard({ stocks, onSelectStock }: CatalystBoardProps) {
  const [tierFilter, setTierFilter] = useState<'Semua' | ConvictionTier>('Semua');
  const [riskFilter, setRiskFilter] = useState<'Semua' | RiskLevel>('Semua');
  const [dnaFilter, setDnaFilter] = useState<DnaStageFilter>('all');

  const curatedStocks = useMemo(
    () => stocks.filter((s) => s.sector !== 'Custom'),
    [stocks]
  );

  const regimeSummary = useMemo(() => {
    const stage2Count = curatedStocks.filter(
      (s) => s.stageStatus === 'Stage 2 · Uptrend Institusional'
    ).length;
    const highProbDeals = curatedStocks.filter(
      (s) => s.pendingDeal.probabilityPct >= 65
    ).length;
    const acceleratingCount = curatedStocks.filter(
      (s) =>
        s.verified.quarterlyTrendLabel === 'Akselerasi Kuat' ||
        s.verified.quarterlyTrendLabel === 'Infleksi Positif'
    ).length;
    const secFresh = curatedStocks.filter((s) => s.verified.hasFreshMajorFiling).length;
    return { stage2Count, highProbDeals, acceleratingCount, secFresh };
  }, [curatedStocks]);

  const filtered = useMemo(() => {
    return curatedStocks
      .filter((s) => {
        if (tierFilter !== 'Semua' && s.tier !== tierFilter) return false;
        if (riskFilter !== 'Semua' && s.riskLevel !== riskFilter) return false;
        if (dnaFilter === 'stage2' && s.stageStatus !== 'Stage 2 · Uptrend Institusional')
          return false;
        if (dnaFilter === 'stage1' && s.stageStatus !== 'Stage 1 · Base Akumulasi')
          return false;
        if (dnaFilter === 'dealHigh' && s.pendingDeal.probabilityPct < 65) return false;
        if (
          dnaFilter === 'accelerating' &&
          s.verified.quarterlyTrendLabel !== 'Akselerasi Kuat' &&
          s.verified.quarterlyTrendLabel !== 'Infleksi Positif'
        )
          return false;
        if (
          dnaFilter === 'antiDilution' &&
          s.verified.dilutionStatus !== 'Anti-Dilusi / Buyback' &&
          s.verified.dilutionStatus !== 'Dilusi Rendah'
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        if (a.verified.hasFreshMajorFiling !== b.verified.hasFreshMajorFiling) {
          return a.verified.hasFreshMajorFiling ? -1 : 1;
        }
        if (b.pendingDeal.probabilityPct !== a.pendingDeal.probabilityPct) {
          return b.pendingDeal.probabilityPct - a.pendingDeal.probabilityPct;
        }
        return b.pillarScore.total - a.pillarScore.total;
      });
  }, [curatedStocks, tierFilter, riskFilter, dnaFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Rencana Akuisisi / Kontrak, Probabilitas &amp; Radar SEC EDGAR
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Untuk horizon pegang semesteran hingga tahunan: mengukur secara transparan seberapa besar peluang setiap rencana akuisisi, kontrak, atau izin regulasi terjadi berdasarkan data live SEC 8-K, kas, anti-dilusi, dan Form 4 insider.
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
            aria-label="Filter DNA Multibagger dan peluang deal"
            value={dnaFilter}
            onChange={(e) => setDnaFilter(e.target.value as DnaStageFilter)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">Semua DNA &amp; Deal</option>
            <option value="dealHigh">Peluang Deal &ge;65%</option>
            <option value="stage2">Stage 2 · Uptrend</option>
            <option value="stage1">Stage 1 · Base Akumulasi</option>
            <option value="accelerating">Akselerasi Kuartalan</option>
            <option value="antiDilution">Anti-Dilusi / Dilusi Rendah</option>
          </select>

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
          <div className="text-xs text-slate-500 dark:text-slate-400">Peluang Deal &ge;65%</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {regimeSummary.highProbDeals} / {curatedStocks.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Rencana kontrak / M&amp;A / izin probabilitas kuat
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Stage 2 Uptrend (Minervini)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-700 dark:text-sky-400">
            {regimeSummary.stage2Count}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Harga &gt; SMA50 &gt; SMA200 + RS positif
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Akselerasi / Infleksi Kuartal</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.acceleratingCount} / {curatedStocks.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Revenue kuartalan akselerasi / margin membaik
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Filing SEC 8-K/13D Baru</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {regimeSummary.secFresh}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Akuisisi, kontrak, atau 13D &le;14H
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Tidak ada saham pada kombinasi Tier, DNA, dan risiko ini.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((stock) => {
              const isUp = stock.changePercent >= 0;
              const v = stock.verified;
              const deal = stock.pendingDeal;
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
                        <span
                          className={
                            stock.stageStatus === 'Stage 2 · Uptrend Institusional'
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : stock.stageStatus === 'Stage 1 · Base Akumulasi'
                              ? 'font-medium text-sky-700 dark:text-sky-400'
                              : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {stock.stageStatus}
                        </span>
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

                      {/* Pending Deal / Acquisition / Contract Probability Assessment */}
                      <div className="mt-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                            {deal.headline}
                          </h2>
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              deal.probabilityPct >= 70
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : deal.probabilityPct >= 50
                                ? 'text-sky-700 dark:text-sky-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            Peluang Terjadi {deal.probabilityPct}% · {deal.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {deal.explanation}
                        </p>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-slate-700 dark:text-slate-300">Dasar Skor:</span>{' '}
                          {deal.probabilityBasis}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-red-700 dark:text-red-400">Penghambat:</span>{' '}
                          {deal.blockingRisk}
                        </div>
                      </div>

                      {/* 4-Filter Historical DNA Strip */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span>
                          Kuartal:{' '}
                          <strong
                            className={
                              v.quarterlyTrendLabel === 'Akselerasi Kuat' || v.quarterlyTrendLabel === 'Infleksi Positif'
                                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }
                          >
                            {v.quarterlyTrendLabel}
                            {v.quarterlyRevQoQPct !== null
                              ? ` (${v.quarterlyRevQoQPct >= 0 ? '+' : ''}${v.quarterlyRevQoQPct.toFixed(0)}% QoQ)`
                              : ''}
                          </strong>
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span>
                          Dilusi:{' '}
                          <strong
                            className={
                              v.dilutionStatus === 'Anti-Dilusi / Buyback'
                                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                : v.dilutionStatus === 'Dilusi Tinggi (Waspada)'
                                ? 'font-medium text-red-700 dark:text-red-400'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }
                          >
                            {v.dilutionStatus}
                          </strong>
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-mono tabular-nums">
                          RS 6B vs SPY:{' '}
                          <strong
                            className={
                              stock.rsVsSpy6mPct !== null && stock.rsVsSpy6mPct >= 0
                                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                : 'font-medium text-red-700 dark:text-red-400'
                            }
                          >
                            {stock.rsVsSpy6mPct !== null
                              ? `${stock.rsVsSpy6mPct >= 0 ? '+' : ''}${stock.rsVsSpy6mPct.toFixed(1)}%`
                              : '—'}
                          </strong>
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span>
                          Form 4:{' '}
                          <strong
                            className={
                              v.insiderSignal === 'Net Insider Buy (P)'
                                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                : v.insiderSignal === 'Net Insider Sell (S)'
                                ? 'font-medium text-amber-700 dark:text-amber-400'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }
                          >
                            {v.insiderSignal}
                          </strong>
                        </span>
                      </div>

                      {topSec && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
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

                      {/* Verified Trade Plan Strip */}
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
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
