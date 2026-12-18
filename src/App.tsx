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
import { StockDetailDrawer } from './components/StockDetailDrawer.tsx';
import {
  ActiveTab,
  AlertThresholds,
  ConvictionTier,
  ManagerAction,
  ScreenedStock,
  ScreenerResponse,
  SectorKey,
} from './types/screener.ts';

const STORAGE_CUSTOM_SYMBOLS = 'meridian_custom_symbols_v1';
const STORAGE_THRESHOLDS = 'meridian_alert_thresholds_v1';
const STORAGE_THEME = 'meridian_theme_v1';

const DEFAULT_WATCHLIST = [
  'MOD',
  'MP',
  'KTOS',
  'IREN',
  'APLD',
  'AXSM',
  'ASTS',
  'LUNR',
  'UUUU',
  'OKLO',
  'SMR',
  'SOUN',
  'DYN',
  'STOK',
  'RCAT',
  'EOSE',
  'BBAI',
  'QURE',
  'PMVP',
  'QBTS',
  'RGTI',
  'IONQ',
];

const TIERS: Array<'Semua' | ConvictionTier> = [
  'Semua',
  'Tier 1 · Supply Bottleneck',
  'Tier 2 · Asymmetric Inflection',
  'Tier 3 · Micro/Small Biner',
  'Custom',
];

const SECTORS: Array<'Semua' | SectorKey> = [
  'Semua',
  'AI Infra & Power',
  'Supply Kritis & Mineral',
  'Space & Defense',
  'Biotech PDUFA',
  'Quantum Computing',
  'Custom',
];

const ACTIONS: Array<'Semua' | ManagerAction> = [
  'Semua',
  'STRONG BUY SETUP',
  'ACCUMULATE',
  'WATCHLIST',
  'TAKE PROFIT / WAIT',
  'AVOID / HIGH RISK',
];

type CapFilter = 'all' | 'small' | 'mid' | 'large';
type DnaFilter =
  | 'all'
  | 'stage2'
  | 'rsPositive'
  | 'accelerating'
  | 'antiDilution'
  | 'insiderBuy'
  | 'dealHigh';

type SortField =
  | 'symbol'
  | 'conviction'
  | 'marketCap'
  | 'revenueGrowth'
  | 'price'
  | 'rsVsSpy'
  | 'dealProb'
  | 'riskReward';

