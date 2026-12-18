export type SectorKey =
  | 'AI Infra & Power'
  | 'Supply Kritis & Mineral'
  | 'Space & Defense'
  | 'Biotech PDUFA'
  | 'Quantum Computing'
  | 'Custom';

export type ConvictionTier =
  | 'Tier 1 · Supply Bottleneck'
  | 'Tier 2 · Asymmetric Inflection'
  | 'Tier 3 · Micro/Small Biner'
  | 'Custom';

export type StageStatus =
  | 'Stage 2 · Uptrend Institusional'
  | 'Stage 1 · Base Akumulasi'
  | 'Stage 3 · Distribusi / Extended'
  | 'Stage 4 · Downtrend';

export type PendingDealType =
  | 'Rencana Kontrak / Proyek'
  | 'Rencana Akuisisi / M&A'
  | 'Persetujuan Regulasi / FDA / NRC'
  | 'Ekspansi Kapasitas / Kemitraan';

export type PendingDealStatus =
  | 'Terealisasi / Ditandatangani (SEC 8-K)'
  | 'Tahap Final / Proses Resmi'
  | 'Tahap Rencana / Negosiasi';

export interface PendingDealAssessment {
  dealType: PendingDealType;
  status: PendingDealStatus;
  headline: string;
  explanation: string;
  probabilityPct: number;
  probabilityLabel: 'Tinggi (≥70%)' | 'Menengah (50%–69%)' | 'Spekulatif (<50%)';
  probabilityBasis: string;
  supportingFactors: string[];
  blockingRisk: string;
}

export type MarketCapBucket =
  | 'Micro (<$500M)'
  | 'Small ($500M–$2B)'
  | 'Mid ($2B–$15B)'
  | 'Large ($15B–$100B)'
  | 'Mega (>$100B)'
  | 'N/A';

export type FinancialHealthGrade =
  | 'Sehat (Net Cash)'
  | 'Kuat'
  | 'Moderat'
  | 'Waspada Utang'
  | 'Pra-Pendapatan'
  | 'Belum Tersedia';

export type DilutionStatus =
  | 'Anti-Dilusi / Buyback'
  | 'Dilusi Rendah'
  | 'Dilusi Sedang'
  | 'Dilusi Tinggi (Waspada)'
  | 'Belum Tersedia';

export type QuarterlyTrendLabel =
  | 'Akselerasi Kuat'
  | 'Infleksi Positif'
  | 'Stabil'
  | 'Melambat'
  | 'Pra-Pendapatan'
  | 'Belum Tersedia';

export type InsiderSignal =
  | 'Net Insider Buy (P)'
  | 'Campuran (Buy & Sell)'
  | 'Net Insider Sell (S)'
  | 'Opsi / Grant Saja'
  | 'Tidak Ada Form 4';

export type SecFilingCategory =
  | 'Akuisisi / M&A'
  | 'Kontrak / Proyek Material'
  | 'Institusional >5%'
  | 'Rilis Material / Kinerja'
  | 'Laporan Keuangan';

export interface SecFilingEvent {
  form: string;
  filingDate: string;
  items: string[];
  category: SecFilingCategory;
  summary: string;
  url: string;
  isHighImpact: boolean;
  daysAgo: number;
}

export interface VerifiedFundamentals {
  marketCapUsd: number | null;
  marketCapBucket: MarketCapBucket;
  financialPeriod: string | null;
  revenueUsd: number | null;
  revenueGrowthYoY: number | null;
  grossMarginPct: number | null;
  cashAndStInvUsd: number | null;
  totalDebtUsd: number | null;
  netCashUsd: number | null;
  cashToDebtRatio: number | null;
  operatingCashFlowUsd: number | null;
  priceToSales: number | null;
  financialHealthGrade: FinancialHealthGrade;
  latestQuarterDate: string | null;
  quarterlyRevLatestUsd: number | null;
  quarterlyRevQoQPct: number | null;
  quarterlyRev3QChangePct: number | null;
  quarterlyRevAccelerating: boolean;
  operatingLeverageInflection: boolean;
  quarterlyTrendLabel: QuarterlyTrendLabel;
  netStockIssuanceUsd: number | null;
  dilutionPctOfCap: number | null;
  dilutionStatus: DilutionStatus;
  analystTargetAvg: number | null;
  analystTargetHigh: number | null;
  analystTargetLow: number | null;
  analystBuyCount: number;
  analystHoldCount: number;
  analystSellCount: number;
  secCik: string | null;
  secFilings: SecFilingEvent[];
  insiderFilings30d: number;
  insiderBuyCount60d: number;
  insiderSellCount60d: number;
  insiderBuyValueUsd: number;
  insiderSellValueUsd: number;
  insiderSignal: InsiderSignal;
  hasFreshMajorFiling: boolean;
  hasAcquisitionOrContract: boolean;
  verifiedSources: string[];
}

export type SignalLabel =
  | 'Oversold Rebound'
  | 'Accumulation'
  | 'Breakout'
  | 'Neutral'
  | 'Overbought'
  | 'High Risk';

