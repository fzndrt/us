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

export interface StockMetadata {
  symbol: string;
  name: string;
  sector: SectorKey;
  riskLevel: RiskLevel;
  catalystDate: string;
  catalystTitle: string;
  thesis: string;
  keyRisk: string;
  referenceTargetAvg?: number;
  referenceTargetHigh?: number;
}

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

export interface ScreenerResponse {
  status: 'ok';
  fetchedAt: string;
  totalRequested: number;
  totalLoaded: number;
  failedSymbols: string[];
  stocks: ScreenedStock[];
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

export const CURATED_UNIVERSE: StockMetadata[] = [
  {
    symbol: 'MU',
    name: 'Micron Technology',
    sector: 'AI & Semikonduktor',
    riskLevel: 'Moderat',
    catalystDate: 'Q1–Q4 2027',
    catalystTitle: 'Reset Harga Kontrak HBM AI & Kapasitas Sold Out',
    thesis:
      'Kapasitas High-Bandwidth Memory (HBM) untuk data center AI terjual habis hingga 2027 dengan potensi kenaikan harga kontrak dan arus kas kuat.',
    keyRisk: 'Siklus harga DRAM non-AI dan sensitivitas belanja modal hyperscaler.',
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'AI & Semikonduktor',
    riskLevel: 'Moderat',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Siklus Infrastruktur AI & Ekspansi Agentic Compute',
    thesis:
      'Pemimpin utama GPU data center dan ekosistem perangkat lunak CUDA yang menjadi fondasi belanja AI global.',
    keyRisk: 'Kompresi valuasi jika laju belanja modal cloud melambat atau tekanan chip custom.',
  },
  {
    symbol: 'TSM',
    name: 'Taiwan Semiconductor',
    sector: 'AI & Semikonduktor',
    riskLevel: 'Moderat',
    catalystDate: '2027 Node Ramp',
    catalystTitle: 'Ekspansi Node 2nm & Kemasan CoWoS untuk Chip AI',
    thesis:
      'Pabrikasi utama untuk hampir seluruh chip AI terdepan dunia dengan kekuatan penetapan harga tinggi dan neraca kas solid.',
    keyRisk: 'Risiko geopolitik kawasan dan biaya ekspansi pabrik luar negeri.',
  },
  {
    symbol: 'AMD',
    name: 'Advanced Micro Devices',
    sector: 'AI & Semikonduktor',
    riskLevel: 'Moderat',
    catalystDate: '2027 MI Series',
    catalystTitle: 'Adopsi Akselerator AI Data Center & CPU Server EPYC',
    thesis:
      'Alternatif akselerator AI utama di cloud hyperscaler sekaligus memperluas pangsa pasar prosesor server enterprise.',
    keyRisk: 'Persaingan ketat margin GPU melawan NVIDIA dan chip internal cloud.',
  },
  {
    symbol: 'PLTR',
    name: 'Palantir Technologies',
    sector: 'AI & Semikonduktor',
    riskLevel: 'Tinggi',
    catalystDate: 'Kuartalan 2027',
    catalystTitle: 'Akselerasi Pendapatan Komersial AS (AIP Enterprise)',
    thesis:
      'Platform perangkat lunak AI operasional dengan pertumbuhan segmen komersial dan pertahanan yang konsisten.',
    keyRisk: 'Kelipatan valuasi sangat premium sehingga sensitif terhadap perlambatan tipis.',
  },
  {
    symbol: 'LUNR',
    name: 'Intuitive Machines',
    sector: 'Space & Defense',
    riskLevel: 'Tinggi',
    catalystDate: '2027 Misi IM-3',
    catalystTitle: 'Konversi Backlog Kontrak NASA & Misi Pendaratan Bulan',
    thesis:
      'Didukung backlog kontrak multi-tahun NASA CLPS dan infrastruktur komunikasi/energi lunar yang mulai dikonversi ke pendapatan.',
    keyRisk: 'Risiko teknis biner pada eksekusi misi pendaratan bulan.',
  },
  {
    symbol: 'ASTS',
    name: 'AST SpaceMobile',
    sector: 'Space & Defense',
    riskLevel: 'Tinggi',
    catalystDate: 'Pertengahan 2027',
    catalystTitle: 'Target 45 Satelit BlueBird & Pendapatan Operator Global',
    thesis:
      'Jaringan broadband seluler satelit langsung ke smartphone dengan 60+ mitra operator (AT&T, Verizon, Vodafone, Rakuten).',
    keyRisk: 'Potensi penundaan peluncuran satelit, cash burn tinggi, dan persaingan Starlink.',
  },
  {
    symbol: 'RKLB',
    name: 'Rocket Lab USA',
    sector: 'Space & Defense',
    riskLevel: 'Tinggi',
    catalystDate: 'Q1–Q3 2027',
    catalystTitle: 'Uji Tangki & Peluncuran Perdana Roket Neutron',
    thesis:
      'Pemimpin peluncuran satelit kecil (Electron) yang siap naik kelas ke pasar roket menengah reusable (Neutron) dan sistem satelit.',
    keyRisk: 'Penundaan jadwal uji terbang Neutron dan kerugian operasional jangka pendek.',
  },
  {
    symbol: 'QURE',
    name: 'uniQure N.V.',
    sector: 'Biotech PDUFA',
    riskLevel: 'Ekstrem',
    catalystDate: '1 Mei 2027',
    catalystTitle: 'Keputusan FDA (PDUFA) Terapi Gen AMT-130 Huntington',
    thesis:
      'Jalur Priority Review FDA untuk kandidat terapi pengubah penyakit pertama di dunia bagi penyakit Huntington.',
    keyRisk: 'Sangat biner: penolakan FDA (CRL) atau suara AdCom negatif dapat menjatuhkan harga drastis.',
  },
  {
    symbol: 'BLTE',
    name: 'Belite Bio',
    sector: 'Biotech PDUFA',
    riskLevel: 'Ekstrem',
    catalystDate: 'Q1–Q2 2027',
    catalystTitle: 'Keputusan FDA Tinlarebant untuk Penyakit Retina Stargardt',
    thesis:
      'Berpeluang menjadi terapi oral pertama yang disetujui FDA untuk penyakit degeneratif retina langka Stargardt.',
    keyRisk: 'Risiko penundaan tinjauan regulasi atau permintaan data klinis tambahan.',
  },
  {
    symbol: 'AXSM',
    name: 'Axsome Therapeutics',
    sector: 'Biotech PDUFA',
    riskLevel: 'Tinggi',
    catalystDate: '1 Mei 2027',
    catalystTitle: 'Keputusan FDA (PDUFA) AXS-12 Narkolepsi/Katapleksi',
    thesis:
      'Portofolio obat saraf komersial yang sudah berjalan ditambah jadwal PDUFA tanpa rencana rapat komite penasihat (AdCom).',
    keyRisk: 'Kapasitas ekspansi persentase lebih moderat karena valuasi sudah mid-cap.',
  },
  {
    symbol: 'QBTS',
    name: 'D-Wave Quantum',
    sector: 'Quantum Computing',
    riskLevel: 'Ekstrem',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Konversi RPO, Kontrak Pertahanan & Dana CHIPS Act',
    thesis:
      'Strategi dua platform (annealing komersial + gate-model) dengan momentum bookings dan ekspansi sektor pertahanan.',
    keyRisk: 'Rugi bersih masih lebar, pendapatan tidak merata antar kuartal, dan risiko dilusi.',
  },
  {
    symbol: 'RGTI',
    name: 'Rigetti Computing',
    sector: 'Quantum Computing',
    riskLevel: 'Ekstrem',
    catalystDate: '2027 Roadmap',
    catalystTitle: 'Pendanaan Federal CHIPS Act & Eksekusi Chiplet Modular',
    thesis:
      'Arsitektur prosesor superkonduktor berbasis chiplet dengan dukungan pendanaan riset federal AS dan cadangan kas memadai.',
    keyRisk: 'Pendapatan komersial masih kecil dibanding valuasi dan persaingan dari raksasa cloud.',
  },
  {
    symbol: 'IONQ',
    name: 'IonQ, Inc.',
    sector: 'Quantum Computing',
    riskLevel: 'Ekstrem',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Peningkatan Qubit Algoritmik & Kemitraan Cloud/Defense',
    thesis:
      'Pemimpin komputasi kuantum trapped-ion yang tersedia di cloud utama (AWS, Azure, GCP) dengan fokus jaringan kuantum.',
    keyRisk: 'Volatilitas ekstrem, pembakaran kas tinggi, dan timeline profitabilitas jangka panjang.',
  },
  {
    symbol: 'OKLO',
    name: 'Oklo Inc.',
    sector: 'Nuclear & Power',
    riskLevel: 'Ekstrem',
    catalystDate: '2027–2028 NRC',
    catalystTitle: 'Tinjauan Izin Gabungan NRC (COLA) & Kontrak Daya Data Center',
    thesis:
      'Pengembang reaktor mikro fisi cepat Aurora yang menyasar kontrak jual-beli listrik langsung (PPA) untuk data center AI.',
    keyRisk: 'Belum berpendapatan komersial; sangat sensitif terhadap jadwal regulasi NRC.',
  },
  {
    symbol: 'SMR',
    name: 'NuScale Power',
    sector: 'Nuclear & Power',
    riskLevel: 'Ekstrem',
    catalystDate: 'Menunggu PPA',
    catalystTitle: 'Pemulihan Proyek & Kepastian Kontrak Komersial Mengikat',
    thesis:
      'Pengembang SMR pertama bersertifikasi desain NRC dengan kas tebal untuk menopang pencarian pelanggan utilitas.',
    keyRisk: 'Pendapatan anjlok, proyek Rumania tersendat, pelepasan saham Fluor, dan downgrade analis.',
  },
  {
    symbol: 'GEV',
    name: 'GE Vernova',
    sector: 'Nuclear & Power',
    riskLevel: 'Moderat',
    catalystDate: 'Backlog 2027',
    catalystTitle: 'Eksekusi Backlog Elektrifikasi Grid & Turbin Daya AI',
    thesis:
      'Penerima manfaat langsung dari defisit listrik data center AI dan modernisasi jaringan transmisi global.',
    keyRisk: 'Tekanan margin di segmen energi angin lepas pantai dan valuasi siklikal.',
  },
  {
    symbol: 'BE',
    name: 'Bloom Energy',
    sector: 'Nuclear & Power',
    riskLevel: 'Tinggi',
    catalystDate: 'Kontrak 2027',
    catalystTitle: 'Pengiriman Fuel Cell On-Site untuk Data Center AI',
    thesis:
      'Solusi pasokan listrik mandiri cepat di lokasi data center saat antrean sambungan grid utilitas makin panjang.',
    keyRisk: 'Ketergantungan pada eksekusi proyek besar dan sensitivitas margin manufaktur.',
  },
];

export const DEFAULT_SYMBOLS = CURATED_UNIVERSE.map((item) => item.symbol);

const METADATA_MAP = new Map<string, StockMetadata>(
  CURATED_UNIVERSE.map((item) => [item.symbol, item])
);

const SYMBOL_REGEX = /^[A-Z]{1,5}([.-][A-Z]{1,2})?$/;
const MAX_SYMBOLS_PER_REQUEST = 30;
const CACHE_TTL_MS = 60_000;

interface CacheEntry {
  stock: ScreenedStock;
  expiresAt: number;
}

const stockCache = new Map<string, CacheEntry>();
let lastCronSnapshot: CronRunResult | null = null;

export function getLastCronSnapshot(): CronRunResult | null {
  return lastCronSnapshot;
}

export function sanitizeSymbols(rawInput: string | string[] | undefined): string[] {
  if (!rawInput) {
    return DEFAULT_SYMBOLS;
  }

  const joined = Array.isArray(rawInput) ? rawInput.join(',') : rawInput;
  const parsed = joined
    .split(/[\s,;]+/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => SYMBOL_REGEX.test(s));

  const unique = Array.from(new Set(parsed)).slice(0, MAX_SYMBOLS_PER_REQUEST);
  return unique.length > 0 ? unique : DEFAULT_SYMBOLS;
}

function round(val: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(val * factor) / factor;
}

function computeSMA(closes: number[], period: number): number | null {
  if (closes.length < period) return null;
  const slice = closes.slice(-period);
  const sum = slice.reduce((acc, v) => acc + v, 0);
  return round(sum / period, 2);
}

function computeRSI(closes: number[], period = 14): number | null {
  if (closes.length <= period) return null;
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return round(100 - 100 / (1 + rs), 1);
}

function deriveSignal(params: {
  price: number;
  sma50: number | null;
  sma200: number | null;
  rsi14: number | null;
  drawdownFromHighPct: number;
  distanceFromLowPct: number;
  volumeRatio: number;
  return6mPct: number | null;
}): { signal: SignalLabel; reasons: string[] } {
  const reasons: string[] = [];
  const {
    price,
    sma50,
    sma200,
    rsi14,
    drawdownFromHighPct,
    distanceFromLowPct,
    volumeRatio,
    return6mPct,
  } = params;

  const aboveSma50 = sma50 !== null && price > sma50;
  const aboveSma200 = sma200 !== null && price > sma200;

  if (rsi14 !== null && rsi14 <= 34) {
    reasons.push(`RSI jenuh jual (${rsi14})`);
  } else if (rsi14 !== null && rsi14 >= 72) {
    reasons.push(`RSI jenuh beli (${rsi14})`);
  }

  if (aboveSma50 && aboveSma200) {
    reasons.push('Tren di atas SMA50 & SMA200');
  } else if (aboveSma50) {
    reasons.push('Harga menembus di atas SMA50');
  } else if (sma200 !== null && price < sma200 && drawdownFromHighPct <= -50) {
    reasons.push(`Diskon dalam ${Math.abs(drawdownFromHighPct).toFixed(0)}% dari puncak 52M`);
  }

  if (distanceFromLowPct <= 15) {
    reasons.push(`Dekat support 52M (+${distanceFromLowPct.toFixed(1)}%)`);
  }

  if (volumeRatio >= 1.6) {
    reasons.push(`Lonjakan volume ${volumeRatio.toFixed(1)}x rata-rata`);
  }

  if (return6mPct !== null && return6mPct >= 35) {
    reasons.push(`Momentum 6 bulan +${return6mPct.toFixed(0)}%`);
  }

  // Classify signal deterministically from live indicators
  if (rsi14 !== null && rsi14 >= 73) {
    return { signal: 'Overbought', reasons: reasons.length ? reasons : ['Reli jangka pendek tinggi'] };
  }

  if (aboveSma50 && aboveSma200 && drawdownFromHighPct >= -15 && (rsi14 === null || (rsi14 >= 52 && rsi14 < 73))) {
    return { signal: 'Breakout', reasons: reasons.length ? reasons : ['Momentum tren naik kuat'] };
  }

  if (rsi14 !== null && rsi14 <= 36 && drawdownFromHighPct <= -25) {
    return { signal: 'Oversold Rebound', reasons: reasons.length ? reasons : ['Area jenuh jual untuk pantauan rebound'] };
  }

  if (drawdownFromHighPct <= -65 && !aboveSma50 && (rsi14 === null || rsi14 > 36)) {
    return { signal: 'High Risk', reasons: reasons.length ? reasons : ['Tren turun dalam di bawah rata-rata'] };
  }

  if ((aboveSma200 || drawdownFromHighPct <= -20) && (rsi14 === null || (rsi14 >= 36 && rsi14 <= 60))) {
    return { signal: 'Accumulation', reasons: reasons.length ? reasons : ['Area konsolidasi menarik untuk hold 6–12 bulan'] };
  }

  return { signal: 'Neutral', reasons: reasons.length ? reasons : ['Pergerakan konsolidasi wajar'] };
}

interface RawSeriesData {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  price: number;
  previousClose: number;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  history: PricePoint[];
  volumes: number[];
  dataSource: 'yahoo' | 'stooq';
}

async function fetchYahooChart(symbol: string): Promise<RawSeriesData | null> {
  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];

  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(
        symbol
      )}?range=1y&interval=1d&includePrePost=false`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) continue;

      const json = (await response.json()) as {
        chart?: {
          result?: Array<{
            meta?: {
              symbol?: string;
              shortName?: string;
              longName?: string;
              exchangeName?: string;
              fullExchangeName?: string;
              currency?: string;
              regularMarketPrice?: number;
              regularMarketChangePercent?: number;
              chartPreviousClose?: number;
              previousClose?: number;
              regularMarketDayHigh?: number;
              regularMarketDayLow?: number;
              regularMarketVolume?: number;
              fiftyTwoWeekHigh?: number;
              fiftyTwoWeekLow?: number;
            };
            timestamp?: number[];
            indicators?: {
              quote?: Array<{
                close?: Array<number | null>;
                volume?: Array<number | null>;
              }>;
            };
          }>;
        };
      };

      const result = json.chart?.result?.[0];
      if (!result?.meta) continue;

      const timestamps = result.timestamp ?? [];
      const quote = result.indicators?.quote?.[0];
      const closes = quote?.close ?? [];
      const vols = quote?.volume ?? [];

      const history: PricePoint[] = [];
      const volumes: number[] = [];

      for (let i = 0; i < timestamps.length; i++) {
        const c = closes[i];
        if (typeof c === 'number' && Number.isFinite(c) && c > 0) {
          const dt = new Date(timestamps[i] * 1000).toISOString().slice(0, 10);
          history.push({ date: dt, close: round(c, 2) });
          const v = vols[i];
          volumes.push(typeof v === 'number' && Number.isFinite(v) ? v : 0);
        }
      }

      const lastClose = history.length > 0 ? history[history.length - 1].close : null;
      const prevHistClose = history.length > 1 ? history[history.length - 2].close : null;

      const price = result.meta.regularMarketPrice ?? lastClose;
      if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
        continue;
      }

      let previousClose =
        prevHistClose ??
        result.meta.previousClose ??
        result.meta.chartPreviousClose ??
        price;

      if (
        typeof result.meta.regularMarketChangePercent === 'number' &&
        Number.isFinite(result.meta.regularMarketChangePercent)
      ) {
        const derivedPrev = price / (1 + result.meta.regularMarketChangePercent / 100);
        if (Number.isFinite(derivedPrev) && derivedPrev > 0) {
          previousClose = derivedPrev;
        }
      }

      return {
        symbol: (result.meta.symbol ?? symbol).toUpperCase(),
        name: result.meta.shortName || result.meta.longName || symbol,
        exchange: result.meta.fullExchangeName || result.meta.exchangeName || 'US',
        currency: result.meta.currency || 'USD',
        price: round(price, 2),
        previousClose: round(previousClose, 2),
        dayHigh:
          typeof result.meta.regularMarketDayHigh === 'number'
            ? round(result.meta.regularMarketDayHigh, 2)
            : null,
        dayLow:
          typeof result.meta.regularMarketDayLow === 'number'
            ? round(result.meta.regularMarketDayLow, 2)
            : null,
        volume:
          typeof result.meta.regularMarketVolume === 'number'
            ? result.meta.regularMarketVolume
            : volumes[volumes.length - 1] ?? 0,
        fiftyTwoWeekHigh: result.meta.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: result.meta.fiftyTwoWeekLow,
        history,
        volumes,
        dataSource: 'yahoo',
      };
    } catch {
      // Try next host or fallback
    }
  }

  return null;
}

async function fetchStooqDaily(symbol: string): Promise<RawSeriesData | null> {
  try {
    const stooqSymbol = `${symbol.toLowerCase().replace(/\./g, '-')}.us`;
    const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(stooqSymbol)}&i=d`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MeridianScreener/1.0)',
        Accept: 'text/csv,text/plain',
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!response.ok) return null;
    const text = await response.text();
    const lines = text.trim().split('\n');
    if (lines.length < 3 || !lines[0].toLowerCase().startsWith('date')) {
      return null;
    }

    const recentLines = lines.slice(-260);
    const history: PricePoint[] = [];
    const volumes: number[] = [];
    let lastHigh: number | null = null;
    let lastLow: number | null = null;

    for (const line of recentLines) {
      const parts = line.split(',');
      if (parts.length < 5) continue;
      const date = parts[0].trim();
      const high = Number(parts[2]);
      const low = Number(parts[3]);
      const close = Number(parts[4]);
      const vol = parts[5] ? Number(parts[5]) : 0;

      if (Number.isFinite(close) && close > 0) {
        history.push({ date, close: round(close, 2) });
        volumes.push(Number.isFinite(vol) ? vol : 0);
        lastHigh = Number.isFinite(high) ? round(high, 2) : null;
        lastLow = Number.isFinite(low) ? round(low, 2) : null;
      }
    }

    if (history.length < 2) return null;

    const last = history[history.length - 1];
    const prev = history[history.length - 2];

    return {
      symbol: symbol.toUpperCase(),
      name: METADATA_MAP.get(symbol)?.name ?? symbol,
      exchange: 'US',
      currency: 'USD',
      price: last.close,
      previousClose: prev.close,
      dayHigh: lastHigh,
      dayLow: lastLow,
      volume: volumes[volumes.length - 1] ?? 0,
      history,
      volumes,
      dataSource: 'stooq',
    };
  } catch {
    return null;
  }
}