const TAB_LABELS: Record<ActiveTab, string> = {
  screener: 'Screener Multibagger 5-Pilar & 4-Filter DNA',
  catalysts: 'Rencana Deal, Probabilitas & SEC Radar',
  simulator: 'Simulasi Modal',
  cron: 'Cronjob & Memo Telegram',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatCompactMoney(val: number | null): string {
  if (val === null) return '—';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) return `${sign}$${(abs / 1_000_000_000_000).toFixed(2)}T`;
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
  const [spyReturn6mPct, setSpyReturn6mPct] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [failedSymbols, setFailedSymbols] = useState<string[]>([]);

  // Screener Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'Semua' | ConvictionTier>('Semua');
  const [sectorFilter, setSectorFilter] = useState<'Semua' | SectorKey>('Semua');
  const [actionFilter, setActionFilter] = useState<'Semua' | ManagerAction>('Semua');
  const [capFilter, setCapFilter] = useState<CapFilter>('all');
  const [dnaFilter, setDnaFilter] = useState<DnaFilter>('all');
  const [sortField, setSortField] = useState<SortField>('conviction');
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
        setSpyReturn6mPct(data.spyReturn6mPct ?? null);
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
      setTickerNotice('Format ticker tidak valid (contoh: RKLB, AAPL, BRK-B).');
      return;
    }
    if (allSymbols.includes(cleaned)) {
      setTickerNotice(`Ticker ${cleaned} sudah ada di daftar pantauan.`);
      return;
    }
    if (allSymbols.length >= 30) {
      setTickerNotice('Maksimal 30 saham sekaligus agar pemindaian SEC & keuangan tetap cepat.');
      return;
    }
    setCustomSymbols((prev) => [...prev, cleaned]);
    setNewTicker('');
    setTickerNotice(`Ticker ${cleaned} ditambahkan — memuat laporan keuangan & SEC EDGAR.`);
    window.setTimeout(() => setTickerNotice(null), 3200);
  };

  const handleRemoveCustom = (sym: string) => {
    setCustomSymbols((prev) => prev.filter((item) => item !== sym));
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'symbol' || field === 'marketCap' ? 'asc' : 'desc');
    }
  };

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = stocks.filter((s) => {
      if (tierFilter !== 'Semua' && s.tier !== tierFilter) return false;
      if (sectorFilter !== 'Semua' && s.sector !== sectorFilter) return false;
      if (actionFilter !== 'Semua' && s.managerAction !== actionFilter) return false;

      const mc = s.verified.marketCapUsd;
      if (capFilter === 'small' && (mc === null || mc >= 2_000_000_000)) return false;
      if (capFilter === 'mid' && (mc === null || mc < 2_000_000_000 || mc >= 15_000_000_000))
        return false;
      if (capFilter === 'large' && (mc === null || mc < 15_000_000_000)) return false;

      if (dnaFilter === 'stage2' && s.stageStatus !== 'Stage 2 · Uptrend Institusional')
        return false;
      if (dnaFilter === 'rsPositive' && (s.rsVsSpy6mPct === null || s.rsVsSpy6mPct <= 0))
        return false;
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
      if (dnaFilter === 'insiderBuy' && s.verified.insiderSignal !== 'Net Insider Buy (P)')
        return false;
      if (dnaFilter === 'dealHigh' && s.pendingDeal.probabilityPct < 65) return false;

      if (q) {
        const hay =
          `${s.symbol} ${s.name} ${s.tier} ${s.sector} ${s.catalystTitle} ${s.supplyBottleneck} ${s.pendingDeal.headline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'symbol') {
        cmp = a.symbol.localeCompare(b.symbol);
      } else if (sortField === 'conviction') {
        cmp = a.pillarScore.total - b.pillarScore.total;
      } else if (sortField === 'marketCap') {
        cmp = (a.verified.marketCapUsd ?? 9e15) - (b.verified.marketCapUsd ?? 9e15);
      } else if (sortField === 'revenueGrowth') {
        cmp = (a.verified.revenueGrowthYoY ?? -9999) - (b.verified.revenueGrowthYoY ?? -9999);
      } else if (sortField === 'rsVsSpy') {
        cmp = (a.rsVsSpy6mPct ?? -9999) - (b.rsVsSpy6mPct ?? -9999);
      } else if (sortField === 'dealProb') {
        cmp = a.pendingDeal.probabilityPct - b.pendingDeal.probabilityPct;
      } else if (sortField === 'riskReward') {
        cmp = a.tradePlan.riskRewardRatio - b.tradePlan.riskRewardRatio;
      } else {
        const av = a[sortField] ?? -999999;
        const bv = b[sortField] ?? -999999;
        cmp = av - bv;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [stocks, searchQuery, tierFilter, sectorFilter, actionFilter, capFilter, dnaFilter, sortField, sortDir]);

  const summaryStats = useMemo(() => {
    const total = stocks.length;
    const strongBuyCount = stocks.filter((s) => s.managerAction === 'STRONG BUY SETUP').length;
    const stage2OrRsCount = stocks.filter(
      (s) =>
        s.stageStatus === 'Stage 2 · Uptrend Institusional' ||
        (s.rsVsSpy6mPct !== null && s.rsVsSpy6mPct > 0)
    ).length;
    const accelOrCleanCount = stocks.filter(
      (s) =>
        s.verified.quarterlyTrendLabel === 'Akselerasi Kuat' ||
        s.verified.quarterlyTrendLabel === 'Infleksi Positif' ||
        s.verified.dilutionStatus === 'Anti-Dilusi / Buyback'
    ).length;
    const avgDaily =
      total > 0 ? stocks.reduce((sum, s) => sum + s.changePercent, 0) / total : 0;
    return { total, strongBuyCount, stage2OrRsCount, accelOrCleanCount, avgDaily };
  }, [stocks]);

  const handleExportCsv = () => {
    const headers = [
      'Symbol',
      'Name',
      'Tier',
      'Sector',
      'Manager_Action',
      'Score_5Pillar',
      'Market_Cap_USD',
      'Cap_Bucket',
      'Financial_Health',
      'Quarterly_Trend',
      'Quarterly_QoQ_Pct',
      'Dilution_Status',
      'Dilution_Pct_Cap',
      'RS_vs_SPY_6M_Pct',
      'Stage_Status',
      'Insider_Signal',
      'Insider_Buy_60d',
      'Insider_Sell_60d',
      'Pending_Deal_Headline',
      'Deal_Probability_Pct',
      'Deal_Status',
      'Revenue_USD',
      'Revenue_Growth_YoY_Pct',
      'Gross_Margin_Pct',
      'Cash_USD',
      'Debt_USD',
      'Price_To_Sales',
      'Analyst_Target_Avg',
      'Analyst_Upside_Pct',
      'SEC_Fresh_Major_Filing',
      'Price_USD',
      'Daily_Change_Pct',
      'Entry_Low',
      'Entry_High',
      'Target_2',
      'Stop_Loss',
      'Risk_Reward',
      'Volume_Flow',
      'RSI_14',
    ];
    const rows = filteredStocks.map((s) => [
      s.symbol,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.tier}"`,
      `"${s.sector}"`,
      `"${s.managerAction}"`,
      s.pillarScore.total,
      s.verified.marketCapUsd ?? '',
      `"${s.verified.marketCapBucket}"`,
      `"${s.verified.financialHealthGrade}"`,
      `"${s.verified.quarterlyTrendLabel}"`,
      s.verified.quarterlyRevQoQPct ?? '',
      `"${s.verified.dilutionStatus}"`,
      s.verified.dilutionPctOfCap ?? '',
      s.rsVsSpy6mPct ?? '',
      `"${s.stageStatus}"`,
      `"${s.verified.insiderSignal}"`,
      s.verified.insiderBuyCount60d,
      s.verified.insiderSellCount60d,
      `"${s.pendingDeal.headline.replace(/"/g, '""')}"`,
      s.pendingDeal.probabilityPct,
      `"${s.pendingDeal.status}"`,
      s.verified.revenueUsd ?? '',
      s.verified.revenueGrowthYoY ?? '',
      s.verified.grossMarginPct ?? '',
      s.verified.cashAndStInvUsd ?? '',
      s.verified.totalDebtUsd ?? '',
      s.verified.priceToSales ?? '',
      s.verified.analystTargetAvg ?? '',
      s.analystUpsidePct ?? '',
      s.verified.hasFreshMajorFiling ? 'YES' : 'NO',
      s.price,
      s.changePercent,
      s.tradePlan.entryLow,
      s.tradePlan.entryHigh,
      s.tradePlan.target2,
      s.tradePlan.stopLoss,
      s.tradePlan.riskRewardRatio,
      `"${s.volumeFlowBias}"`,
      s.rsi14 ?? '',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meridian-multibagger-screener-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setTierFilter('Semua');
    setSectorFilter('Semua');
    setActionFilter('Semua');
    setCapFilter('all');
    setDnaFilter('all');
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
    { id: 'screener', label: 'Screener 5-Pilar', icon: SlidersHorizontal },
    { id: 'catalysts', label: 'Supply & SEC Radar', icon: CalendarClock },
    { id: 'simulator', label: 'Simulasi Modal', icon: Calculator },
    { id: 'cron', label: 'Cron & Memo', icon: Clock3 },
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
            <div>Small/Mid-Cap · SEC + Nasdaq</div>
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
                <span>{refreshing ? 'Memverifikasi...' : 'Refresh Live'}</span>
              </button>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
            {activeTab === 'screener' && (
              <div className="space-y-6">
                {/* Verified KPI Strip */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Strong Buy Setup (5-Pilar)
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {summaryStats.strongBuyCount}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      DNA 4-filter + neraca + R:R ideal
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Stage 2 / Ungguli S&amp;P 500
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                      {summaryStats.stage2OrRsCount} / {summaryStats.total}
                    </div>
                    <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      Benchmark SPY 6B:{' '}
                      {spyReturn6mPct !== null
                        ? `${spyReturn6mPct >= 0 ? '+' : ''}${spyReturn6mPct.toFixed(1)}%`
                        : '—'}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Akselerasi Q / Anti-Dilusi
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {summaryStats.accelOrCleanCount} / {summaryStats.total}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Rev kuartalan akselerasi atau buyback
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
                      {summaryStats.total} small/mid-cap ({customSymbols.length} kustom)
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
                        placeholder="Cari ticker, emiten, supply bottleneck, atau katalis..."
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
                          placeholder="Cek ticker AS (mis. RKLB)"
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

                  {/* Tier Segmented Filter + Cap / Sector / Action Selectors */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-1">
                      {TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setTierFilter(tier)}
                          className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            tierFilter === tier
                              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                          }`}
                        >
                          {tier === 'Semua' ? 'Semua Tier' : tier}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Filter 4-Filter DNA Historis"
                        value={dnaFilter}
                        onChange={(e) => setDnaFilter(e.target.value as DnaFilter)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        <option value="all">Semua DNA (4 Filter)</option>
                        <option value="stage2">Stage 2 · Uptrend</option>
                        <option value="rsPositive">RS &gt; SPY (Ungguli Pasar)</option>
                        <option value="accelerating">Akselerasi Kuartalan</option>
                        <option value="antiDilution">Anti-Dilusi / Dilusi Rendah</option>
                        <option value="insiderBuy">Insider Buy (Form 4 P)</option>
                        <option value="dealHigh">Peluang Deal &ge;65%</option>
                      </select>

                      <select
                        aria-label="Filter kelas Market Cap"
                        value={capFilter}
                        onChange={(e) => setCapFilter(e.target.value as CapFilter)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        <option value="all">Semua Market Cap</option>
                        <option value="small">Micro &amp; Small (&lt;$2B)</option>
                        <option value="mid">Mid-Cap ($2B–$15B)</option>
                        <option value="large">Large/Mega (&ge;$15B)</option>
                      </select>

                      <select
                        aria-label="Filter sektor saham"
                        value={sectorFilter}
                        onChange={(e) => setSectorFilter(e.target.value as 'Semua' | SectorKey)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        {SECTORS.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec === 'Semua' ? 'Semua Sektor' : sec}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Filter rekomendasi aksi"
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value as 'Semua' | ManagerAction)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        {ACTIONS.map((act) => (
                          <option key={act} value={act}>
                            {act === 'Semua' ? 'Semua Aksi' : act}
                          </option>
                        ))}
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

                {/* High-Density Verified 5-Pillar Screener Table */}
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
                              Emiten &amp; Tier {renderSortIcon('symbol')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium">
                            <button
                              type="button"
                              onClick={() => handleSort('conviction')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Skor &amp; Aksi {renderSortIcon('conviction')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('marketCap')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Cap &amp; Dilusi {renderSortIcon('marketCap')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('revenueGrowth')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Kuartal &amp; Neraca {renderSortIcon('revenueGrowth')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('price')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Harga &amp; Harian {renderSortIcon('price')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('rsVsSpy')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              RS vs SPY &amp; Stage {renderSortIcon('rsVsSpy')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('dealProb')}
                              className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                            >
                              Peluang Deal {renderSortIcon('dealProb')}
                            </button>
                          </th>
                          <th className="px-3 py-3 font-medium text-right whitespace-nowrap">
                            Insider &amp; Arus
                          </th>
                          <th className="px-4 py-3 font-medium whitespace-nowrap">
                            Rencana &amp; SEC Radar
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {loading ? (
                          Array.from({ length: 8 }).map((_, i) => (
                            <tr key={`skeleton-${i}`} className="h-14">
                              <td className="px-4 py-3">
                                <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                              </td>
                              <td className="px-3 py-3">
                                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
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
                            const v = stock.verified;
                            const topSec = v.secFilings[0] ?? null;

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
                                    <span className="max-w-[135px] truncate text-xs text-slate-500 dark:text-slate-400">
                                      {stock.name}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                    {stock.sector}
                                  </div>
                                </td>

                                <td className="px-3 py-3">
                                  <div
                                    className={`text-xs font-bold whitespace-nowrap ${getActionColorClass(
                                      stock.managerAction
                                    )}`}
                                  >
                                    {stock.managerAction}
                                  </div>
                                  <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                                    {stock.pillarScore.total}/100 · {stock.signal}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right font-mono text-xs tabular-nums">
                                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                                    {formatCompactMoney(v.marketCapUsd)}
                                  </div>
                                  <div
                                    className={`mt-0.5 font-sans whitespace-nowrap ${
                                      v.dilutionStatus === 'Anti-Dilusi / Buyback'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : v.dilutionStatus === 'Dilusi Tinggi (Waspada)'
                                        ? 'text-red-700 dark:text-red-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {v.dilutionStatus === 'Anti-Dilusi / Buyback'
                                      ? 'Anti-Dilusi'
                                      : v.dilutionStatus === 'Dilusi Tinggi (Waspada)'
                                      ? 'Dilusi Tinggi'
                                      : v.dilutionStatus}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right text-xs">
                                  <div
                                    className={`font-medium whitespace-nowrap ${
                                      v.quarterlyTrendLabel === 'Akselerasi Kuat' ||
                                      v.quarterlyTrendLabel === 'Infleksi Positif'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : v.quarterlyTrendLabel === 'Melambat'
                                        ? 'text-red-700 dark:text-red-400'
                                        : 'text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {v.quarterlyTrendLabel}
                                  </div>
                                  <div className="mt-0.5 whitespace-nowrap text-slate-500 dark:text-slate-400">
                                    {v.financialHealthGrade}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right font-mono tabular-nums">
                                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    ${stock.price.toFixed(2)}
                                  </div>
                                  <div
                                    className={`mt-0.5 text-xs font-medium ${
                                      isUp
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-red-700 dark:text-red-400'
                                    }`}
                                  >
                                    {isUp ? '+' : ''}
                                    {stock.changePercent.toFixed(2)}%
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right font-mono text-xs tabular-nums">
                                  <div
                                    className={`font-semibold ${
                                      stock.rsVsSpy6mPct !== null && stock.rsVsSpy6mPct >= 0
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-red-700 dark:text-red-400'
                                    }`}
                                  >
                                    {stock.rsVsSpy6mPct !== null
                                      ? `${stock.rsVsSpy6mPct >= 0 ? '+' : ''}${stock.rsVsSpy6mPct.toFixed(1)}%`
                                      : '—'}
                                  </div>
                                  <div
                                    className={`mt-0.5 font-sans whitespace-nowrap ${
                                      stock.stageStatus === 'Stage 2 · Uptrend Institusional'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : stock.stageStatus === 'Stage 1 · Base Akumulasi'
                                        ? 'text-sky-700 dark:text-sky-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {stock.stageStatus.split(' · ')[0]} · 1:{stock.tradePlan.riskRewardRatio.toFixed(1)}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right font-mono text-xs tabular-nums">
                                  <div
                                    className={`font-bold ${
                                      stock.pendingDeal.probabilityPct >= 70
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : stock.pendingDeal.probabilityPct >= 50
                                        ? 'text-sky-700 dark:text-sky-400'
                                        : 'text-amber-700 dark:text-amber-400'
                                    }`}
                                  >
                                    {stock.pendingDeal.probabilityPct}%
                                  </div>
                                  <div className="mt-0.5 font-sans whitespace-nowrap text-slate-500 dark:text-slate-400">
                                    {stock.pendingDeal.dealType.replace('Rencana ', '').split(' / ')[0]}
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-right text-xs">
                                  <div
                                    className={`font-medium whitespace-nowrap ${
                                      v.insiderSignal === 'Net Insider Buy (P)'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : v.insiderSignal === 'Net Insider Sell (S)'
                                        ? 'text-amber-700 dark:text-amber-400'
                                        : 'text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {v.insiderSignal === 'Net Insider Buy (P)'
                                      ? 'Insider Buy (P)'
                                      : v.insiderSignal === 'Net Insider Sell (S)'
                                      ? 'Insider Sell (S)'
                                      : v.insiderSignal === 'Opsi / Grant Saja'
                                      ? 'Opsi / Grant'
                                      : v.insiderSignal === 'Campuran (Buy & Sell)'
                                      ? 'Buy & Sell'
                                      : 'Netral'}
                                  </div>
                                  <div
                                    className={`mt-0.5 whitespace-nowrap ${
                                      stock.volumeFlowBias === 'Akumulasi'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : stock.volumeFlowBias === 'Distribusi'
                                        ? 'text-red-700 dark:text-red-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {stock.volumeFlowBias}
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <div className="max-w-[230px] truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                                    {stock.pendingDeal.headline}
                                  </div>
                                  <div className="mt-0.5 max-w-[230px] truncate text-xs text-slate-500 dark:text-slate-400">
                                    {v.hasFreshMajorFiling && topSec ? (
                                      <span className="font-semibold text-sky-700 dark:text-sky-400">
                                        SEC {topSec.form} · {topSec.category}
                                      </span>
                                    ) : (
                                      stock.pendingDeal.status
                                    )}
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
            Data terverifikasi langsung dari SEC EDGAR (sec.gov), Laporan Keuangan &amp; Konsensus Analis Nasdaq, serta harga live Yahoo Finance / Stooq. Bersifat riset edukatif, bukan nasihat keuangan resmi.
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