export type ManagerAction =
  | 'STRONG BUY SETUP'
  | 'ACCUMULATE'
  | 'WATCHLIST'
  | 'TAKE PROFIT / WAIT'
  | 'AVOID / HIGH RISK';

export type VolumeFlowBias = 'Akumulasi' | 'Distribusi' | 'Seimbang';

export type RiskLevel = 'Moderat' | 'Tinggi' | 'Ekstrem';

export interface PricePoint {
  date: string;
  close: number;
}

export interface FivePillarScore {
  total: number;
  fundamental: number;
  runway: number;
  secCatalyst: number;
  technical: number;
  flow: number;
}

export interface TradePlan {
  entryLow: number;
  entryHigh: number;
  stopLoss: number;
  stopLossPct: number;
  target1: number;
  target1Pct: number;
  target2: number;
  target2Pct: number;
  riskRewardRatio: number;
  suggestedAllocation: string;
}

export interface ScreenedStock {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  sector: SectorKey;
  tier: ConvictionTier;
  riskLevel: RiskLevel;
  horizonLabel: string;
  catalystDate: string;
  catalystTitle: string;
  supplyBottleneck: string;
  macroTailwind: string;
  thesis: string;
  keyRisk: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number;
  avgVolume30d: number;
  volumeRatio: number;
  volumeFlowBias: VolumeFlowBias;
  upDownVolumeRatio: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  drawdownFromHighPct: number;
  distanceFromLowPct: number;
  rangePositionPct: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  rsi14: number | null;
  macdLine: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
  atr14: number | null;
  atrPct: number | null;
  annualizedVolPct: number | null;
  return3mPct: number | null;
  return6mPct: number | null;
  return1yPct: number | null;
  rsVsSpy6mPct: number | null;
  rsVsSpy1yPct: number | null;
  stageStatus: StageStatus;
  impliedUpsidePct: number | null;
  analystUpsidePct: number | null;
  verified: VerifiedFundamentals;
  pendingDeal: PendingDealAssessment;
  signal: SignalLabel;
  managerAction: ManagerAction;
  pillarScore: FivePillarScore;
  tradePlan: TradePlan;
  signalReasons: string[];
  sparkline: number[];
  history: PricePoint[];
  dataSource: 'yahoo' | 'stooq';
  updatedAt: string;
}

export interface ScreenerResponse {
  status: 'ok';
  fetchedAt: string;
  spyReturn6mPct: number | null;
  spyReturn1yPct: number | null;
  totalRequested: number;
  totalLoaded: number;
  failedSymbols: string[];
  stocks: ScreenedStock[];
}

export interface ScreenerAlert {
  symbol: string;
  name: string;
  tier: ConvictionTier;
  sector: SectorKey;
  price: number;
  changePercent: number;
  rsi14: number | null;
  volumeRatio: number;
  volumeFlowBias: VolumeFlowBias;
  marketCapUsd: number | null;
  marketCapBucket: MarketCapBucket;
  financialHealthGrade: FinancialHealthGrade;
  dilutionStatus: DilutionStatus;
  quarterlyTrendLabel: QuarterlyTrendLabel;
  insiderSignal: InsiderSignal;
  rsVsSpy6mPct: number | null;
  stageStatus: StageStatus;
  revenueGrowthYoY: number | null;
  analystTargetAvg: number | null;
  analystUpsidePct: number | null;
  hasFreshMajorFiling: boolean;
  latestSecEvent: SecFilingEvent | null;
  pendingDeal: PendingDealAssessment;
  supplyBottleneck: string;
  signal: SignalLabel;
  managerAction: ManagerAction;
  convictionScore: number;
  pillarScore: FivePillarScore;
  tradePlan: TradePlan;
  catalystDate: string;
  catalystTitle: string;
  thesis: string;
  keyRisk: string;
  triggers: string[];
}

export interface CronRunResult {
  status: 'ok';
  checkedAt: string;
  durationMs: number;
  scannedCount: number;
  failedCount: number;
  alertCount: number;
  secEventCount: number;
  alerts: ScreenerAlert[];
  topOpportunities: Array<{
    symbol: string;
    tier: ConvictionTier;
    marketCapBucket: MarketCapBucket;
    price: number;
    changePercent: number;
    rsi14: number | null;
    rsVsSpy6mPct: number | null;
    stageStatus: StageStatus;
    drawdownFromHighPct: number;
    signal: SignalLabel;
    managerAction: ManagerAction;
    convictionScore: number;
    riskRewardRatio: number;
    dealProbabilityPct: number;
    hasFreshMajorFiling: boolean;
  }>;
  memoPreview: string;
  notificationsSent: {
    telegram: boolean;
    telegramConfigured: boolean;
    telegramError: string | null;
    discord: boolean;
    discordConfigured: boolean;
  };
}

export interface AlertThresholds {
  rsiOversold: number;
  dailyMovePct: number;
  volumeSpike: number;
}

export type ActiveTab = 'screener' | 'catalysts' | 'simulator' | 'cron';