async function fetchSingleStock(symbol: string, bypassCache = false): Promise<ScreenedStock | null> {
  const now = Date.now();
  if (!bypassCache) {
    const cached = stockCache.get(symbol);
    if (cached && cached.expiresAt > now) {
      return cached.stock;
    }
  }

  const raw = (await fetchYahooChart(symbol)) ?? (await fetchStooqDaily(symbol));
  if (!raw) return null;

  const meta = METADATA_MAP.get(symbol);
  const closes = raw.history.map((h) => h.close);

  const computed52High = closes.length > 0 ? Math.max(...closes, raw.price) : raw.price;
  const computed52Low = closes.length > 0 ? Math.min(...closes, raw.price) : raw.price;
  const fiftyTwoWeekHigh = round(
    Math.max(raw.fiftyTwoWeekHigh ?? computed52High, raw.price),
    2
  );
  const fiftyTwoWeekLow = round(
    Math.min(raw.fiftyTwoWeekLow ?? computed52Low, raw.price),
    2
  );

  const change = round(raw.price - raw.previousClose, 2);
  const changePercent =
    raw.previousClose > 0 ? round((change / raw.previousClose) * 100, 2) : 0;

  const drawdownFromHighPct =
    fiftyTwoWeekHigh > 0
      ? round(((raw.price - fiftyTwoWeekHigh) / fiftyTwoWeekHigh) * 100, 1)
      : 0;
  const distanceFromLowPct =
    fiftyTwoWeekLow > 0
      ? round(((raw.price - fiftyTwoWeekLow) / fiftyTwoWeekLow) * 100, 1)
      : 0;
  const rangeSpan = fiftyTwoWeekHigh - fiftyTwoWeekLow;
  const rangePositionPct =
    rangeSpan > 0
      ? round(Math.max(0, Math.min(100, ((raw.price - fiftyTwoWeekLow) / rangeSpan) * 100)), 1)
      : 50;

  const sma50 = computeSMA(closes, 50);
  const sma200 = computeSMA(closes, 200);
  const rsi14 = computeRSI(closes, 14);

  const idx6m = Math.max(0, closes.length - 126);
  const price6mAgo = closes.length >= 60 ? closes[idx6m] : null;
  const return6mPct =
    price6mAgo && price6mAgo > 0
      ? round(((raw.price - price6mAgo) / price6mAgo) * 100, 1)
      : null;

  const price1yAgo = closes.length >= 180 ? closes[0] : null;
  const return1yPct =
    price1yAgo && price1yAgo > 0
      ? round(((raw.price - price1yAgo) / price1yAgo) * 100, 1)
      : null;

  const recentVolumes = raw.volumes.slice(-30).filter((v) => v > 0);
  const avgVolume30d =
    recentVolumes.length > 0
      ? Math.round(recentVolumes.reduce((a, b) => a + b, 0) / recentVolumes.length)
      : raw.volume;
  const volumeRatio = avgVolume30d > 0 ? round(raw.volume / avgVolume30d, 2) : 1;

  const { signal, reasons } = deriveSignal({
    price: raw.price,
    sma50,
    sma200,
    rsi14,
    drawdownFromHighPct,
    distanceFromLowPct,
    volumeRatio,
    return6mPct,
  });

  // Compact history to ~60 points for smooth SVG charts without bloating JSON payload
  const step = Math.max(1, Math.floor(raw.history.length / 60));
  const compactHistory = raw.history.filter(
    (_, idx) => idx % step === 0 || idx === raw.history.length - 1
  );

  const screened: ScreenedStock = {
    symbol: raw.symbol,
    name: meta?.name ?? raw.name,
    exchange: raw.exchange,
    currency: raw.currency,
    sector: meta?.sector ?? 'Custom',
    riskLevel: meta?.riskLevel ?? 'Tinggi',
    catalystDate: meta?.catalystDate ?? 'Kuartalan / Earnings',
    catalystTitle: meta?.catalystTitle ?? 'Pantauan Teknikal & Laporan Keuangan',
    thesis:
      meta?.thesis ??
      'Saham kustom yang ditambahkan pengguna untuk dipantau tren 52 minggu, RSI, dan momentum SMA50/200.',
    keyRisk:
      meta?.keyRisk ??
      'Periksa arus kas, utang, dan jadwal laporan keuangan terbaru sebelum masuk posisi.',
    referenceTargetAvg: meta?.referenceTargetAvg ?? null,
    referenceTargetHigh: meta?.referenceTargetHigh ?? null,
    price: raw.price,
    previousClose: raw.previousClose,
    change,
    changePercent,
    dayHigh: raw.dayHigh,
    dayLow: raw.dayLow,
    volume: raw.volume,
    avgVolume30d,
    volumeRatio,
    fiftyTwoWeekHigh,
    fiftyTwoWeekLow,
    drawdownFromHighPct,
    distanceFromLowPct,
    rangePositionPct,
    sma50,
    sma200,
    rsi14,
    return6mPct,
    return1yPct,
    impliedUpsidePct:
      fiftyTwoWeekHigh > raw.price
        ? round(((fiftyTwoWeekHigh - raw.price) / raw.price) * 100, 1)
        : 0,
    signal,
    signalReasons: reasons,
    sparkline: closes.slice(-30),
    history: compactHistory,
    dataSource: raw.dataSource,
    updatedAt: new Date().toISOString(),
  };

  stockCache.set(symbol, { stock: screened, expiresAt: now + CACHE_TTL_MS });
  return screened;
}

