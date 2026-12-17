import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calculator,
  CalendarClock,
  Clock3,
  Download,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { CapitalSimulator } from './components/CapitalSimulator.tsx';
import { CatalystBoard } from './components/CatalystBoard.tsx';
import { CronDeployPanel } from './components/CronDeployPanel.tsx';
import { Sparkline } from './components/Sparkline.tsx';
import { StockDetailDrawer } from './components/StockDetailDrawer.tsx';
import {
  ActiveTab,
  AlertThresholds,
  ScreenedStock,
  ScreenerResponse,
  SectorKey,
  SignalLabel,
} from './types/screener.ts';

const STORAGE_CUSTOM_SYMBOLS = 'meridian_custom_symbols_v1';
const STORAGE_THRESHOLDS = 'meridian_alert_thresholds_v1';
const STORAGE_THEME = 'meridian_theme_v1';

const DEFAULT_WATCHLIST = [
  'MU',
  'NVDA',
  'TSM',
  'AMD',
  'PLTR',
  'LUNR',
  'ASTS',
  'RKLB',
  'QURE',
  'BLTE',
  'AXSM',
  'QBTS',
  'RGTI',
  'IONQ',
  'OKLO',
  'SMR',
  'GEV',
  'BE',
];

const SECTORS: Array<'Semua' | SectorKey> = [
  'Semua',
  'AI & Semikonduktor',
  'Space & Defense',
  'Biotech PDUFA',
  'Quantum Computing',
  'Nuclear & Power',
  'Custom',
];

const SIGNALS: Array<'Semua' | SignalLabel> = [
  'Semua',
  'Oversold Rebound',
  'Accumulation',
  'Breakout',
  'Neutral',
  'Overbought',
  'High Risk',
];

type SortField =
  | 'symbol'
  | 'price'
  | 'changePercent'
  | 'drawdownFromHighPct'
  | 'rsi14'
  | 'return6mPct'
  | 'volumeRatio';

