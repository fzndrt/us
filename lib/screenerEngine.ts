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

export interface StockMetadata {
  symbol: string;
  name: string;
  sector: SectorKey;
  tier: ConvictionTier;
  riskLevel: RiskLevel;
  horizonLabel: string;
  catalystDate: string;
  catalystTitle: string;
  macroTailwind: string;
  thesis: string;
  keyRisk: string;
  suggestedAllocation: string;
}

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

export const CURATED_UNIVERSE: StockMetadata[] = [
  // TIER 1 — CORE CONVICTION (Fundamental & Pricing Power H1 2027)
  {
    symbol: 'MU',
    name: 'Micron Technology',
    sector: 'AI & Semikonduktor',
    tier: 'Tier 1 · Core',
    riskLevel: 'Moderat',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Q1–Q4 2027',
    catalystTitle: 'Reset Harga Kontrak HBM AI & Kapasitas Sold Out',
    macroTailwind:
      'Ketimpangan pasokan memori AI (HBM) terketat di pasar teknologi; kebal terhadap perlambatan belanja ritel.',
    thesis:
      'Kapasitas High-Bandwidth Memory (HBM) untuk data center AI terjual habis hingga 2027 dengan potensi kenaikan harga kontrak dan ekspansi margin laba nyata.',
    keyRisk: 'Siklus harga DRAM non-AI dan sensitivitas belanja modal hyperscaler.',
    suggestedAllocation: '35%–50% (Core)',
  },
  {
    symbol: 'TSM',
    name: 'Taiwan Semiconductor',
    sector: 'AI & Semikonduktor',
    tier: 'Tier 1 · Core',
    riskLevel: 'Moderat',
    horizonLabel: '6–12 Bulan',
    catalystDate: '2027 Node Ramp',
    catalystTitle: 'Ekspansi Node 2nm & Kemasan CoWoS untuk Chip AI',
    macroTailwind:
      'Penerima langsung belanja modal $1,3T raksasa cloud tanpa harus menebak pemenang model AI.',
    thesis:
      'Monopoli pabrikasi chip AI terdepan dunia dengan kekuatan penetapan harga tinggi dan arus kas sangat kuat.',
    keyRisk: 'Risiko geopolitik kawasan dan biaya ekspansi pabrik luar negeri.',
    suggestedAllocation: '30%–45% (Core)',
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'AI & Semikonduktor',
    tier: 'Tier 1 · Core',
    riskLevel: 'Moderat',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Siklus Infrastruktur AI & Ekspansi Agentic Compute',
    macroTailwind:
      'Standar komputasi AI global dengan ekosistem CUDA yang mengunci adopsi enterprise.',
    thesis:
      'Pemimpin utama GPU data center dengan permintaan komputasi inferensi dan agen AI yang terus meningkat.',
    keyRisk: 'Kompresi valuasi jika laju belanja modal cloud melambat atau tekanan chip custom.',
    suggestedAllocation: '25%–40% (Core)',
  },
  {
    symbol: 'AMD',
    name: 'Advanced Micro Devices',
    sector: 'AI & Semikonduktor',
    tier: 'Tier 1 · Core',
    riskLevel: 'Moderat',
    horizonLabel: '6–12 Bulan',
    catalystDate: '2027 MI Series',
    catalystTitle: 'Adopsi Akselerator AI Data Center & CPU Server EPYC',
    macroTailwind:
      'Diversifikasi pemasok GPU oleh hyperscaler mendorong ruang pangsa pasar kedua terbesar.',
    thesis:
      'Alternatif akselerator AI utama di cloud hyperscaler sekaligus memperluas pangsa pasar CPU server enterprise.',
    keyRisk: 'Persaingan ketat margin GPU melawan NVIDIA dan chip internal cloud.',
    suggestedAllocation: '20%–35% (Core)',
  },
  {
    symbol: 'GEV',
    name: 'GE Vernova',
    sector: 'Nuclear & Power',
    tier: 'Tier 1 · Core',
    riskLevel: 'Moderat',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Backlog 2027',
    catalystTitle: 'Eksekusi Backlog Elektrifikasi Grid & Turbin Daya AI',
    macroTailwind:
      'Defisit listrik data center AI menciptakan siklus pertumbuhan multi-tahun pada turbin dan transmisi.',
    thesis:
      'Penerima manfaat langsung dari kekurangan pasokan listrik data center AI dan modernisasi jaringan listrik AS.',
    keyRisk: 'Tekanan margin di segmen angin lepas pantai dan valuasi siklikal.',
    suggestedAllocation: '25%–40% (Core)',
  },
  {
    symbol: 'BE',
    name: 'Bloom Energy',
    sector: 'Nuclear & Power',
    tier: 'Tier 1 · Core',
    riskLevel: 'Tinggi',
    horizonLabel: '3–9 Bulan',
    catalystDate: 'Kontrak 2027',
    catalystTitle: 'Pengiriman Fuel Cell On-Site untuk Data Center AI',
    macroTailwind:
      'Antrean sambungan grid listrik 3–5 tahun memaksa data center memakai pembangkit mandiri cepat.',
    thesis:
      'Solusi pasokan listrik mandiri cepat di lokasi data center saat keterbatasan grid makin parah.',
    keyRisk: 'Ketergantungan pada eksekusi proyek besar dan sensitivitas margin manufaktur.',
    suggestedAllocation: '20%–30% (Growth)',
  },
  {
    symbol: 'PLTR',
    name: 'Palantir Technologies',
    sector: 'AI & Semikonduktor',
    tier: 'Tier 1 · Core',
    riskLevel: 'Tinggi',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Kuartalan 2027',
    catalystTitle: 'Akselerasi Pendapatan Komersial AS (AIP Enterprise)',
    macroTailwind:
      'Transisi AI dari fase infrastruktur ke monetisasi perangkat lunak operasional di korporasi & pertahanan.',
    thesis:
      'Platform AI operasional dengan pertumbuhan segmen komersial AS dan kontrak pertahanan jangka panjang.',
    keyRisk: 'Valuasi premium sangat sensitif terhadap perlambatan pertumbuhan tipis.',
    suggestedAllocation: '20%–30% (Growth)',
  },

  // TIER 2 — HIGH-ALPHA REBOUND & EXECUTION (Space & Commercial Scaling 2027)
  {
    symbol: 'LUNR',
    name: 'Intuitive Machines',
    sector: 'Space & Defense',
    tier: 'Tier 2 · Rebound',
    riskLevel: 'Tinggi',
    horizonLabel: '3–12 Bulan',
    catalystDate: '2027 Misi IM-3',
    catalystTitle: 'Konversi Backlog Kontrak NASA $1,87M & Misi Bulan',
    macroTailwind:
      'Anggaran luar angkasa dan pertahanan AS bersifat inelastis terhadap suku bunga The Fed.',
    thesis:
      'Mengantongi backlog kontrak nyata $1,87 miliar dengan proyeksi 40%–45% terkonversi menjadi pendapatan sepanjang 2027.',
    keyRisk: 'Risiko teknis biner pada eksekusi misi pendaratan bulan.',
    suggestedAllocation: '20%–35% (Alpha)',
  },
  {
    symbol: 'ASTS',
    name: 'AST SpaceMobile',
    sector: 'Space & Defense',
    tier: 'Tier 2 · Rebound',
    riskLevel: 'Tinggi',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Pertengahan 2027',
    catalystTitle: 'Target 45 Satelit BlueBird & Pendapatan Operator Global',
    macroTailwind:
      'Pasca aksi jual pajak akhir tahun, diskon tajam menciptakan rasio risk-reward asimetris menuju komersialisasi 2027.',
    thesis:
      'Jaringan seluler broadband satelit langsung ke smartphone dengan 60+ mitra operator (AT&T, Verizon, Vodafone, Rakuten).',
    keyRisk: 'Penundaan peluncuran satelit, pembakaran kas tinggi, dan persaingan Starlink.',
    suggestedAllocation: '20%–30% (Alpha)',
  },
  {
    symbol: 'RKLB',
    name: 'Rocket Lab USA',
    sector: 'Space & Defense',
    tier: 'Tier 2 · Rebound',
    riskLevel: 'Tinggi',
    horizonLabel: '3–12 Bulan',
    catalystDate: 'Q1–Q3 2027',
    catalystTitle: 'Uji Tangki Q1 2027 & Peluncuran Perdana Roket Neutron',
    macroTailwind:
      'Kebutuhan alternatif peluncuran orbit menengah selain SpaceX mendorong kontrak komersial & pertahanan.',
    thesis:
      'Pemimpin roket kecil (Electron) yang siap masuk ke pasar roket menengah reusable (Neutron) dan sistem satelit.',
    keyRisk: 'Penundaan ulang jadwal uji terbang Neutron dan kerugian operasional jangka pendek.',
    suggestedAllocation: '25%–35% (Alpha)',
  },

  // TIER 3 — BINARY MOONSHOT CATALYSTS (Q1–Q2 2027 Biotech & Frontier High-Beta)
  {
    symbol: 'QURE',
    name: 'uniQure N.V.',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–6 Bulan',
    catalystDate: '1 Mei 2027',
    catalystTitle: 'Keputusan FDA (PDUFA) Terapi Gen AMT-130 Huntington',
    macroTailwind:
      'Katalis FDA Priority Review kebal terhadap arah suku bunga The Fed; pasar mencari pertumbuhan independen.',
    thesis:
      'Kandidat terapi gen pertama di dunia yang memperlambat penyakit Huntington dengan data klinis jangka panjang kuat.',
    keyRisk: 'Sangat biner: penolakan FDA (CRL) atau suara AdCom negatif dapat menjatuhkan harga -60% s.d. -80%.',
    suggestedAllocation: '10%–20% (Biner)',
  },
  {
    symbol: 'BLTE',
    name: 'Belite Bio',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–6 Bulan',
    catalystDate: 'Q1–Q2 2027',
    catalystTitle: 'Keputusan FDA Tinlarebant untuk Penyakit Retina Stargardt',
    macroTailwind:
      'Obat penyakit langka (orphan drug) memiliki kekuatan harga tinggi dan menarik minat akuisisi farmasi besar.',
    thesis:
      'Berpeluang menjadi terapi oral pertama yang disetujui FDA untuk penyakit retina degeneratif Stargardt.',
    keyRisk: 'Risiko penundaan tinjauan regulasi atau permintaan data tambahan FDA.',
    suggestedAllocation: '10%–20% (Biner)',
  },
  {
    symbol: 'AXSM',
    name: 'Axsome Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Tinggi',
    horizonLabel: '3–6 Bulan',
    catalystDate: '1 Mei 2027',
    catalystTitle: 'Keputusan FDA (PDUFA) AXS-12 Narkolepsi Tanpa AdCom',
    macroTailwind:
      'Rotasi ke bioteknologi yang sudah punya penjualan komersial saat pasar menghindari saham bakar kas murni.',
    thesis:
      'Portofolio obat saraf komersial yang terus tumbuh ditambah jadwal PDUFA tanpa rapat komite penasihat (AdCom).',
    keyRisk: 'Ruang kenaikan persentase lebih moderat dibanding micro-cap biotech.',
    suggestedAllocation: '15%–25% (Taktis)',
  },
  {
    symbol: 'DYN',
    name: 'Dyne Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '1–6 Bulan',
    catalystDate: 'Q1 2027',
    catalystTitle: 'Milestone Klinis & Regulasi Penyakit Otot Genetik Langka',
    macroTailwind:
      'Kandidat kuat akuisisi (M&A) big pharma di bidang terapi genetik otot langka pada H1 2027.',
    thesis:
      'Platform pengiriman terapi presisi untuk penyakit otot langka (DM1/DMD) dengan jendela katalis regulasi Q1 2027.',
    keyRisk: 'Volatilitas ekstrem terhadap hasil data keamanan klinis dan kebutuhan pendanaan.',
    suggestedAllocation: '10%–15% (Biner)',
  },
  {
    symbol: 'PMVP',
    name: 'PMV Pharmaceuticals',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '1–6 Bulan',
    catalystDate: 'Q1 2027',
    catalystTitle: 'Milestone Regulasi / NDA Rezatapopt Onkologi Mutasi p53',
    macroTailwind:
      'Onkologi presisi dengan target mutasi spesifik sering memicu lonjakan tajam menjelang pendaftaran NDA.',
    thesis:
      'Mengembangkan terapi bertarget rezatapopt untuk tumor padat mutasi p53 Y220C dengan jendela katalis Q1 2027.',
    keyRisk: 'Micro-cap klinis berisiko tinggi bila data respons meleset atau terjadi dilusi saham.',
    suggestedAllocation: '10%–15% (Biner)',
  },
  {
    symbol: 'STOK',
    name: 'Stoke Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '1–6 Bulan',
    catalystDate: 'Q1 2027',
    catalystTitle: 'Katalis Regulasi Zorevunersen untuk Sindrom Dravet',
    macroTailwind:
      'Terapi epilepsi genetik langka memiliki nilai komersial orphan drug yang sangat tinggi.',
    thesis:
      'Terapi RNA zorevunersen menyasar akar genetik sindrom Dravet dengan katalis penting di awal 2027.',
    keyRisk: 'Sangat sensitif terhadap umpan balik FDA dan jadwal studi konfirmasi.',
    suggestedAllocation: '10%–15% (Biner)',
  },
  {
    symbol: 'MLTX',
    name: 'MoonLake Immunotherapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '1–6 Bulan',
    catalystDate: 'Q1 2027',
    catalystTitle: 'Readout Fase 3 (IZAR-2) Sonelokimab Imunologi',
    macroTailwind:
      'Imunologi/dermatologi adalah salah satu pasar obat bernilai puluhan miliar dolar yang paling diburu big pharma.',
    thesis:
      'Kandidat utama sonelokimab menghadapi pembacaan data Fase 3 IZAR-2 di Q1 2027 sebagai pemicu revaluasi besar.',
    keyRisk: 'Kegagalan mencapai target efikasi primer Fase 3 akan langsung menekan harga secara drastis.',
    suggestedAllocation: '10%–15% (Biner)',
  },
  {
    symbol: 'QBTS',
    name: 'D-Wave Quantum',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–12 Bulan',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Konversi RPO, Kontrak Pertahanan & Dana CHIPS Act',
    macroTailwind:
      'Ekspansi komputasi kuantum ke sektor pertahanan dan hibah federal menjaga narasi high-beta di 2027.',
    thesis:
      'Strategi dua platform (annealing komersial + gate-model) dengan lonjakan bookings dan rencana ekspansi pertahanan.',
    keyRisk: 'Rugi bersih masih lebar, pendapatan antar kuartal tidak merata, dan risiko dilusi.',
    suggestedAllocation: '10%–15% (Spekulatif)',
  },
  {
    symbol: 'RGTI',
    name: 'Rigetti Computing',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–12 Bulan',
    catalystDate: '2027 Roadmap',
    catalystTitle: 'Pendanaan Federal CHIPS Act & Eksekusi Chiplet Modular',
    macroTailwind:
      'Dukungan dana riset pemerintah AS dan kas tebal memberi napas panjang pengembangan chip kuantum.',
    thesis:
      'Arsitektur prosesor superkonduktor berbasis chiplet dengan dukungan pendanaan CHIPS Act.',
    keyRisk: 'Pendapatan komersial masih sangat kecil dibanding kapitalisasi pasarnya.',
    suggestedAllocation: '10%–15% (Spekulatif)',
  },
  {
    symbol: 'IONQ',
    name: 'IonQ, Inc.',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–12 Bulan',
    catalystDate: 'Sepanjang 2027',
    catalystTitle: 'Peningkatan Qubit Algoritmik & Kemitraan Cloud/Defense',
    macroTailwind:
      'Pemimpin komputasi kuantum trapped-ion yang paling banyak dipantau institusi ritel & tematik.',
    thesis:
      'Sistem trapped-ion terintegrasi di AWS, Azure, dan GCP dengan fokus jaringan kuantum & kontrak pertahanan.',
    keyRisk: 'Volatilitas ekstrem, pembakaran kas tinggi, dan profitabilitas jangka panjang.',
    suggestedAllocation: '10%–15% (Spekulatif)',
  },
  {
    symbol: 'OKLO',
    name: 'Oklo Inc.',
    sector: 'Nuclear & Power',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–12 Bulan',
    catalystDate: '2027–2028 NRC',
    catalystTitle: 'Tinjauan Izin Gabungan NRC (COLA) & Kontrak PPA AI',
    macroTailwind:
      'Narasi nuklir generasi baru untuk memasok energi baseload bebas karbon ke data center AI.',
    thesis:
      'Pengembang reaktor mikro fisi cepat Aurora yang membidik kontrak jual listrik langsung (PPA) ke data center.',
    keyRisk: 'Belum berpendapatan komersial; sangat sensitif terhadap jadwal regulasi NRC.',
    suggestedAllocation: '10%–15% (Spekulatif)',
  },
  {
    symbol: 'SMR',
    name: 'NuScale Power',
    sector: 'Nuclear & Power',
    tier: 'Tier 3 · Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Menunggu PPA',
    catalystTitle: 'Pemulihan Proyek & Kepastian Kontrak Komersial Mengikat',
    macroTailwind:
      'Saat ini masih berada dalam tekanan fundamental; hanya menarik jika muncul kontrak binding PPA baru.',
    thesis:
      'Pengembang SMR pertama bersertifikasi desain NRC dengan cadangan kas untuk mencari pelanggan utilitas baru.',
    keyRisk: 'Pendapatan anjlok, proyek Rumania tersendat, pelepasan saham Fluor, dan downgrade analis.',
    suggestedAllocation: '0%–10% (Tunggu Konfirmasi)',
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

function computeEMASeries(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  let ema = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const result: number[] = [ema];
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    result.push(ema);
  }
  return result;
}

function computeMACD(closes: number[]): {
  line: number | null;
  signal: number | null;
  histogram: number | null;
} {
  if (closes.length < 35) return { line: null, signal: null, histogram: null };
  const ema12 = computeEMASeries(closes, 12);
  const ema26 = computeEMASeries(closes, 26);
  const offset = 26 - 12;
  const macdSeries: number[] = [];
  for (let i = 0; i < ema26.length; i++) {
    macdSeries.push(ema12[i + offset] - ema26[i]);
  }
  if (macdSeries.length < 9) return { line: null, signal: null, histogram: null };
  const signalSeries = computeEMASeries(macdSeries, 9);
  const line = macdSeries[macdSeries.length - 1];
  const signal = signalSeries[signalSeries.length - 1];
  return {
    line: round(line, 3),
    signal: round(signal, 3),
    histogram: round(line - signal, 3),
  };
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

interface OhlcvBar {
  date: string;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function computeATR(bars: OhlcvBar[], period = 14): number | null {
  if (bars.length <= period) return null;
  const trs: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const prevClose = bars[i - 1].close;
    const tr = Math.max(
      bars[i].high - bars[i].low,
      Math.abs(bars[i].high - prevClose),
      Math.abs(bars[i].low - prevClose)
    );
    trs.push(tr);
  }
  const recent = trs.slice(-period);
  if (recent.length < period) return null;
  return round(recent.reduce((a, b) => a + b, 0) / period, 2);
}

function computeAnnualizedVolatility(closes: number[]): number | null {
  if (closes.length < 22) return null;
  const slice = closes.slice(-60);
  const returns: number[] = [];
  for (let i = 1; i < slice.length; i++) {
    if (slice[i - 1] > 0 && slice[i] > 0) {
      returns.push(Math.log(slice[i] / slice[i - 1]));
    }
  }
  if (returns.length < 15) return null;
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / (returns.length - 1);
  return round(Math.sqrt(variance) * Math.sqrt(252) * 100, 1);
}

function computeVolumeFlow(bars: OhlcvBar[]): {
  bias: VolumeFlowBias;
  ratio: number;
} {
  if (bars.length < 6) return { bias: 'Seimbang', ratio: 1 };
  const recent = bars.slice(-21);
  let upVol = 0;
  let downVol = 0;

  for (let i = 1; i < recent.length; i++) {
    if (recent[i].close >= recent[i - 1].close) {
      upVol += recent[i].volume;
    } else {
      downVol += recent[i].volume;
    }
  }

  if (downVol <= 0 && upVol <= 0) return { bias: 'Seimbang', ratio: 1 };
  if (downVol <= 0) return { bias: 'Akumulasi', ratio: 2.5 };

  const ratio = round(upVol / downVol, 2);
  if (ratio >= 1.25) return { bias: 'Akumulasi', ratio };
  if (ratio <= 0.8) return { bias: 'Distribusi', ratio };
  return { bias: 'Seimbang', ratio };
}

function computeTradePlan(params: {
  price: number;
  sma20: number | null;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  atr14: number | null;
  tier: ConvictionTier;
  suggestedAllocation: string;
}): TradePlan {
  const { price, sma20, fiftyTwoWeekHigh, fiftyTwoWeekLow, atr14, tier, suggestedAllocation } =
    params;
  const effectiveAtr = atr14 && atr14 > 0 ? atr14 : Math.max(price * 0.04, 0.05);

  const entryAnchor = sma20 !== null && sma20 < price && sma20 > price * 0.9 ? sma20 : price * 0.97;
  const entryLow = round(Math.max(fiftyTwoWeekLow * 0.98, Math.min(entryAnchor, price * 0.985)), 2);
  const entryHigh = round(price * 1.015, 2);

  // Disciplined ATR-based stop loss bounded between -8% and -32%
  const rawStop = price - 2.1 * effectiveAtr;
  const minStop = price * (tier === 'Tier 1 · Core' ? 0.82 : 0.7);
  const maxStop = price * 0.92;
  const stopLoss = round(Math.max(0.05, Math.min(maxStop, Math.max(minStop, rawStop))), 2);
  const stopLossPct = round(((stopLoss - price) / price) * 100, 1);

  const riskPerShare = Math.max(price - stopLoss, price * 0.05);

  // Target 1: Near-term swing (at least 1.6x risk or +18% to +35%)
  const t1Raw = Math.max(price + riskPerShare * 1.6, price + 2.8 * effectiveAtr);
  const target1 = round(t1Raw, 2);
  const target1Pct = round(((target1 - price) / price) * 100, 1);

  // Target 2: 3–6 month capital gain target (anchored to 52W High recovery or 3x risk)
  const recoveryTarget = fiftyTwoWeekHigh > price * 1.25 ? fiftyTwoWeekHigh * 0.95 : price * 1.45;
  const t2Raw = Math.max(target1 * 1.15, Math.min(recoveryTarget, price + riskPerShare * 4.5));
  const target2 = round(Math.max(t2Raw, price + riskPerShare * 2.5), 2);
  const target2Pct = round(((target2 - price) / price) * 100, 1);

  const riskRewardRatio = round((target2 - price) / riskPerShare, 2);

  return {
    entryLow,
    entryHigh,
    stopLoss,
    stopLossPct,
    target1,
    target1Pct,
    target2,
    target2Pct,
    riskRewardRatio,
    suggestedAllocation,
  };
}

function computeInstitutionalScore(params: {
  symbol: string;
  tier: ConvictionTier;
  price: number;
  sma50: number | null;
  sma200: number | null;
  rsi14: number | null;
  macdHistogram: number | null;
  drawdownFromHighPct: number;
  distanceFromLowPct: number;
  volumeRatio: number;
  upDownVolumeRatio: number;
  return3mPct: number | null;
  return6mPct: number | null;
  riskRewardRatio: number;
}): {
  pillarScore: FourPillarScore;
  signal: SignalLabel;
  managerAction: ManagerAction;
  reasons: string[];
} {
  const {
    symbol,
    tier,
    price,
    sma50,
    sma200,
    rsi14,
    macdHistogram,
    drawdownFromHighPct,
    distanceFromLowPct,
    volumeRatio,
    upDownVolumeRatio,
    return3mPct,
    return6mPct,
    riskRewardRatio,
  } = params;

  const reasons: string[] = [];
  const aboveSma50 = sma50 !== null && price > sma50;
  const aboveSma200 = sma200 !== null && price > sma200;

  // Pillar 1: Trend & Momentum (0–25)
  let trend = 8;
  if (aboveSma50 && aboveSma200) {
    trend += 10;
    reasons.push('Tren bullish di atas SMA50 & SMA200');
  } else if (aboveSma50) {
    trend += 6;
    reasons.push('Harga menembus di atas SMA50');
  } else if (aboveSma200) {
    trend += 4;
  } else if (drawdownFromHighPct <= -60) {
    trend -= 4;
  }

  if (macdHistogram !== null && macdHistogram > 0) {
    trend += 4;
    reasons.push('Histogram MACD positif (momentum beli)');
  }
  if (return3mPct !== null && return3mPct > 10) trend += 3;
  else if (return6mPct !== null && return6mPct > 25) trend += 3;
  trend = Math.max(0, Math.min(25, Math.round(trend)));

  // Pillar 2: Technical Valuation / Discount & R:R (0–25)
  let valuation = 10;
  if (rsi14 !== null && rsi14 <= 36) {
    valuation += 8;
    reasons.push(`RSI jenuh jual (${rsi14}) — area pantauan rebound`);
  } else if (rsi14 !== null && rsi14 >= 37 && rsi14 <= 58) {
    valuation += 6;
  } else if (rsi14 !== null && rsi14 >= 72) {
    valuation -= 7;
    reasons.push(`RSI jenuh beli (${rsi14}) — rawan koreksi sehat`);
  }

  if (drawdownFromHighPct <= -20 && drawdownFromHighPct >= -55) {
    valuation += 5;
    reasons.push(`Diskon menarik ${Math.abs(drawdownFromHighPct).toFixed(0)}% dari 52M High`);
  } else if (drawdownFromHighPct < -55) {
    valuation += 2;
    reasons.push(`Terdiskon dalam ${Math.abs(drawdownFromHighPct).toFixed(0)}% dari 52M High`);
  }

  if (riskRewardRatio >= 2.5) valuation += 4;
  else if (riskRewardRatio >= 1.8) valuation += 2;
  valuation = Math.max(0, Math.min(25, Math.round(valuation)));

  // Pillar 3: Institutional Volume Flow (0–25)
  let flow = 10;
  if (upDownVolumeRatio >= 1.4) {
    flow += 9;
    reasons.push(`Arus volume akumulasi kuat (${upDownVolumeRatio}x)`);
  } else if (upDownVolumeRatio >= 1.15) {
    flow += 5;
  } else if (upDownVolumeRatio <= 0.75) {
    flow -= 6;
    reasons.push(`Tekanan distribusi volume (${upDownVolumeRatio}x)`);
  }

  if (volumeRatio >= 1.7) {
    flow += 6;
    reasons.push(`Lonjakan volume ${volumeRatio.toFixed(1)}x rata-rata 30H`);
  } else if (volumeRatio >= 1.25) {
    flow += 3;
  }
  flow = Math.max(0, Math.min(25, Math.round(flow)));

  // Pillar 4: H1 2027 Catalyst & Macro Resilience (0–25)
  let catalyst = 14;
  if (tier === 'Tier 1 · Core') catalyst = 22;
  else if (tier === 'Tier 2 · Rebound') catalyst = 19;
  else if (tier === 'Tier 3 · Biner') catalyst = 16;

  // Special fundamental risk haircut for SMR due to stalled projects / analyst sell downgrades
  if (symbol === 'SMR') {
    catalyst = 7;
    reasons.push('Hati-hati: proyek tersendat & tekanan fundamental (menunggu PPA mengikat)');
  } else if (distanceFromLowPct <= 15 && tier !== 'Custom') {
    reasons.push(`Dekat area support 52M (+${distanceFromLowPct.toFixed(1)}%)`);
  }

  const total = Math.max(0, Math.min(100, trend + valuation + flow + catalyst));

  // Technical Signal Label
  let signal: SignalLabel = 'Neutral';
  if (rsi14 !== null && rsi14 >= 73) {
    signal = 'Overbought';
  } else if (
    aboveSma50 &&
    aboveSma200 &&
    drawdownFromHighPct >= -18 &&
    (rsi14 === null || (rsi14 >= 50 && rsi14 < 73))
  ) {
    signal = 'Breakout';
  } else if (rsi14 !== null && rsi14 <= 36 && drawdownFromHighPct <= -20) {
    signal = 'Oversold Rebound';
  } else if ((drawdownFromHighPct <= -65 && !aboveSma50 && upDownVolumeRatio < 0.9) || symbol === 'SMR') {
    signal = 'High Risk';
  } else if ((aboveSma200 || drawdownFromHighPct <= -20) && (rsi14 === null || rsi14 <= 62)) {
    signal = 'Accumulation';
  }

  // Fund Manager Decision Action
  let managerAction: ManagerAction = 'WATCHLIST';
  if (signal === 'Overbought') {
    managerAction = 'TAKE PROFIT / WAIT';
  } else if (signal === 'High Risk' || total < 45) {
    managerAction = 'AVOID / HIGH RISK';
  } else if (total >= 74 && riskRewardRatio >= 2.0) {
    managerAction = 'STRONG BUY SETUP';
  } else if (total >= 60) {
    managerAction = 'ACCUMULATE';
  }

  return {
    pillarScore: { total, trend, valuation, flow, catalyst },
    signal,
    managerAction,
    reasons: reasons.length > 0 ? reasons.slice(0, 4) : ['Pergerakan konsolidasi wajar'],
  };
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
  bars: OhlcvBar[];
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
                high?: Array<number | null>;
                low?: Array<number | null>;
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
      const highs = quote?.high ?? [];
      const lows = quote?.low ?? [];
      const closes = quote?.close ?? [];
      const vols = quote?.volume ?? [];

      const bars: OhlcvBar[] = [];

      for (let i = 0; i < timestamps.length; i++) {
        const c = closes[i];
        if (typeof c === 'number' && Number.isFinite(c) && c > 0) {
          const dt = new Date(timestamps[i] * 1000).toISOString().slice(0, 10);
          const h = typeof highs[i] === 'number' && Number.isFinite(highs[i]!) ? highs[i]! : c;
          const l = typeof lows[i] === 'number' && Number.isFinite(lows[i]!) ? lows[i]! : c;
          const v = typeof vols[i] === 'number' && Number.isFinite(vols[i]!) ? vols[i]! : 0;
          bars.push({
            date: dt,
            high: round(h, 2),
            low: round(l, 2),
            close: round(c, 2),
            volume: v,
          });
        }
      }

      const lastClose = bars.length > 0 ? bars[bars.length - 1].close : null;
      const prevHistClose = bars.length > 1 ? bars[bars.length - 2].close : null;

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
            : bars[bars.length - 1]?.volume ?? 0,
        fiftyTwoWeekHigh: result.meta.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: result.meta.fiftyTwoWeekLow,
        bars,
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
        'User-Agent': 'Mozilla/5.0',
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
    const bars: OhlcvBar[] = [];

    for (const line of recentLines) {
      const parts = line.split(',');
      if (parts.length < 5) continue;
      const date = parts[0].trim();
      const high = Number(parts[2]);
      const low = Number(parts[3]);
      const close = Number(parts[4]);
      const vol = parts[5] ? Number(parts[5]) : 0;

      if (Number.isFinite(close) && close > 0) {
        bars.push({
          date,
          high: Number.isFinite(high) ? round(high, 2) : round(close, 2),
          low: Number.isFinite(low) ? round(low, 2) : round(close, 2),
          close: round(close, 2),
          volume: Number.isFinite(vol) ? vol : 0,
        });
      }
    }

    if (bars.length < 2) return null;
    const last = bars[bars.length - 1];
    const prev = bars[bars.length - 2];

    return {
      symbol: symbol.toUpperCase(),
      name: METADATA_MAP.get(symbol)?.name ?? symbol,
      exchange: 'US',
      currency: 'USD',
      price: last.close,
      previousClose: prev.close,
      dayHigh: last.high,
      dayLow: last.low,
      volume: last.volume,
      bars,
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
  const closes = raw.bars.map((b) => b.close);
  const volumes = raw.bars.map((b) => b.volume);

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

  const sma20 = computeSMA(closes, 20);
  const sma50 = computeSMA(closes, 50);
  const sma200 = computeSMA(closes, 200);
  const rsi14 = computeRSI(closes, 14);
  const macd = computeMACD(closes);
  const atr14 = computeATR(raw.bars, 14);
  const atrPct = atr14 !== null && raw.price > 0 ? round((atr14 / raw.price) * 100, 2) : null;
  const annualizedVolPct = computeAnnualizedVolatility(closes);
  const volumeFlow = computeVolumeFlow(raw.bars);

  const idx3m = Math.max(0, closes.length - 63);
  const price3mAgo = closes.length >= 40 ? closes[idx3m] : null;
  const return3mPct =
    price3mAgo && price3mAgo > 0
      ? round(((raw.price - price3mAgo) / price3mAgo) * 100, 1)
      : null;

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

  const recentVolumes = volumes.slice(-30).filter((v) => v > 0);
  const avgVolume30d =
    recentVolumes.length > 0
      ? Math.round(recentVolumes.reduce((a, b) => a + b, 0) / recentVolumes.length)
      : raw.volume;
  const volumeRatio = avgVolume30d > 0 ? round(raw.volume / avgVolume30d, 2) : 1;

  const tier: ConvictionTier = meta?.tier ?? 'Custom';
  const tradePlan = computeTradePlan({
    price: raw.price,
    sma20,
    fiftyTwoWeekHigh,
    fiftyTwoWeekLow,
    atr14,
    tier,
    suggestedAllocation: meta?.suggestedAllocation ?? '15%–25% (Kustom)',
  });

  const { pillarScore, signal, managerAction, reasons } = computeInstitutionalScore({
    symbol: raw.symbol,
    tier,
    price: raw.price,
    sma50,
    sma200,
    rsi14,
    macdHistogram: macd.histogram,
    drawdownFromHighPct,
    distanceFromLowPct,
    volumeRatio,
    upDownVolumeRatio: volumeFlow.ratio,
    return3mPct,
    return6mPct,
    riskRewardRatio: tradePlan.riskRewardRatio,
  });

  const step = Math.max(1, Math.floor(raw.bars.length / 60));
  const compactHistory: PricePoint[] = raw.bars
    .filter((_, idx) => idx % step === 0 || idx === raw.bars.length - 1)
    .map((b) => ({ date: b.date, close: b.close }));

  const screened: ScreenedStock = {
    symbol: raw.symbol,
    name: meta?.name ?? raw.name,
    exchange: raw.exchange,
    currency: raw.currency,
    sector: meta?.sector ?? 'Custom',
    tier,
    riskLevel: meta?.riskLevel ?? 'Tinggi',
    horizonLabel: meta?.horizonLabel ?? '3–12 Bulan',
    catalystDate: meta?.catalystDate ?? 'Kuartalan / Earnings',
    catalystTitle: meta?.catalystTitle ?? 'Pantauan Teknikal & Laporan Keuangan',
    macroTailwind:
      meta?.macroTailwind ??
      'Dipantau berdasarkan struktur tren 52 minggu, arus volume institusi, dan momentum harga.',
    thesis:
      meta?.thesis ??
      'Saham kustom yang dianalisis menggunakan model 4-pilar (tren, diskon teknikal, arus volume, dan risk-reward ATR).',
    keyRisk:
      meta?.keyRisk ??
      'Periksa jadwal laporan keuangan, arus kas, dan risiko dilusi sebelum masuk posisi.',
    price: raw.price,
    previousClose: raw.previousClose,
    change,
    changePercent,
    dayHigh: raw.dayHigh,
    dayLow: raw.dayLow,
    volume: raw.volume,
    avgVolume30d,
    volumeRatio,
    volumeFlowBias: volumeFlow.bias,
    upDownVolumeRatio: volumeFlow.ratio,
    fiftyTwoWeekHigh,
    fiftyTwoWeekLow,
    drawdownFromHighPct,
    distanceFromLowPct,
    rangePositionPct,
    sma20,
    sma50,
    sma200,
    rsi14,
    macdLine: macd.line,
    macdSignal: macd.signal,
    macdHistogram: macd.histogram,
    atr14,
    atrPct,
    annualizedVolPct,
    return3mPct,
    return6mPct,
    return1yPct,
    impliedUpsidePct:
      fiftyTwoWeekHigh > raw.price
        ? round(((fiftyTwoWeekHigh - raw.price) / raw.price) * 100, 1)
        : 0,
    signal,
    managerAction,
    pillarScore,
    tradePlan,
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

    if (stock.managerAction === 'STRONG BUY SETUP') {
      triggers.push(`Skor Fund Manager Tinggi (${stock.pillarScore.total}/100)`);
    }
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
    if (stock.signal === 'Breakout' && stock.changePercent >= 2) {
      triggers.push('Breakout Tren Aktif');
    }

    if (triggers.length > 0) {
      alerts.push({
        symbol: stock.symbol,
        name: stock.name,
        tier: stock.tier,
        sector: stock.sector,
        price: stock.price,
        changePercent: stock.changePercent,
        rsi14: stock.rsi14,
        volumeRatio: stock.volumeRatio,
        volumeFlowBias: stock.volumeFlowBias,
        signal: stock.signal,
        managerAction: stock.managerAction,
        convictionScore: stock.pillarScore.total,
        pillarScore: stock.pillarScore,
        tradePlan: stock.tradePlan,
        catalystDate: stock.catalystDate,
        catalystTitle: stock.catalystTitle,
        thesis: stock.thesis,
        keyRisk: stock.keyRisk,
        triggers,
      });
    }
  }

  return alerts.sort((a, b) => {
    if (b.convictionScore !== a.convictionScore) return b.convictionScore - a.convictionScore;
    return Math.abs(b.changePercent) - Math.abs(a.changePercent);
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatWibTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    return `${wib.toISOString().slice(0, 16).replace('T', ' ')} WIB`;
  } catch {
    return `${isoString.slice(0, 16).replace('T', ' ')} UTC`;
  }
}

function buildFundManagerMemo(params: {
  stocks: ScreenedStock[];
  alerts: ScreenerAlert[];
  checkedAt: string;
  forceTest: boolean;
}): { plainText: string; telegramHtml: string } {
  const { stocks, alerts, checkedAt, forceTest } = params;
  const wibStamp = formatWibTime(checkedAt);

  const strongCount = stocks.filter((s) => s.managerAction === 'STRONG BUY SETUP').length;
  const accCount = stocks.filter((s) => s.managerAction === 'ACCUMULATE').length;
  const avoidCount = stocks.filter((s) => s.managerAction === 'AVOID / HIGH RISK').length;

  // Find strongest sector today
  const sectorStats = new Map<string, { sum: number; count: number }>();
  for (const s of stocks) {
    const cur = sectorStats.get(s.sector) ?? { sum: 0, count: 0 };
    cur.sum += s.changePercent;
    cur.count += 1;
    sectorStats.set(s.sector, cur);
  }
  let leadSector = 'AI & Semikonduktor';
  let leadAvg = -999;
  for (const [sec, st] of sectorStats.entries()) {
    const avg = st.sum / st.count;
    if (avg > leadAvg) {
      leadAvg = avg;
      leadSector = sec;
    }
  }

  // Pick top 3 highest-conviction actionable briefs (prioritize non-avoid alerts, fallback to top ranked stocks)
  const actionableAlerts = alerts.filter((a) => a.managerAction !== 'AVOID / HIGH RISK');
  const featured: ScreenerAlert[] =
    actionableAlerts.length > 0
      ? actionableAlerts.slice(0, 3)
      : [...stocks]
          .filter((s) => s.managerAction !== 'AVOID / HIGH RISK')
          .sort((a, b) => b.pillarScore.total - a.pillarScore.total)
          .slice(0, 3)
          .map((s) => ({
            symbol: s.symbol,
            name: s.name,
            tier: s.tier,
            sector: s.sector,
            price: s.price,
            changePercent: s.changePercent,
            rsi14: s.rsi14,
            volumeRatio: s.volumeRatio,
            volumeFlowBias: s.volumeFlowBias,
            signal: s.signal,
            managerAction: s.managerAction,
            convictionScore: s.pillarScore.total,
            pillarScore: s.pillarScore,
            tradePlan: s.tradePlan,
            catalystDate: s.catalystDate,
            catalystTitle: s.catalystTitle,
            thesis: s.thesis,
            keyRisk: s.keyRisk,
            triggers: s.signalReasons,
          }));

  const titleLine = forceTest
    ? 'MERIDIAN FUND DESK — BRIEFING SAHAM AS (LIVE TEST)'
    : 'MERIDIAN FUND DESK — ALERT REKOMENDASI SAHAM AS';

  const macroLine = `Regime Pasar (${stocks.length} emiten): ${strongCount} Strong Buy · ${accCount} Accumulate · ${avoidCount} Hindari | Sektor terkuat: ${leadSector} (${leadAvg >= 0 ? '+' : ''}${leadAvg.toFixed(2)}%)`;

  const plainBlocks: string[] = [titleLine, `Waktu: ${wibStamp}`, macroLine, ''];
  const htmlBlocks: string[] = [
    `<b>${escapeHtml(titleLine)}</b>`,
    `<i>${escapeHtml(wibStamp)}</i>`,
    escapeHtml(macroLine),
    '',
  ];

  featured.forEach((item, idx) => {
    const sign = item.changePercent >= 0 ? '+' : '';
    const tp = item.tradePlan;
    const ps = item.pillarScore;

    const plainCard = [
      `${idx + 1}. ${item.symbol} (${item.name}) — ${item.managerAction} [${ps.total}/100]`,
      `   Kategori: ${item.tier} | ${item.sector}`,
      `   Harga: $${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%) | RSI: ${item.rsi14 ?? '-'} | Vol: ${item.volumeRatio}x (${item.volumeFlowBias})`,
      `   Pilar: Tren ${ps.trend}/25 · Diskon ${ps.valuation}/25 · Volume ${ps.flow}/25 · Katalis ${ps.catalyst}/25`,
      `   Rencana Eksekusi (ATR):`,
      `   • Area Beli: $${tp.entryLow.toFixed(2)} – $${tp.entryHigh.toFixed(2)}`,
      `   • Target 1: $${tp.target1.toFixed(2)} (+${tp.target1Pct.toFixed(1)}%) | Target 2: $${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(1)}%)`,
      `   • Stop-Loss: $${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(1)}%) | R:R 1 : ${tp.riskRewardRatio.toFixed(1)}`,
      `   • Porsi Disarankan: ${tp.suggestedAllocation}`,
      `   Katalis (${item.catalystDate}): ${item.catalystTitle}`,
      `   Pemicu: ${item.triggers.slice(0, 2).join('; ')}`,
      `   Risiko Invalidasi: ${item.keyRisk}`,
    ].join('\n');

    const htmlCard = [
      `<b>${idx + 1}. ${escapeHtml(item.symbol)} (${escapeHtml(item.name)}) — ${escapeHtml(item.managerAction)} [${ps.total}/100]</b>`,
      `${escapeHtml(item.tier)} · ${escapeHtml(item.sector)}`,
      `Harga: <code>$${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%)</code> | RSI: <code>${item.rsi14 ?? '-'}</code> | Vol: <code>${item.volumeRatio}x</code> (${escapeHtml(item.volumeFlowBias)})`,
      `Skor 4-Pilar: Tren ${ps.trend}/25 · Diskon ${ps.valuation}/25 · Flow ${ps.flow}/25 · Katalis ${ps.catalyst}/25`,
      `<b>Trade Plan:</b> Beli <code>$${tp.entryLow.toFixed(2)}–$${tp.entryHigh.toFixed(2)}</code> | TP1 <code>$${tp.target1.toFixed(2)} (+${tp.target1Pct.toFixed(0)}%)</code> | TP2 <code>$${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(0)}%)</code> | SL <code>$${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(0)}%)</code> | R:R <code>1:${tp.riskRewardRatio.toFixed(1)}</code>`,
      `Alokasi: ${escapeHtml(tp.suggestedAllocation)}`,
      `<b>Katalis (${escapeHtml(item.catalystDate)}):</b> ${escapeHtml(item.catalystTitle)}`,
      `<b>Pemicu:</b> ${escapeHtml(item.triggers.slice(0, 2).join(' · '))}`,
      `<b>Risiko:</b> ${escapeHtml(item.keyRisk)}`,
    ].join('\n');

    plainBlocks.push(plainCard, '');
    htmlBlocks.push(htmlCard, '');
  });

  const footer = 'Catatan: Analisis kuantitatif & katalis otomatis (bukan nasihat keuangan resmi).';
  plainBlocks.push(footer);
  htmlBlocks.push(`<i>${escapeHtml(footer)}</i>`);

  // Keep cleanly under Telegram 4096-char limit
  return {
    plainText: plainBlocks.join('\n').slice(0, 3900),
    telegramHtml: htmlBlocks.join('\n').slice(0, 3950),
  };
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
  const token = (process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || '').trim();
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
  memo: { plainText: string; telegramHtml: string },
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

  if (tg.configured) {
    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(tg.token)}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: tg.chatId,
            text: memo.telegramHtml,
            parse_mode: 'HTML',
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
            'TELEGRAM_CHAT_ID berisi ID Bot, bukan Chat ID akun Telegram Anda. Ambil User/Chat ID pribadi Anda dari @userinfobot.';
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
        body: JSON.stringify({ content: memo.plainText.slice(0, 1950) }),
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
  const forceTest = options?.forceTest ?? false;
  const memo = buildFundManagerMemo({
    stocks: screener.stocks,
    alerts,
    checkedAt,
    forceTest,
  });

  const tg = readTelegramConfig();
  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim() ?? '';
  const discordConfigured = Boolean(discordUrl && isValidDiscordWebhook(discordUrl));

  const notificationsSent =
    options?.notify !== false
      ? await dispatchNotifications(alerts, memo, forceTest)
      : {
          telegram: false,
          telegramConfigured: tg.configured,
          telegramError: null,
          discord: false,
          discordConfigured,
        };

  const topOpportunities = [...screener.stocks]
    .sort((a, b) => b.pillarScore.total - a.pillarScore.total)
    .slice(0, 6)
    .map((s) => ({
      symbol: s.symbol,
      tier: s.tier,
      price: s.price,
      changePercent: s.changePercent,
      rsi14: s.rsi14,
      drawdownFromHighPct: s.drawdownFromHighPct,
      signal: s.signal,
      managerAction: s.managerAction,
      convictionScore: s.pillarScore.total,
      riskRewardRatio: s.tradePlan.riskRewardRatio,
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
    memoPreview: memo.plainText,
    notificationsSent,
  };

  lastCronSnapshot = summary;
  return summary;
}