export async function runScreener(
  symbols: string[],
  options?: { bypassCache?: boolean }
): Promise<ScreenerResponse> {
  const bypassCache = options?.bypassCache ?? false;
  const results: ScreenedStock[] = [];
  const failedSymbols: string[] = [];

  const batchSize = 6;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const chunk = symbols.slice(i, i + batchSize);
    const settled = await Promise.all(
      chunk.map(async (sym) => ({
        sym,
        data: await fetchSingleStock(sym, bypassCache),
      }))
    );

    for (const item of settled) {
      if (item.data) {
        results.push(item.data);
      } else {
        failedSymbols.push(item.sym);
      }
    }
  }

  return {
    status: 'ok',
    fetchedAt: new Date().toISOString(),
    totalRequested: symbols.length,
    totalLoaded: results.length,
    failedSymbols,
    stocks: results,
  };
}

export interface AlertThresholds {
  rsiOversold: number;
  dailyMovePct: number;
  volumeSpike: number;
}

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  rsiOversold: 35,
  dailyMovePct: 5,
  volumeSpike: 1.8,
};

export function evaluateAlerts(
  stocks: ScreenedStock[],
  thresholds: AlertThresholds = DEFAULT_ALERT_THRESHOLDS
): ScreenerAlert[] {
  const alerts: ScreenerAlert[] = [];

  for (const stock of stocks) {
    const triggers: string[] = [];

    if (stock.rsi14 !== null && stock.rsi14 <= thresholds.rsiOversold) {
      triggers.push(`RSI Oversold (${stock.rsi14} <= ${thresholds.rsiOversold})`);
    }
    if (Math.abs(stock.changePercent) >= thresholds.dailyMovePct) {
      const dir = stock.changePercent > 0 ? '+' : '';
      triggers.push(`Gerak Harian Besar (${dir}${stock.changePercent}%)`);
    }
    if (stock.volumeRatio >= thresholds.volumeSpike) {
      triggers.push(`Volume Spike (${stock.volumeRatio}x)`);
    }
    if (stock.signal === 'Breakout' && stock.changePercent >= 2.5) {
      triggers.push('Sinyal Breakout Aktif');
    }

    if (triggers.length > 0) {
      alerts.push({
        symbol: stock.symbol,
        name: stock.name,
        price: stock.price,
        changePercent: stock.changePercent,
        rsi14: stock.rsi14,
        volumeRatio: stock.volumeRatio,
        signal: stock.signal,
        triggers,
      });
    }
  }

  return alerts.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
}

