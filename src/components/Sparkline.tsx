import { PricePoint } from '../types/screener.ts';

interface SparklineProps {
  values: number[];
  positive: boolean;
  width?: number;
  height?: number;
}

export function Sparkline({ values, positive, width = 88, height = 26 }: SparklineProps) {
  if (!values || values.length < 2) {
    return <span className="text-xs text-slate-400 dark:text-slate-600">—</span>;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 2;

  const points = values
    .map((val, idx) => {
      const x = pad + (idx / (values.length - 1)) * (width - pad * 2);
      const y = height - pad - ((val - min) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const stroke = positive ? '#16A34A' : '#DC2626';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="inline-block overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

interface PriceHistoryChartProps {
  history: PricePoint[];
  sma50: number | null;
  sma200: number | null;
  positive: boolean;
}

export function PriceHistoryChart({
  history,
  sma50,
  sma200,
  positive,
}: PriceHistoryChartProps) {
  if (!history || history.length < 2) {
    return (
      <div className="flex h-44 items-center justify-center border border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Data historis 1 tahun belum tersedia.
      </div>
    );
  }

  const width = 520;
  const height = 180;
  const padX = 12;
  const padY = 16;

  const closes = history.map((h) => h.close);
  const extraLevels = [sma50, sma200].filter((v): v is number => v !== null);
  const minVal = Math.min(...closes, ...extraLevels);
  const maxVal = Math.max(...closes, ...extraLevels);
  const range = maxVal - minVal || 1;

  const toX = (idx: number) => padX + (idx / (history.length - 1)) * (width - padX * 2);
  const toY = (val: number) =>
    height - padY - ((val - minVal) / range) * (height - padY * 2);

  const linePoints = history
    .map((pt, idx) => `${toX(idx).toFixed(1)},${toY(pt.close).toFixed(1)}`)
    .join(' ');

  const areaPoints = `${padX},${height - padY} ${linePoints} ${width - padX},${height - padY}`;

  const strokeColor = positive ? '#16A34A' : '#DC2626';
  const fillColor = positive ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.10)';

  const firstDate = history[0]?.date ?? '';
  const midDate = history[Math.floor(history.length / 2)]?.date ?? '';
  const lastDate = history[history.length - 1]?.date ?? '';

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full"
        role="img"
        aria-label="Grafik harga penutupan 1 tahun"
      >
        <polygon points={areaPoints} fill={fillColor} />

        {sma200 !== null && (
          <line
            x1={padX}
            y1={toY(sma200)}
            x2={width - padX}
            y2={toY(sma200)}
            stroke="#94A3B8"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
        )}

        {sma50 !== null && (
          <line
            x1={padX}
            y1={toY(sma50)}
            x2={width - padX}
            y2={toY(sma50)}
            stroke="#D97706"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
        )}

        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />
      </svg>

      <div className="mt-2 flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
        <span>{firstDate}</span>
        <span>{midDate}</span>
        <span>{lastDate}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>Harga 1 Tahun</span>
        {sma50 !== null && (
          <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
            SMA50: ${sma50.toFixed(2)}
          </span>
        )}
        {sma200 !== null && (
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
            SMA200: ${sma200.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}
