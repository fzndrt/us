export type SectorKey =
  | 'AI & Semikonduktor'
  | 'Space & Defense'
  | 'Biotech PDUFA'
  | 'Quantum Computing'
  | 'Nuclear & Power'
  | 'Custom';

export type SignalLabel =
  | 'Oversold Rebound'
  | 'Accumulation'
  | 'Breakout'
  | 'Neutral'
  | 'Overbought'
  | 'High Risk';

export type RiskLevel = 'Moderat' | 'Tinggi' | 'Ekstrem';

export interface PricePoint {
  date: string;
  close: number;
}

export interface ScreenedStock {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  sector: SectorKey;
  riskLevel: RiskLevel;
  catalystDate: string;
  catalystTitle: string;
  thesis: string;
  keyRisk: string;
  referenceTargetAvg: number | null;
  referenceTargetHigh: number | null;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number;
  avgVolume30d: number;
  volumeRatio: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  drawdownFromHighPct: number;
  distanceFromLowPct: number;
  rangePositionPct: number;
  sma50: number | null;
  sma200: number | null;
  rsi14: number | null;
  return6mPct: number | null;
  return1yPct: number | null;
  impliedUpsidePct: number | null;
  signal: SignalLabel;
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
  price: number;
  changePercent: number;
  rsi14: number | null;
  volumeRatio: number;
  signal: SignalLabel;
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
    price: number;
    changePercent: number;
    rsi14: number | null;
    drawdownFromHighPct: number;
    signal: SignalLabel;
  }>;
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
