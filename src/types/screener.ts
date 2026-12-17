export type SectorKey =
  | 'AI & Semikonduktor'
  | 'Space & Defense'
  | 'Biotech PDUFA'
  | 'Quantum Computing'
  | 'Nuclear & Power'
  | 'Custom';

export type ConvictionTier =
  | 'Tier 1 · Core'
  | 'Tier 2 · Rebound'
  | 'Tier 3 · Biner'
  | 'Custom';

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

export interface FourPillarScore {
  total: number;
  trend: number;
  valuation: number;
  flow: number;
  catalyst: number;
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
  impliedUpsidePct: number | null;
  signal: SignalLabel;
  managerAction: ManagerAction;
  pillarScore: FourPillarScore;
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
  signal: SignalLabel;
  managerAction: ManagerAction;
  convictionScore: number;
  pillarScore: FourPillarScore;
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
  alerts: ScreenerAlert[];
  topOpportunities: Array<{
    symbol: string;
    tier: ConvictionTier;
    price: number;
    changePercent: number;
    rsi14: number | null;
    drawdownFromHighPct: number;
    signal: SignalLabel;
    managerAction: ManagerAction;
    convictionScore: number;
    riskRewardRatio: number;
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