function isValidDiscordWebhook(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'discord.com' || parsed.hostname === 'discordapp.com') &&
      parsed.pathname.startsWith('/api/webhooks/')
    );
  } catch {
    return false;
  }
}

function readTelegramConfig(): { token: string; chatId: string; configured: boolean } {
  const token = (
    process.env.TELEGRAM_BOT_TOKEN ||
    process.env.BOT_TOKEN ||
    ''
  ).trim();
  const chatId = (
    process.env.TELEGRAM_CHAT_ID ||
    process.env.TELEGRAM_BOT_ID ||
    process.env.CHAT_ID ||
    process.env.BOT_ID ||
    ''
  ).trim();

  return {
    token,
    chatId,
    configured: Boolean(token && chatId),
  };
}

async function dispatchNotifications(
  alerts: ScreenerAlert[],
  stocks: ScreenedStock[],
  checkedAt: string,
  forceTest = false
) {
  const tg = readTelegramConfig();
  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim() ?? '';
  const discordConfigured = Boolean(discordUrl && isValidDiscordWebhook(discordUrl));

  const sent = {
    telegram: false,
    telegramConfigured: tg.configured,
    telegramError: null as string | null,
    discord: false,
    discordConfigured,
  };

  const alwaysNotify =
    forceTest ||
    process.env.TELEGRAM_ALWAYS_NOTIFY === '1' ||
    process.env.TELEGRAM_ALWAYS_NOTIFY === 'true';

  if (alerts.length === 0 && !alwaysNotify) return sent;

  let message: string;
  if (alerts.length > 0) {
    const lines = alerts.slice(0, 8).map((a) => {
      const sign = a.changePercent >= 0 ? '+' : '';
      return `• ${a.symbol} ($${a.price.toFixed(2)} | ${sign}${a.changePercent.toFixed(2)}%) — ${a.triggers.join(', ')}`;
    });
    const header = forceTest
      ? `Meridian US Screener — Tes Alert (${checkedAt.slice(0, 16).replace('T', ' ')} UTC)`
      : `Meridian US Screener Alert (${checkedAt.slice(0, 16).replace('T', ' ')} UTC)`;
    message = `${header}\n\n${lines.join('\n')}`;
  } else {
    const sample = stocks.slice(0, 5).map((s) => {
      const sign = s.changePercent >= 0 ? '+' : '';
      return `• ${s.symbol} ($${s.price.toFixed(2)} | ${sign}${s.changePercent.toFixed(2)}% | RSI ${s.rsi14 ?? '-'}) — ${s.signal}`;
    });
    message = `Meridian US Screener — Ping Cron Aktif (${checkedAt.slice(0, 16).replace('T', ' ')} UTC)\nBelum ada saham melewati ambang alert. Cuplikan pantauan:\n\n${sample.join('\n')}`;
  }

  if (tg.configured) {
    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(tg.token)}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: tg.chatId,
            text: message,
            disable_web_page_preview: true,
          }),
          signal: AbortSignal.timeout(6000),
        }
      );
      if (tgRes.ok) {
        sent.telegram = true;
      } else {
        const errBody = (await tgRes.json().catch(() => null)) as {
          description?: string;
        } | null;
        const desc = errBody?.description || `Telegram HTTP ${tgRes.status}`;
        if (/bots can't send messages to bots/i.test(desc)) {
          sent.telegramError =
            "TELEGRAM_CHAT_ID berisi ID Bot, bukan Chat ID akun Telegram Anda. Ambil User/Chat ID pribadi Anda dari @userinfobot.";
        } else if (/chat not found/i.test(desc)) {
          sent.telegramError =
            'Chat tidak ditemukan. Pastikan TELEGRAM_CHAT_ID benar dan Anda sudah menekan /start pada bot Telegram Anda.';
        } else {
          sent.telegramError = desc;
        }
      }
    } catch {
      sent.telegramError = 'Gagal terhubung ke Telegram API (timeout/jaringan)';
    }
  } else if (alwaysNotify) {
    sent.telegramError =
      'Environment variable TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID belum terdeteksi di server (pastikan sudah Redeploy di Vercel setelah menambah Env).';
  }

  if (discordConfigured) {
    try {
      const dcRes = await fetch(discordUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
        signal: AbortSignal.timeout(5000),
      });
      sent.discord = dcRes.ok;
    } catch {
      sent.discord = false;
    }
  }

  return sent;
}