const TAB_LABELS: Record<ActiveTab, string> = {
  screener: 'Screener Saham AS',
  catalysts: 'Katalis 2027',
  simulator: 'Simulasi Modal',
  cron: 'Cronjob & Deploy',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getSignalColorClass(signal: SignalLabel): string {
  switch (signal) {
    case 'Breakout':
    case 'Oversold Rebound':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Accumulation':
      return 'text-sky-700 dark:text-sky-400';
    case 'Overbought':
      return 'text-amber-700 dark:text-amber-400';
    case 'High Risk':
      return 'text-red-700 dark:text-red-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_THEME, true)
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('screener');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [customSymbols, setCustomSymbols] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_CUSTOM_SYMBOLS, [])
  );
  const [thresholds, setThresholds] = useState<AlertThresholds>(() =>
    readStorage<AlertThresholds>(STORAGE_THRESHOLDS, {
      rsiOversold: 35,
      dailyMovePct: 5,
      volumeSpike: 1.8,
    })
  );

  const [stocks, setStocks] = useState<ScreenedStock[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [failedSymbols, setFailedSymbols] = useState<string[]>([]);

  // Screener Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'Semua' | SectorKey>('Semua');
  const [signalFilter, setSignalFilter] = useState<'Semua' | SignalLabel>('Semua');
  const [rsiFilter, setRsiFilter] = useState<'all' | 'oversold' | 'healthy' | 'overbought'>('all');
  const [sortField, setSortField] = useState<SortField>('changePercent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Add ticker input
  const [newTicker, setNewTicker] = useState('');
  const [tickerNotice, setTickerNotice] = useState<string | null>(null);

  // Detail Drawer & Simulator preselect
  const [selectedStock, setSelectedStock] = useState<ScreenedStock | null>(null);
  const [simulatorSymbol, setSimulatorSymbol] = useState<string | undefined>(undefined);

  // Optional 5-minute client auto-refresh
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);
  const [nextRefreshSeconds, setNextRefreshSeconds] = useState<number>(300);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(STORAGE_THEME, JSON.stringify(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_SYMBOLS, JSON.stringify(customSymbols));
    } catch {
      // Ignore storage errors
    }
  }, [customSymbols]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_THRESHOLDS, JSON.stringify(thresholds));
    } catch {
      // Ignore storage errors
    }
  }, [thresholds]);

  const allSymbols = useMemo(
    () => Array.from(new Set([...DEFAULT_WATCHLIST, ...customSymbols])),
    [customSymbols]
  );

  const loadScreener = useCallback(
    async (bypassCache = false) => {
      if (stocks.length === 0) setLoading(true);
      else setRefreshing(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          symbols: allSymbols.join(','),
        });
        if (bypassCache) params.set('refresh', '1');

        const res = await fetch(`/api/screener?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Server mengembalikan HTTP ${res.status}`);
        }
        const data = (await res.json()) as ScreenerResponse;
        setStocks(data.stocks);
        setFetchedAt(data.fetchedAt);
        setFailedSymbols(data.failedSymbols ?? []);
        setNextRefreshSeconds(300);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat data pasar saham AS secara langsung.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [allSymbols, stocks.length]
  );

  useEffect(() => {
    loadScreener(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allSymbols.join(',')]);

  useEffect(() => {
    if (!autoRefreshEnabled) return;
    const timer = window.setInterval(() => {
      setNextRefreshSeconds((prev) => {
        if (prev <= 1) {
          loadScreener(true);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [autoRefreshEnabled, loadScreener]);

  const handleAddTicker = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTicker.trim().toUpperCase();
    if (!/^[A-Z]{1,5}([.-][A-Z]{1,2})?$/.test(cleaned)) {
      setTickerNotice('Format ticker tidak valid (contoh: AAPL, MSFT, BRK-B).');
      return;
    }
    if (allSymbols.includes(cleaned)) {
      setTickerNotice(`Ticker ${cleaned} sudah ada di daftar pantauan.`);
      return;
    }
    if (allSymbols.length >= 30) {
      setTickerNotice('Maksimal 30 saham sekaligus agar pemindaian tetap cepat.');
      return;
    }
    setCustomSymbols((prev) => [...prev, cleaned]);
    setNewTicker('');
    setTickerNotice(`Ticker ${cleaned} ditambahkan dan sedang dimuat.`);
    window.setTimeout(() => setTickerNotice(null), 3000);
  };

  const handleRemoveCustom = (sym: string) => {
    setCustomSymbols((prev) => prev.filter((item) => item !== sym));
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'symbol' ? 'asc' : 'desc');
    }
  };

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = stocks.filter((s) => {
      if (sectorFilter !== 'Semua' && s.sector !== sectorFilter) return false;
      if (signalFilter !== 'Semua' && s.signal !== signalFilter) return false;

      if (rsiFilter === 'oversold' && (s.rsi14 === null || s.rsi14 > 35)) return false;
      if (rsiFilter === 'healthy' && (s.rsi14 === null || s.rsi14 < 35 || s.rsi14 > 65))
        return false;
      if (rsiFilter === 'overbought' && (s.rsi14 === null || s.rsi14 < 70)) return false;

      if (q) {
        const hay = `${s.symbol} ${s.name} ${s.sector} ${s.catalystTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'symbol') {
        cmp = a.symbol.localeCompare(b.symbol);
      } else {
        const av = a[sortField] ?? -999999;
        const bv = b[sortField] ?? -999999;
        cmp = av - bv;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [stocks, searchQuery, sectorFilter, signalFilter, rsiFilter, sortField, sortDir]);

  const summaryStats = useMemo(() => {
    const total = stocks.length;
    const opportunityCount = stocks.filter(
      (s) => s.signal === 'Oversold Rebound' || s.signal === 'Accumulation'
    ).length;
    const breakoutCount = stocks.filter((s) => s.signal === 'Breakout').length;
    const avgDaily =
      total > 0 ? stocks.reduce((sum, s) => sum + s.changePercent, 0) / total : 0;
    return { total, opportunityCount, breakoutCount, avgDaily };
  }, [stocks]);

  const handleExportCsv = () => {
    const headers = [
      'Symbol',
      'Name',
      'Sector',
      'Price_USD',
      'Daily_Change_Pct',
      '52W_Low',
      '52W_High',
      'Drawdown_From_52W_High_Pct',
      'RSI_14',
      'SMA_50',
      'SMA_200',
      'Return_6M_Pct',
      'Volume_Ratio',
      'Signal',
      'Catalyst_Date',
    ];
    const rows = filteredStocks.map((s) => [
      s.symbol,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.sector}"`,
      s.price,
      s.changePercent,
      s.fiftyTwoWeekLow,
      s.fiftyTwoWeekHigh,
      s.drawdownFromHighPct,
      s.rsi14 ?? '',
      s.sma50 ?? '',
      s.sma200 ?? '',
      s.return6mPct ?? '',
      s.volumeRatio,
      `"${s.signal}"`,
      `"${s.catalystDate}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meridian-us-screener-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSectorFilter('Semua');
    setSignalFilter('Semua');
    setRsiFilter('all');
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-1 inline h-3 w-3" />
    ) : (
      <ArrowDown className="ml-1 inline h-3 w-3" />
    );
  };

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof SlidersHorizontal }> = [
    { id: 'screener', label: 'Screener Saham', icon: SlidersHorizontal },
    { id: 'catalysts', label: 'Katalis 2027', icon: CalendarClock },
    { id: 'simulator', label: 'Simulasi Modal', icon: Calculator },
    { id: 'cron', label: 'Cron & Deploy', icon: Clock3 },
  ];

  const formattedUpdated = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <div className="flex min-h-screen">
        {/* Sidebar Navigation (248px) */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-62 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
              Meridian Screener
            </span>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label="Tutup menu navigasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div>Horizon Strategi: 6–12 Bulan</div>
            <div className="mt-1 font-mono tabular-nums">
              Pembaruan: {formattedUpdated}
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="hidden text-slate-500 sm:inline whitespace-nowrap dark:text-slate-400">
                  Meridian
                </span>
                <span className="hidden text-slate-300 sm:inline dark:text-slate-700" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                  {TAB_LABELS[activeTab]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label={darkMode ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => loadScreener(true)}
                disabled={refreshing || loading}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Memperbarui...' : 'Refresh Live'}</span>
              </button>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6">
            {activeTab === 'screener' && (
              <div className="space-y-6">
                {/* Summary KPI Strip */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Saham AS Terpantau
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {summaryStats.total}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {customSymbols.length} ticker kustom
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Zona Oversold &amp; Akumulasi
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {summaryStats.opportunityCount}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Kandidat masuk bertahap
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Momentum Breakout
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                      {summaryStats.breakoutCount}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Di atas SMA50 &amp; SMA200
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Rata-Rata Gerak Harian
                    </div>
                    <div
                      className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                        summaryStats.avgDaily >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {summaryStats.avgDaily >= 0 ? '+' : ''}
                      {summaryStats.avgDaily.toFixed(2)}%
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Data live pasar AS
                    </div>
                  </div>
                </section>

                {/* Filter & Add Ticker Toolbar */}
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-[220px] flex-1 max-w-md">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari ticker, nama emiten, atau katalis..."
                        aria-label="Cari saham"
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-300"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <form onSubmit={handleAddTicker} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newTicker}
                          onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
                          placeholder="Tambah ticker (mis. AAPL)"
                          aria-label="Tambah ticker saham AS kustom"
                          maxLength={7}
                          className="h-10 w-44 rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah
                        </button>
                      </form>

                      <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={filteredStocks.length === 0}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Unduh CSV
                      </button>
                    </div>
                  </div>

                  {tickerNotice && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">{tickerNotice}</div>
                  )}

                  {/* Sector Segmented Filter + Signal/RSI Selectors */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-1">
                      {SECTORS.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setSectorFilter(sec)}
                          className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            sectorFilter === sec
                              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                          }`}
                        >
                          {sec}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Filter sinyal screener"
                        value={signalFilter}
                        onChange={(e) => setSignalFilter(e.target.value as 'Semua' | SignalLabel)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        {SIGNALS.map((sig) => (
                          <option key={sig} value={sig}>
                            {sig === 'Semua' ? 'Semua Sinyal' : sig}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Filter zona RSI"
                        value={rsiFilter}
                        onChange={(e) =>
                          setRsiFilter(
                            e.target.value as 'all' | 'oversold' | 'healthy' | 'overbought'
                          )
                        }
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        <option value="all">Semua RSI (14)</option>
                        <option value="oversold">RSI Oversold (&le; 35)</option>
                        <option value="healthy">RSI Sehat (35 – 65)</option>
                        <option value="overbought">RSI Overbought (&ge; 70)</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Error & Failed Ticker Notice */}
                {error && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    <span>Gagal memuat data screener: {error}</span>
                    <button
                      type="button"
                      onClick={() => loadScreener(true)}
                      className="h-8 rounded-md border border-red-300 px-3 text-xs font-medium hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/40"
                    >
                      Coba Lagi
                    </button>
                  </div>
                )}

                {failedSymbols.length > 0 && !error && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
                    Sebagian ticker belum merespons dari sumber pasar: {failedSymbols.join(', ')}.
                  </div>
                )}

                {/* High-Density Screener Table */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3 font-medium">
                            <button
                              type="button"
                              onClick={() => handleSort('symbol')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Emiten {renderSortIcon('symbol')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('price')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Harga {renderSortIcon('price')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('changePercent')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Harian {renderSortIcon('changePercent')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('drawdownFromHighPct')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Dari 52M High {renderSortIcon('drawdownFromHighPct')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('rsi14')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              RSI 14 {renderSortIcon('rsi14')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('return6mPct')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              6 Bulan {renderSortIcon('return6mPct')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('volumeRatio')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Vol Ratio {renderSortIcon('volumeRatio')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-center whitespace-nowrap">
                            Tren 30H
                          </th>
                          <th className="px-4 py-3 font-medium whitespace-nowrap">
                            Sinyal &amp; Katalis
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {loading ? (
                          Array.from({ length: 8 }).map((_, i) => (
                            <tr key={`skeleton-${i}`} className="h-14">
                              <td className="px-4 py-3">
                                <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-10 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-10 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="mx-auto h-5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-4 py-3">
                                <div className="h-4 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                            </tr>
                          ))
                        ) : filteredStocks.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="px-6 py-12 text-center">
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                Tidak ada saham yang cocok dengan kombinasi filter saat ini.
                              </p>
                              <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-3 h-9 rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                Reset Filter
                              </button>
                            </td>
                          </tr>
                        ) : (
                          filteredStocks.map((stock) => {
                            const isUp = stock.changePercent >= 0;
                            const sparkPositive =
                              stock.sparkline.length >= 2
                                ? stock.sparkline[stock.sparkline.length - 1] >= stock.sparkline[0]
                                : isUp;

                            return (
                              <tr
                                key={stock.symbol}
                                onClick={() => setSelectedStock(stock)}
                                className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-50">
                                      {stock.symbol}
                                    </span>
                                    <span className="max-w-[160px] truncate text-xs text-slate-500 dark:text-slate-400">
                                      {stock.name}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                    {stock.sector} · Risiko {stock.riskLevel}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100">
                                  ${stock.price.toFixed(2)}
                                </td>

                                <td
                                  className={`px-3 py-3 text-right font-mono text-xs font-medium tabular-nums ${
                                    isUp
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-red-700 dark:text-red-400'
                                  }`}
                                >
                                  {isUp ? '+' : ''}
                                  {stock.changePercent.toFixed(2)}%
                                </td>

                                <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                                  {stock.drawdownFromHighPct.toFixed(1)}%
                                </td>

                                <td
                                  className={`px-3 py-3 text-right font-mono text-xs font-medium tabular-nums ${
                                    stock.rsi14 !== null && stock.rsi14 <= 35
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : stock.rsi14 !== null && stock.rsi14 >= 70
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {stock.rsi14 !== null ? stock.rsi14.toFixed(1) : '—'}
                                </td>

                                <td
                                  className={`px-3 py-3 text-right font-mono text-xs tabular-nums ${
                                    stock.return6mPct === null
                                      ? 'text-slate-400'
                                      : stock.return6mPct >= 0
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-red-700 dark:text-red-400'
                                  }`}
                                >
                                  {stock.return6mPct === null
                                    ? '—'
                                    : `${stock.return6mPct > 0 ? '+' : ''}${stock.return6mPct.toFixed(1)}%`}
                                </td>

                                <td
                                  className={`px-3 py-3 text-right font-mono text-xs tabular-nums ${
                                    stock.volumeRatio >= 1.6
                                      ? 'font-semibold text-amber-700 dark:text-amber-400'
                                      : 'text-slate-600 dark:text-slate-400'
                                  }`}
                                >
                                  {stock.volumeRatio.toFixed(2)}x
                                </td>

                                <td className="px-3 py-3 text-center">
                                  <Sparkline values={stock.sparkline} positive={sparkPositive} />
                                </td>

                                <td className="px-4 py-3">
                                  <div
                                    className={`text-xs font-semibold ${getSignalColorClass(
                                      stock.signal
                                    )}`}
                                  >
                                    {stock.signal}
                                  </div>
                                  <div className="mt-0.5 max-w-[210px] truncate text-xs text-slate-500 dark:text-slate-400">
                                    {stock.catalystDate} · {stock.catalystTitle}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'catalysts' && (
              <CatalystBoard stocks={stocks} onSelectStock={(stock) => setSelectedStock(stock)} />
            )}

            {activeTab === 'simulator' && (
              <CapitalSimulator
                key={simulatorSymbol ?? 'default'}
                stocks={stocks}
                initialSymbol={simulatorSymbol}
              />
            )}

            {activeTab === 'cron' && (
              <CronDeployPanel
                thresholds={thresholds}
                onThresholdsChange={setThresholds}
                autoRefreshEnabled={autoRefreshEnabled}
                onToggleAutoRefresh={setAutoRefreshEnabled}
                nextRefreshSeconds={nextRefreshSeconds}
              />
            )}
          </main>

          <footer className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Data pasar bersumber langsung dari Yahoo Finance / Stooq dan bersifat edukatif, bukan nasihat keuangan. Klik baris saham mana pun untuk detail grafik 1 tahun dan simulasi modal.
          </footer>
        </div>
      </div>

      {/* Stock Detail Slide-Over Drawer */}
      <StockDetailDrawer
        stock={selectedStock}
        isCustom={selectedStock ? customSymbols.includes(selectedStock.symbol) : false}
        onClose={() => setSelectedStock(null)}
        onSimulate={(symbol) => {
          setSimulatorSymbol(symbol);
          setSelectedStock(null);
          setActiveTab('simulator');
        }}
        onRemoveCustom={handleRemoveCustom}
      />
    </div>
  );
}
