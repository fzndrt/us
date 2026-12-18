import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ScreenedStock } from '../types/screener.ts';

interface AllocationRow {
  symbol: string;
  weightPct: number;
  targetGainPct: number;
  stopLossPct: number;
}

interface CapitalSimulatorProps {
  stocks: ScreenedStock[];
  initialSymbol?: string;
}

const CAPITAL_PRESETS = [16, 50, 100, 500];

export function CapitalSimulator({ stocks, initialSymbol }: CapitalSimulatorProps) {
  const [totalCapitalUsd, setTotalCapitalUsd] = useState<number>(16);
  const [usdIdrRate, setUsdIdrRate] = useState<number>(16200);
  const [feeMode, setFeeMode] = useState<'percent' | 'flat'>('percent');
  const [feeValue, setFeeValue] = useState<number>(0.25);

  const [allocations, setAllocations] = useState<AllocationRow[]>(() => {
    if (initialSymbol) {
      return [{ symbol: initialSymbol, weightPct: 100, targetGainPct: 150, stopLossPct: 30 }];
    }
    return [
      { symbol: 'MP', weightPct: 50, targetGainPct: 120, stopLossPct: 25 },
      { symbol: 'LUNR', weightPct: 50, targetGainPct: 180, stopLossPct: 35 },
    ];
  });

  const stockMap = useMemo(
    () => new Map<string, ScreenedStock>(stocks.map((s) => [s.symbol, s])),
    [stocks]
  );

  const totalWeight = allocations.reduce((sum, item) => sum + item.weightPct, 0);

  const computedRows = useMemo(() => {
    const safeWeightSum = totalWeight > 0 ? totalWeight : 100;

    return allocations.map((row) => {
      const live = stockMap.get(row.symbol);
      const price = live?.price ?? 0;
      const normalizedWeight = row.weightPct / safeWeightSum;
      const grossUsd = totalCapitalUsd * normalizedWeight;
      const buyFeeUsd =
        feeMode === 'percent' ? grossUsd * (feeValue / 100) : Math.min(grossUsd, feeValue);
      const netInvestedUsd = Math.max(0, grossUsd - buyFeeUsd);
      const fractionalShares = price > 0 ? netInvestedUsd / price : 0;

      const targetGrossUsd = netInvestedUsd * (1 + row.targetGainPct / 100);
      const sellFeeTargetUsd =
        feeMode === 'percent'
          ? targetGrossUsd * (feeValue / 100)
          : Math.min(targetGrossUsd, feeValue);
      const targetNetUsd = Math.max(0, targetGrossUsd - sellFeeTargetUsd);
      const targetProfitUsd = targetNetUsd - grossUsd;

      const stopGrossUsd = netInvestedUsd * (1 - row.stopLossPct / 100);
      const sellFeeStopUsd =
        feeMode === 'percent' ? stopGrossUsd * (feeValue / 100) : Math.min(stopGrossUsd, feeValue);
      const stopNetUsd = Math.max(0, stopGrossUsd - sellFeeStopUsd);
      const stopLossUsd = stopNetUsd - grossUsd;

      const targetPrice = price > 0 ? price * (1 + row.targetGainPct / 100) : 0;
      const stopPrice = price > 0 ? price * (1 - row.stopLossPct / 100) : 0;
      const breakevenPct =
        netInvestedUsd > 0 ? ((grossUsd - netInvestedUsd + sellFeeStopUsd) / netInvestedUsd) * 100 : 0;

      return {
        row,
        live,
        price,
        grossUsd,
        buyFeeUsd,
        netInvestedUsd,
        fractionalShares,
        targetNetUsd,
        targetProfitUsd,
        stopNetUsd,
        stopLossUsd,
        targetPrice,
        stopPrice,
        breakevenPct,
      };
    });
  }, [allocations, totalCapitalUsd, feeMode, feeValue, stockMap, totalWeight]);

  const totals = useMemo(() => {
    const totalFees = computedRows.reduce((s, r) => s + r.buyFeeUsd, 0);
    const targetEnd = computedRows.reduce((s, r) => s + r.targetNetUsd, 0);
    const targetProfit = targetEnd - totalCapitalUsd;
    const stopEnd = computedRows.reduce((s, r) => s + r.stopNetUsd, 0);
    const stopLoss = stopEnd - totalCapitalUsd;
    const targetRoiPct = totalCapitalUsd > 0 ? (targetProfit / totalCapitalUsd) * 100 : 0;
    const stopRoiPct = totalCapitalUsd > 0 ? (stopLoss / totalCapitalUsd) * 100 : 0;
    return { totalFees, targetEnd, targetProfit, stopEnd, stopLoss, targetRoiPct, stopRoiPct };
  }, [computedRows, totalCapitalUsd]);

  const handleAddRow = () => {
    if (allocations.length >= 4 || stocks.length === 0) return;
    const used = new Set(allocations.map((a) => a.symbol));
    const nextStock = stocks.find((s) => !used.has(s.symbol)) ?? stocks[0];
    setAllocations((prev) => [
      ...prev,
      { symbol: nextStock.symbol, weightPct: 25, targetGainPct: 120, stopLossPct: 30 },
    ]);
  };

  const updateRow = (index: number, patch: Partial<AllocationRow>) => {
    setAllocations((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };

  const removeRow = (index: number) => {
    if (allocations.length <= 1) return;
    setAllocations((prev) => prev.filter((_, idx) => idx !== index));
  };

  const formatIdr = (usd: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(usd * usdIdrRate);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Simulasi Modal Fraksional (Hold 6–12 Bulan)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hitung jumlah lembar saham fraksional, dampak biaya broker/spread pada modal kecil, serta skenario target dan batas rugi.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {CAPITAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTotalCapitalUsd(preset)}
              className={`h-9 rounded-lg px-3 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                totalCapitalUsd === preset
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              ${preset}
            </button>
          ))}
        </div>
      </div>

      {/* Parameter Strip */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label
            htmlFor="sim-capital"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Total Modal (USD)
          </label>
          <input
            id="sim-capital"
            type="number"
            min={1}
            step={1}
            value={totalCapitalUsd}
            onChange={(e) => setTotalCapitalUsd(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-300"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            ≈ {formatIdr(totalCapitalUsd)}
          </div>
        </div>

        <div>
          <label
            htmlFor="sim-idr"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Estimasi Kurs USD/IDR
          </label>
          <input
            id="sim-idr"
            type="number"
            min={10000}
            step={100}
            value={usdIdrRate}
            onChange={(e) => setUsdIdrRate(Math.max(1000, Number(e.target.value) || 16200))}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-300"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Untuk konversi nilai Rupiah
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Tipe Biaya Broker
          </span>
          <div className="mt-1.5 flex h-10 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => {
                setFeeMode('percent');
                setFeeValue(0.25);
              }}
              className={`flex-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                feeMode === 'percent'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Persentase (%)
            </button>
            <button
              type="button"
              onClick={() => {
                setFeeMode('flat');
                setFeeValue(1);
              }}
              className={`flex-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                feeMode === 'flat'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Flat ($/order)
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="sim-fee"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            {feeMode === 'percent' ? 'Biaya + Spread (% per sisi)' : 'Biaya Flat (USD per order)'}
          </label>
          <input
            id="sim-fee"
            type="number"
            min={0}
            step={feeMode === 'percent' ? 0.05 : 0.25}
            value={feeValue}
            onChange={(e) => setFeeValue(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-300"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Total biaya beli: ${totals.totalFees.toFixed(2)}
          </div>
        </div>
      </div>

      {/* KPI Output Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Skenario Target Tercapai (Bersih)
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            ${totals.targetEnd.toFixed(2)}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
            Profit: {totals.targetProfit >= 0 ? '+' : ''}${totals.targetProfit.toFixed(2)} (
            {totals.targetRoiPct >= 0 ? '+' : ''}
            {totals.targetRoiPct.toFixed(1)}%) · {formatIdr(totals.targetEnd)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Skenario Stop-Loss (Batas Risiko)
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-red-700 dark:text-red-400">
            ${totals.stopEnd.toFixed(2)}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
            Rugi: ${totals.stopLoss.toFixed(2)} ({totals.stopRoiPct.toFixed(1)}%) ·{' '}
            {formatIdr(totals.stopEnd)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Efisiensi Biaya pada Modal ${totalCapitalUsd}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {totalCapitalUsd > 0 ? ((totals.totalFees / totalCapitalUsd) * 100).toFixed(2) : '0.00'}%
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {feeMode === 'flat' && totals.totalFees / totalCapitalUsd > 0.05
              ? 'Biaya flat terlalu besar untuk modal ini — gunakan broker berbasis %'
              : 'Struktur biaya efisien untuk transaksi saham fraksional'}
          </div>
        </div>
      </div>

      {/* Allocation Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Komposisi Posisi ({allocations.length} Saham)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total bobot saat ini: {totalWeight}% (otomatis dinormalisasi ke 100% dari modal)
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddRow}
            disabled={allocations.length >= 4 || stocks.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Posisi
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Saham</th>
                <th className="px-4 py-3 font-medium text-right">Harga Live</th>
                <th className="px-4 py-3 font-medium text-right">Bobot (%)</th>
                <th className="px-4 py-3 font-medium text-right">Modal / Lembar</th>
                <th className="px-4 py-3 font-medium text-right">Target Naik (%)</th>
                <th className="px-4 py-3 font-medium text-right">Stop-Loss (%)</th>
                <th className="px-4 py-3 font-medium text-right">Harga Target / SL</th>
                <th className="px-4 py-3 font-medium text-right">Hasil Target</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {computedRows.map((item, idx) => (
                <tr key={`${item.row.symbol}-${idx}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Pilih saham posisi ${idx + 1}`}
                      value={item.row.symbol}
                      onChange={(e) => updateRow(idx, { symbol: e.target.value })}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      {stocks.map((s) => (
                        <option key={s.symbol} value={s.symbol}>
                          {s.symbol} — {s.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {item.price > 0 ? `$${item.price.toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      aria-label="Bobot alokasi persen"
                      min={5}
                      max={100}
                      value={item.row.weightPct}
                      onChange={(e) =>
                        updateRow(idx, { weightPct: Math.max(1, Number(e.target.value) || 0) })
                      }
                      className="h-9 w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 text-right font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      ${item.grossUsd.toFixed(2)}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {item.fractionalShares.toFixed(4)} lbr
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      aria-label="Target kenaikan persen"
                      min={5}
                      max={2000}
                      step={10}
                      value={item.row.targetGainPct}
                      onChange={(e) =>
                        updateRow(idx, {
                          targetGainPct: Math.max(1, Number(e.target.value) || 0),
                        })
                      }
                      className="h-9 w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 text-right font-mono text-xs tabular-nums text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-emerald-400"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      aria-label="Batas stop loss persen"
                      min={5}
                      max={95}
                      step={5}
                      value={item.row.stopLossPct}
                      onChange={(e) =>
                        updateRow(idx, {
                          stopLossPct: Math.max(1, Math.min(99, Number(e.target.value) || 0)),
                        })
                      }
                      className="h-9 w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 text-right font-mono text-xs tabular-nums text-red-700 dark:border-slate-700 dark:bg-slate-950 dark:text-red-400"
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    <div className="text-emerald-700 dark:text-emerald-400">
                      TP ${item.targetPrice.toFixed(2)}
                    </div>
                    <div className="text-red-700 dark:text-red-400">
                      SL ${item.stopPrice.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                      ${item.targetNetUsd.toFixed(2)}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {item.targetProfitUsd >= 0 ? '+' : ''}${item.targetProfitUsd.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      disabled={allocations.length <= 1}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-red-400"
                      aria-label="Hapus baris simulasi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