export async function runCronScan(options?: {
  symbols?: string[];
  thresholds?: AlertThresholds;
  notify?: boolean;
  forceTest?: boolean;
}): Promise<CronRunResult> {
  const startedAt = Date.now();
  const envSymbols = process.env.CRON_SYMBOLS;
  const symbols = options?.symbols ?? sanitizeSymbols(envSymbols);
  const screener = await runScreener(symbols, { bypassCache: true });
  const alerts = evaluateAlerts(screener.stocks, options?.thresholds ?? DEFAULT_ALERT_THRESHOLDS);

  const checkedAt = new Date().toISOString();
  const tg = readTelegramConfig();
  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim() ?? '';
  const discordConfigured = Boolean(discordUrl && isValidDiscordWebhook(discordUrl));

  const notificationsSent =
    options?.notify !== false
      ? await dispatchNotifications(alerts, screener.stocks, checkedAt, options?.forceTest ?? false)
      : {
          telegram: false,
          telegramConfigured: tg.configured,
          telegramError: null,
          discord: false,
          discordConfigured,
        };

  const topOpportunities = [...screener.stocks]
    .sort((a, b) => {
      const score = (s: ScreenedStock) => {
        let pts = 0;
        if (s.signal === 'Oversold Rebound') pts += 35;
        if (s.signal === 'Breakout') pts += 30;
        if (s.signal === 'Accumulation') pts += 25;
        if (s.rsi14 !== null && s.rsi14 <= 40) pts += 15;
        if (s.volumeRatio >= 1.5) pts += 10;
        return pts;
      };
      return score(b) - score(a);
    })
    .slice(0, 6)
    .map((s) => ({
      symbol: s.symbol,
      price: s.price,
      changePercent: s.changePercent,
      rsi14: s.rsi14,
      drawdownFromHighPct: s.drawdownFromHighPct,
      signal: s.signal,
    }));

  const summary: CronRunResult = {
    status: 'ok',
    checkedAt,
    durationMs: Date.now() - startedAt,
    scannedCount: screener.totalLoaded,
    failedCount: screener.failedSymbols.length,
    alertCount: alerts.length,
    alerts,
    topOpportunities,
    notificationsSent,
  };

  lastCronSnapshot = summary;
  return summary;
}
