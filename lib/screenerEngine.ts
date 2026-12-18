import {
  fetchVerifiedBatch,
  FinancialHealthGrade,
  MarketCapBucket,
  SecFilingEvent,
  VerifiedFundamentals,
} from './verifiedData.js';

export type {
  FinancialHealthGrade,
  MarketCapBucket,
  SecFilingCategory,
  SecFilingEvent,
  VerifiedFundamentals,
} from './verifiedData.js';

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
  supplyBottleneck: string;
  macroTailwind: string;
  thesis: string;
  keyRisk: string;
  suggestedAllocation: string;
}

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
  impliedUpsidePct: number | null;
  analystUpsidePct: number | null;
  verified: VerifiedFundamentals;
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
  revenueGrowthYoY: number | null;
  analystTargetAvg: number | null;
  analystUpsidePct: number | null;
  hasFreshMajorFiling: boolean;
  latestSecEvent: SecFilingEvent | null;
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
  secEventCount: number;
  alerts: ScreenerAlert[];
  topOpportunities: Array<{
    symbol: string;
    tier: ConvictionTier;
    marketCapBucket: MarketCapBucket;
    price: number;
    changePercent: number;
    rsi14: number | null;
    drawdownFromHighPct: number;
    signal: SignalLabel;
    managerAction: ManagerAction;
    convictionScore: number;
    riskRewardRatio: number;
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

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  rsiOversold: 35,
  dailyMovePct: 5,
  volumeSpike: 1.8,
};

/**
 * 22-Stock Small & Mid-Cap Multibagger Runway Universe ($88M - $15B Market Cap)
 * Deliberately excludes bloated $1T-$3T mega-caps (NVDA/TSM/MU) so capital gain runway remains open,
 * focusing on real physical supply bottlenecks, defense/space/energy infrastructure, and SEC-verifiable catalysts.
 */
export const CURATED_UNIVERSE: StockMetadata[] = [
  // =========================================================================
  // TIER 1 · SUPPLY BOTTLENECK (Mid/Small-Cap dengan Pendapatan & Kas Riil)
  // =========================================================================
  {
    symbol: 'MOD',
    name: 'Modine Manufacturing',
    sector: 'AI Infra & Power',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Moderat',
    horizonLabel: '6–18 Bulan',
    catalystDate: 'FY 2027',
    catalystTitle: 'Ekspansi Kapasitas Liquid Cooling & Chiller Data Center AI',
    supplyBottleneck: 'Defisit pasokan sistem pendingin cair (liquid cooling) untuk rak GPU AI berdaya tinggi.',
    macroTailwind:
      'Setiap peningkatan kepadatan daya chip AI memaksa transisi dari pendingin udara ke pendingin cair dengan backlog multi-tahun.',
    thesis:
      'Pemain mid-cap thermal management dengan pertumbuhan segmen data center pesat dan ruang ekspansi kapitalisasi pasar jauh lebih lega dibanding raksasa chip.',
    keyRisk: 'Perlambatan belanja modal data center atau persaingan agresif produsen HVAC besar.',
    suggestedAllocation: '15%–20% (Core Mid-Cap)',
  },
  {
    symbol: 'MP',
    name: 'MP Materials',
    sector: 'Supply Kritis & Mineral',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Moderat',
    horizonLabel: '6–24 Bulan',
    catalystDate: '2027 Ramp',
    catalystTitle: 'Komersialisasi Pabrik Magnet Rare Earth AS (Non-Tiongkok)',
    supplyBottleneck: 'Hampir 90% rantai pasok magnet rare earth global dikuasai Tiongkok; MP adalah tambang & fasilitas terintegrasi tunggal di AS.',
    macroTailwind:
      'Kebijakan reshoring pertahanan AS, motor EV, drone militer, dan robotika humanoid menciptakan permintaan strategis tak tergantikan.',
    thesis:
      'Neraca kas kuat (Net Cash) dengan peningkatan margin seiring hilirisasi dari konsentrat mentah ke oksida NdPr dan magnet jadi.',
    keyRisk: 'Fluktuasi harga spot NdPr global dan eksekusi ramp-up fasilitas magnet.',
    suggestedAllocation: '15%–20% (Supply Core)',
  },
  {
    symbol: 'KTOS',
    name: 'Kratos Defense & Security',
    sector: 'Space & Defense',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Moderat',
    horizonLabel: '6–18 Bulan',
    catalystDate: 'H1–H2 2027',
    catalystTitle: 'Produksi Massal Drone Taktis Valkyrie & Sistem Hipersonik Pentagon',
    supplyBottleneck: 'Kekurangan kapasitas produksi drone taktis berbiaya rendah dan propulsi roket hipersonik untuk militer AS & sekutu.',
    macroTailwind:
      'Pergeseran doktrin militer modern ke sistem otonom massal (Replicator/CCA) membuka siklus kontrak multi-tahun.',
    thesis:
      'Perusahaan mid-cap pertahanan murni dengan teknologi teruji lapangan dan potensi re-rating besar bila kontrak produksi penuh ditandatangani.',
    keyRisk: 'Penundaan persetujuan anggaran Pentagon dan siklus penerimaan kontrak yang tidak merata.',
    suggestedAllocation: '15%–20% (Defense Core)',
  },
  {
    symbol: 'IREN',
    name: 'IREN Limited',
    sector: 'AI Infra & Power',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Tinggi',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Buildout',
    catalystTitle: 'Konversi Kapasitas Listrik Terbarukan GW ke AI Cloud & HPC',
    supplyBottleneck: 'Antrean sambungan gardu listrik grid AS memakan waktu 4–7 tahun; IREN sudah memiliki lahan dan interkoneksi listrik berkapasitas gigawatt.',
    macroTailwind:
      'Listrik siap pakai (energized power) menjadi sumber daya paling langka bagi hyperscaler AI.',
    thesis:
      'Aset daya dan pusat data berbiaya listrik rendah memberi leverage pertumbuhan pendapatan tinggi saat kapasitas dialihkan ke kontrak AI.',
    keyRisk: 'Sensitivitas jangka pendek terhadap volatilitas kripto dan kebutuhan CapEx pembangunan AI.',
    suggestedAllocation: '10%–15% (Infra Growth)',
  },
  {
    symbol: 'APLD',
    name: 'Applied Digital',
    sector: 'AI Infra & Power',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Tinggi',
    horizonLabel: '6–18 Bulan',
    catalystDate: 'H1 2027',
    catalystTitle: 'Penandatanganan & Energisasi Sewa Kampus AI HPC Hyperscaler',
    supplyBottleneck: 'Kelangkaan ekstrem fasilitas data center berdaya tinggi (>100MW) siap rak GPU generasi baru di Amerika Utara.',
    macroTailwind:
      'Kontrak sewa jangka panjang (10–15 tahun) dengan hyperscaler berpotensi mengubah profil arus kas secara drastis.',
    thesis:
      'Kapitalisasi pasar masih di kisaran $3B–$4B sehingga setiap kontrak sewa kampus ratusan MW baru menciptakan ruang re-rating berlipat.',
    keyRisk: 'Beban utang konstruksi tinggi dan ketergantungan pada jadwal penyelesaian proyek.',
    suggestedAllocation: '10%–15% (Infra Growth)',
  },
  {
    symbol: 'AXSM',
    name: 'Axsome Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Moderat',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Commercial',
    catalystTitle: 'Ekspansi Penjualan Auvelity & Indikasi Baru Sistem Saraf Pusat',
    supplyBottleneck: 'Terapi depresi kerja cepat dan gangguan CNS memiliki sedikit pesaing klinis yang disetujui FDA.',
    macroTailwind:
      'Biotech tahap komersial dengan pertumbuhan resep organik cepat menjadi target utama ekspansi valuasi maupun akuisisi Big Pharma.',
    thesis:
      'Berbeda dari biotech pra-pendapatan, AXSM sudah memiliki mesin pendapatan komersial aktif plus pipeline lanjutan.',
    keyRisk: 'Kecepatan adopsi asuransi kesehatan dan biaya pemasaran komersial.',
    suggestedAllocation: '12%–15% (Commercial Bio)',
  },
  {
    symbol: 'ASTS',
    name: 'AST SpaceMobile',
    sector: 'Space & Defense',
    tier: 'Tier 1 · Supply Bottleneck',
    riskLevel: 'Tinggi',
    horizonLabel: '6–24 Bulan',
    catalystDate: '2027 Constellation',
    catalystTitle: 'Peluncuran Konstelasi BlueBird & Aktivasi Komersial Operator Seluler',
    supplyBottleneck: 'Spektrum seluler langsung-ke-satelit (Direct-to-Cell) berkapasitas broadband memiliki hambatan teknologi & paten yang sangat tinggi.',
    macroTailwind:
      'Dukungan operator raksasa (AT&T, Verizon, Vodafone) membuka akses miliaran pelanggan global tanpa ganti ponsel.',
    thesis:
      'Cadangan kas melimpah (> $2B) dan infleksi pendapatan awal yang sangat cepat menciptakan peluang ekspansi skala global.',
    keyRisk: 'Penundaan jadwal peluncuran roket atau gangguan teknis satelit di orbit.',
    suggestedAllocation: '10%–15% (Space Leader)',
  },

  // =========================================================================
  // TIER 2 · ASYMMETRIC INFLECTION (Small-Cap $1B-$4B, Ruang Re-Rating 3x-10x)
  // =========================================================================
  {
    symbol: 'LUNR',
    name: 'Intuitive Machines',
    sector: 'Space & Defense',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Tinggi',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Mission',
    catalystTitle: 'Eksekusi Kontrak Komunikasi Bulan NASA NSNS ($4.8B Ceiling) & Misi Baru',
    supplyBottleneck: 'Hanya segelintir perusahaan AS yang terbukti mampu mendarat dan membangun jaringan navigasi di permukaan Bulan untuk NASA.',
    macroTailwind:
      'Perlombaan infrastruktur Bulan AS vs Tiongkok menjaga pendanaan program Artemis dan jaringan relay lunar tetap prioritas.',
    thesis:
      'Dengan market cap masih ~$2B sementara potensi plafon kontrak NASA NSNS mencapai miliaran dolar, setiap eksekusi misi sukses membuka ruang re-rating lebar.',
    keyRisk: 'Risiko kegagalan teknis misi luar angkasa yang dapat memicu koreksi tajam dalam sehari.',
    suggestedAllocation: '8%–12% (Asymmetric)',
  },
  {
    symbol: 'UUUU',
    name: 'Energy Fuels',
    sector: 'Supply Kritis & Mineral',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Tinggi',
    horizonLabel: '6–24 Bulan',
    catalystDate: '2027 Production',
    catalystTitle: 'Peningkatan Produksi Uranium AS & Pemrosesan Rare Earth White Mesa',
    supplyBottleneck: 'Defisit struktural pasokan uranium global diperparah larangan impor uranium Rusia oleh AS; UUUU memiliki satu-satunya pabrik pengolahan konvensional berizin di AS.',
    macroTailwind:
      'Kebangkitan reaktor nuklir global untuk listrik AI data center mendorong kontrak pasokan jangka panjang utilitas AS.',
    thesis:
      'Kapitalisasi pasar masih ~$1.5B dengan kombinasi unik uranium + rare earth strategis di dalam negeri AS dan neraca sangat sehat.',
    keyRisk: 'Koreksi harga spot uranium atau penundaan ramp-up kapasitas tambang.',
    suggestedAllocation: '10%–15% (Supply Scarcity)',
  },
  {
    symbol: 'OKLO',
    name: 'Oklo Inc.',
    sector: 'AI Infra & Power',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Ekstrem',
    horizonLabel: '12–24 Bulan',
    catalystDate: '2027 Licensing',
    catalystTitle: 'Milestone Lisensi NRC & Konversi PPA Listrik Reaktor Mini Data Center',
    supplyBottleneck: 'Kelangkaan daya baseload 24/7 bebas karbon untuk pusat data AI skala gigawatt.',
    macroTailwind:
      'Dukungan regulasi energi nuklir AS dan kerja sama ekosistem hyperscaler menjadi pemicu sentimen kuat.',
    thesis:
      'Kapitalisasi pasar ~$4B dengan model bisnis jual listrik langsung (PPA) yang dapat melesat bila persetujuan NRC berjalan sesuai jadwal.',
    keyRisk: 'Masih pra-pendapatan komersial; sensitif terhadap jadwal lisensi NRC dan suku bunga.',
    suggestedAllocation: '5%–10% (High Beta)',
  },
  {
    symbol: 'SMR',
    name: 'NuScale Power',
    sector: 'AI Infra & Power',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Ekstrem',
    horizonLabel: '12–24 Bulan',
    catalystDate: 'H1–H2 2027',
    catalystTitle: 'Finalisasi Kontrak Proyek Reaktor Modular Kecil (SMR) Komersial',
    supplyBottleneck: 'Satu-satunya desain SMR yang telah mengantongi sertifikasi desain NRC AS.',
    macroTailwind:
      'Kebutuhan elektrifikasi industri berat dan pusat data menuntut pembangkit modular yang dapat ditempatkan dekat lokasi beban.',
    thesis:
      'Valuasi ~$1.1B menyisakan ruang lonjakan multi-lipat bila kontrak konstruksi komersial final diumumkan via SEC 8-K.',
    keyRisk: 'Risiko dilusi saham dan pembatalan/penundaan proyek oleh pelanggan utilitas.',
    suggestedAllocation: '5%–8% (Asymmetric)',
  },
  {
    symbol: 'SOUN',
    name: 'SoundHound AI',
    sector: 'AI Infra & Power',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Tinggi',
    horizonLabel: '6–18 Bulan',
    catalystDate: 'FY 2027',
    catalystTitle: 'Ekspansi Agentic Voice AI di Otomotif, Restoran QSR & Enterprise',
    supplyBottleneck: 'Solusi Voice AI independen berlatensi rendah di luar ekosistem Big Tech bagi brand otomotif & ritel global.',
    macroTailwind:
      'Otomatisasi layanan pelanggan berbasis suara dan agen AI mempercepat adopsi komersial dan pertumbuhan backlog.',
    thesis:
      'Small-cap AI murni (~$1.3B) dengan laju pertumbuhan pendapatan cepat dan potensi akuisisi atau kemitraan OEM besar.',
    keyRisk: 'Persaingan ketat dari model suara Big Tech dan tekanan profitabilitas jangka pendek.',
    suggestedAllocation: '5%–10% (Applied AI)',
  },
  {
    symbol: 'DYN',
    name: 'Dyne Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Q1–Q2 2027',
    catalystTitle: 'Milestone Klinis & Jalur Persetujuan Dipercepat Penyakit Otot Langka',
    supplyBottleneck: 'Terapi efektif untuk distrofi otot DM1 dan DMD masih sangat terbatas secara global.',
    macroTailwind:
      'Big Pharma agresif mengakuisisi platform pengiriman oligonukleotida yang terbukti klinis pada penyakit langka.',
    thesis:
      'Platform FORCE memiliki potensi best-in-class dengan posisi kas kuat dan nilai transaksi M&A sejenis sering jauh di atas valuasi saat ini.',
    keyRisk: 'Hasil data keamanan klinis atau penundaan jalur persetujuan FDA.',
    suggestedAllocation: '5%–10% (Biotech Catalyst)',
  },
  {
    symbol: 'STOK',
    name: 'Stoke Therapeutics',
    sector: 'Biotech PDUFA',
    tier: 'Tier 2 · Asymmetric Inflection',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Readout',
    catalystTitle: 'Progres Fase 3 Zorevunersen (Sindrom Dravet) bersama Biogen',
    supplyBottleneck: 'Belum ada terapi pengubah penyakit (disease-modifying) yang mengatasi akar genetik Sindrom Dravet.',
    macroTailwind:
      'Kemitraan resmi bersama Biogen memvalidasi teknologi RNA ASO sekaligus memperkuat kas tanpa dilusi mendadak.',
    thesis:
      'Small-cap (~$2.3B) dengan katalis klinis terdokumentasi dan dukungan mitra farmasi besar.',
    keyRisk: 'Risiko kegagalan endpoint statistik Fase 3.',
    suggestedAllocation: '5%–10% (Biotech Catalyst)',
  },

  // =========================================================================
  // TIER 3 · MICRO / SMALL-CAP BINER ($88M-$3.9B, Potensi Multi-Bagger Ekstrem)
  // =========================================================================
  {
    symbol: 'RCAT',
    name: 'Red Cat Holdings',
    sector: 'Space & Defense',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Ramp',
    catalystTitle: 'Peningkatan Pesanan Drone Militer AS (Program SRR) & Ekspor NATO',
    supplyBottleneck: 'Larangan drone buatan Tiongkok (NDAA) memaksa militer AS & sekutu NATO membeli drone pengintai buatan dalam negeri AS.',
    macroTailwind:
      'Modernisasi peperangan taktis menempatkan drone kecil di setiap regu infanteri.',
    thesis:
      'Micro-cap (~$350M) yang memenangkan kontrak Program of Record Angkatan Darat AS — skala kontrak penuh berpotensi mengubah kelas valuasi secara drastis.',
    keyRisk: 'Risiko eksekusi skala manufaktur, dilusi modal, dan volatilitas micro-cap ekstrem.',
    suggestedAllocation: '3%–7% (High-Runway Micro)',
  },
  {
    symbol: 'EOSE',
    name: 'Eos Energy Enterprises',
    sector: 'AI Infra & Power',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–24 Bulan',
    catalystDate: '2027 Factory Scale',
    catalystTitle: 'Skala Lini Produksi Otomatis Baterai Grid Zinc Buatan AS (Dukungan DOE)',
    supplyBottleneck: 'Ketergantungan baterai lithium-ion ke rantai pasok Tiongkok; EOSE membuat baterai penyimpanan grid berbasis seng non-flammable 100% di AS.',
    macroTailwind:
      'Lonjakan beban puncak AI data center dan kredit pajak manufaktur domestik AS (IRA 45X) mendorong permintaan penyimpanan energi durasi panjang.',
    thesis:
      'Kapitalisasi pasar masih ~$470M dengan fasilitas pinjaman pemerintah AS (DOE) dan backlog proyek besar — jika produksi mencapai skala penuh, potensi re-rating sangat besar.',
    keyRisk: 'Risiko eksekusi manufaktur, struktur utang/konversi, dan burn rate operasional.',
    suggestedAllocation: '3%–7% (High-Runway Micro)',
  },
  {
    symbol: 'BBAI',
    name: 'BigBear.ai',
    sector: 'AI Infra & Power',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Contracts',
    catalystTitle: 'Kontrak Baru AI Pertahanan, Biometrik Bandara & Keamanan Perbatasan AS',
    supplyBottleneck: 'Integrasi AI terakreditasi keamanan tinggi untuk instansi pertahanan dan intelijen AS.',
    macroTailwind:
      'Adopsi perangkat lunak AI operasional di sektor pertahanan AS mengikuti jejak pemimpin pasar yang sudah berkapitalisasi besar.',
    thesis:
      'Valuasi masih ~$770M; kemenangan kontrak besar pemerintah atau perbaikan margin dapat memicu re-rating tajam.',
    keyRisk: 'Pertumbuhan pendapatan historis fluktuatif dan risiko dilusi obligasi konversi.',
    suggestedAllocation: '3%–6% (Speculative AI)',
  },
  {
    symbol: 'QURE',
    name: 'uniQure N.V.',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–12 Bulan',
    catalystDate: 'H1 2027',
    catalystTitle: 'Jalur Regulasi BLA Terapi Gen AMT-130 Penyakit Huntington',
    supplyBottleneck: 'Penyakit Huntington saat ini belum memiliki terapi pengubah penyakit yang disetujui FDA.',
    macroTailwind:
      'Persetujuan terapi gen pertama di indikasi fatal tanpa obat sering memicu lonjakan valuasi berlipat atau buyout farmasi.',
    thesis:
      'Small-cap ~$1.45B dengan potensi persetujuan dipercepat FDA untuk pasar terapi gen bernilai miliaran dolar.',
    keyRisk: 'Keputusan regulasi bersifat biner — penolakan/penundaan FDA dapat menurunkan harga tajam.',
    suggestedAllocation: '3%–7% (Binary Event)',
  },
  {
    symbol: 'PMVP',
    name: 'PMV Pharmaceuticals',
    sector: 'Biotech PDUFA',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '3–12 Bulan',
    catalystDate: 'Q1–Q2 2027',
    catalystTitle: 'Pendaftaran NDA & Data Pivotal Rezatapopt (Onkologi Mutasi p53)',
    supplyBottleneck: 'Target mutasi p53 Y220C secara historis sulit ditembus obat (undruggable target) di bidang onkologi.',
    macroTailwind:
      'Onkologi presisi dengan target genetik spesifik sering menarik minat lisensi/akuisisi farmasi besar bila data klinis positif.',
    thesis:
      'Micro-cap di bawah $150M dengan cadangan kas kuat relatif terhadap kapitalisasi pasar — asimetri sangat tinggi menjelang milestone NDA.',
    keyRisk: 'Likuiditas micro-cap tipis dan risiko biner hasil tinjauan klinis/FDA.',
    suggestedAllocation: '2%–5% (Micro Binary)',
  },
  {
    symbol: 'QBTS',
    name: 'D-Wave Quantum',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 Bookings',
    catalystTitle: 'Ekspansi Penjualan Sistem Quantum Annealing Advantage2 Komersial',
    supplyBottleneck: 'Penyedia sistem quantum annealing komersial terdepan yang sudah beroperasi di cloud dan on-premise.',
    macroTailwind:
      'Siklus investasi teknologi kuantum untuk optimasi logistik, AI, dan pertahanan memicu arus modal spekulatif tinggi.',
    thesis:
      'Momentum komersialisasi lebih awal dibanding beberapa pesaing dengan neraca kas yang diperkuat untuk ekspansi.',
    keyRisk: 'Valuasi Price-to-Sales sangat tinggi dan sensitivitas tajam terhadap perubahan sentimen pasar.',
    suggestedAllocation: '3%–6% (Quantum Beta)',
  },
  {
    symbol: 'RGTI',
    name: 'Rigetti Computing',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Ekstrem',
    horizonLabel: '6–18 Bulan',
    catalystDate: '2027 QPU',
    catalystTitle: 'Rilis Chiplet QPU Superkonduktor Multi-Qubit & Kontrak Riset Pemerintah',
    supplyBottleneck: 'Fabrikasi chiplet kuantum superkonduktor internal di AS (Fab-1).',
    macroTailwind:
      'Pendanaan riset nasional AS (NQI) dan dorongan keunggulan kuantum memicu kontrak pemerintah.',
    thesis:
      'Beta sangat tinggi pada tema komputasi kuantum dengan cadangan kas untuk membiayai roadmap R&D.',
    keyRisk: 'Pendapatan komersial masih sangat kecil relatif terhadap kapitalisasi pasar.',
    suggestedAllocation: '3%–6% (Quantum Beta)',
  },
  {
    symbol: 'IONQ',
    name: 'IonQ Inc.',
    sector: 'Quantum Computing',
    tier: 'Tier 3 · Micro/Small Biner',
    riskLevel: 'Tinggi',
    horizonLabel: '6–24 Bulan',
    catalystDate: '2027 Enterprise',
    catalystTitle: 'Integrasi Akuisisi Jaringan Kuantum & Kontrak Komputasi Pertahanan',
    supplyBottleneck: 'Arsitektur trapped-ion berakurasi tinggi yang mampu beroperasi pada suhu ruangan dengan integrasi jaringan kuantum.',
    macroTailwind:
      'Pemimpin publik terbesar di ekosistem pure-play quantum dengan rekam jejak akuisisi teknologi strategis.',
    thesis:
      'Skala neraca kas terbesar di antara pure-play kuantum untuk mengonsolidasikan pasar melalui akuisisi dan kontrak pertahanan.',
    keyRisk: 'Valuasi premium dan horizon komersialisasi massal kuantum yang masih panjang.',
    suggestedAllocation: '5%–8% (Quantum Leader)',
  },
];

const METADATA_MAP = new Map<string, StockMetadata>(
  CURATED_UNIVERSE.map((item) => [item.symbol, item])
);

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const stockCache = new Map<string, CacheEntry<ScreenedStock>>();
const STOCK_CACHE_TTL_MS = 60_000;
let lastCronSnapshot: CronRunResult | null = null;

export function getLastCronSnapshot(): CronRunResult | null {
  return lastCronSnapshot;
}

export function sanitizeSymbols(raw?: string | string[]): string[] {
  if (!raw) return CURATED_UNIVERSE.map((s) => s.symbol);
  const joined = Array.isArray(raw) ? raw.join(',') : raw;
  const cleaned = joined
    .split(/[\s,;]+/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[A-Z]{1,5}([.-][A-Z]{1,2})?$/.test(s));

  const unique = Array.from(new Set(cleaned)).slice(0, 30);
  return unique.length > 0 ? unique : CURATED_UNIVERSE.map((s) => s.symbol);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function computeSMA(values: number[], period: number): number | null {
  if (values.length < period) return null;
  let sum = 0;
  for (let i = values.length - period; i < values.length; i++) {
    sum += values[i];
  }
  return round2(sum / period);
}

function computeEMASeries(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let ema = sum / period;
  const out: number[] = [ema];
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    out.push(ema);
  }
  return out;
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
    const e12 = ema12[i + offset];
    if (typeof e12 === 'number') {
      macdSeries.push(e12 - ema26[i]);
    }
  }
  if (macdSeries.length < 9) return { line: null, signal: null, histogram: null };
  const signalSeries = computeEMASeries(macdSeries, 9);
  const line = macdSeries[macdSeries.length - 1];
  const signal = signalSeries[signalSeries.length - 1];
  return {
    line: round3(line),
    signal: round3(signal),
    histogram: round3(line - signal),
  };
}

function computeRSI(values: number[], period = 14): number | null {
  if (values.length <= period) return null;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return round2(100 - 100 / (1 + rs));
}

function computeATR(
  bars: Array<{ high: number; low: number; close: number }>,
  period = 14
): number | null {
  if (bars.length <= period) return null;
  const trs: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const h = bars[i].high;
    const l = bars[i].low;
    const pc = bars[i - 1].close;
    const tr = Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc));
    trs.push(tr);
  }
  if (trs.length < period) return null;
  let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < trs.length; i++) {
    atr = (atr * (period - 1) + trs[i]) / period;
  }
  return round2(atr);
}

function computeAnnualizedVolatility(closes: number[]): number | null {
  const window = closes.slice(-61);
  if (window.length < 21) return null;
  const returns: number[] = [];
  for (let i = 1; i < window.length; i++) {
    if (window[i - 1] > 0) {
      returns.push(Math.log(window[i] / window[i - 1]));
    }
  }
  if (returns.length < 20) return null;
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) * (r - mean), 0) / (returns.length - 1);
  const dailyStd = Math.sqrt(variance);
  return round2(dailyStd * Math.sqrt(252) * 100);
}

function computeVolumeFlow(
  bars: Array<{ close: number; volume: number }>
): { bias: VolumeFlowBias; ratio: number } {
  const recent = bars.slice(-21);
  if (recent.length < 6) return { bias: 'Seimbang', ratio: 1 };
  let upVol = 0;
  let downVol = 0;
  for (let i = 1; i < recent.length; i++) {
    if (recent[i].close >= recent[i - 1].close) upVol += recent[i].volume;
    else downVol += recent[i].volume;
  }
  const ratio = downVol > 0 ? round2(upVol / downVol) : upVol > 0 ? 3 : 1;
  const bias: VolumeFlowBias =
    ratio >= 1.2 ? 'Akumulasi' : ratio <= 0.8 ? 'Distribusi' : 'Seimbang';
  return { bias, ratio };
}

function computeReturnPct(values: number[], lookbackBars: number): number | null {
  if (values.length <= lookbackBars) return null;
  const base = values[values.length - 1 - lookbackBars];
  const latest = values[values.length - 1];
  if (!base || base <= 0) return null;
  return round2(((latest - base) / base) * 100);
}

function buildTradePlan(params: {
  price: number;
  atr14: number | null;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  analystTargetAvg: number | null;
  analystTargetHigh: number | null;
  tier: ConvictionTier;
  suggestedAllocation: string;
}): TradePlan {
  const {
    price,
    atr14,
    fiftyTwoWeekHigh,
    fiftyTwoWeekLow,
    analystTargetAvg,
    analystTargetHigh,
    tier,
    suggestedAllocation,
  } = params;
  const safeAtr = atr14 && atr14 > 0 ? atr14 : price * 0.045;

  const entryLow = round2(Math.max(fiftyTwoWeekLow, price - safeAtr * 0.7));
  const entryHigh = round2(price + safeAtr * 0.35);

  const stopMult =
    tier === 'Tier 1 · Supply Bottleneck'
      ? 1.8
      : tier === 'Tier 2 · Asymmetric Inflection'
      ? 2.0
      : 2.2;
  const rawStop = price - safeAtr * stopMult;
  const minStop = price * 0.76;
  const maxStop = price * 0.93;
  const stopLoss = round2(Math.max(minStop, Math.min(maxStop, rawStop)));
  const stopLossPct = round2(((stopLoss - price) / price) * 100);

  // Anchor TP1 & TP2 to 52W High + Wall Street verified consensus target + ATR expansion
  const atrTarget1 = price + safeAtr * 3.0;
  const atrTarget2 = price + safeAtr * 6.0;
  const wallStMid = analystTargetAvg && analystTargetAvg > price * 1.1 ? analystTargetAvg : null;
  const wallStHigh = analystTargetHigh && analystTargetHigh > price * 1.25 ? analystTargetHigh : null;

  const target1Raw = Math.max(
    price * 1.15,
    Math.min(Math.max(fiftyTwoWeekHigh, wallStMid ?? atrTarget1), atrTarget1 * 1.18)
  );
  const target2Raw = Math.min(
    price * 2.5,
    Math.max(
      target1Raw * 1.18,
      Math.min(fiftyTwoWeekHigh * 1.1, price * 2.2),
      wallStHigh ? Math.min(wallStHigh, price * 2.5) : 0,
      atrTarget2
    )
  );

  const target1 = round2(target1Raw);
  const target2 = round2(target2Raw);
  const target1Pct = round2(((target1 - price) / price) * 100);
  const target2Pct = round2(((target2 - price) / price) * 100);

  const riskUsd = Math.max(0.01, price - stopLoss);
  const rewardUsd = Math.max(0.01, target2 - price);
  const riskRewardRatio = round2(rewardUsd / riskUsd);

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

function evaluateFivePillars(params: {
  price: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  rsi14: number | null;
  macdHistogram: number | null;
  drawdownFromHighPct: number;
  volumeRatio: number;
  volumeFlowBias: VolumeFlowBias;
  riskRewardRatio: number;
  verified: VerifiedFundamentals;
  tier: ConvictionTier;
  riskLevel: RiskLevel;
  supplyBottleneck: string;
}): {
  signal: SignalLabel;
  managerAction: ManagerAction;
  pillarScore: FivePillarScore;
  reasons: string[];
} {
  const {
    price,
    sma20,
    sma50,
    sma200,
    rsi14,
    macdHistogram,
    drawdownFromHighPct,
    volumeRatio,
    volumeFlowBias,
    riskRewardRatio,
    verified,
    tier,
    riskLevel,
  } = params;

  const reasons: string[] = [];

  // ------------------------------------------------------------------
  // PILAR 1: Fundamental & Kesehatan Neraca (0-20) — LIVE NASDAQ DATA
  // ------------------------------------------------------------------
  let fundamental = 8;
  if (verified.financialHealthGrade === 'Sehat (Net Cash)') {
    fundamental += 6;
    reasons.push('Neraca Sehat (Net Cash > Utang) — napas kas panjang');
  } else if (verified.financialHealthGrade === 'Kuat') {
    fundamental += 4;
    reasons.push('Rasio kas terhadap utang cukup kuat');
  } else if (verified.financialHealthGrade === 'Waspada Utang') {
    fundamental -= 4;
    reasons.push('Beban utang relatif tinggi terhadap kas');
  } else if (verified.financialHealthGrade === 'Pra-Pendapatan') {
    fundamental += verified.cashAndStInvUsd && verified.cashAndStInvUsd > 150_000_000 ? 2 : -1;
  }

  if (verified.revenueGrowthYoY !== null) {
    if (verified.revenueGrowthYoY >= 50) {
      fundamental += 5;
      reasons.push(`Pertumbuhan pendapatan eksplosif +${verified.revenueGrowthYoY.toFixed(0)}% YoY`);
    } else if (verified.revenueGrowthYoY >= 20) {
      fundamental += 4;
      reasons.push(`Pendapatan tumbuh kuat +${verified.revenueGrowthYoY.toFixed(0)}% YoY`);
    } else if (verified.revenueGrowthYoY > 0) {
      fundamental += 2;
    } else if (verified.revenueGrowthYoY <= -15) {
      fundamental -= 3;
    }
  }

  if (verified.grossMarginPct !== null) {
    if (verified.grossMarginPct >= 45) fundamental += 2;
    else if (verified.grossMarginPct >= 25) fundamental += 1;
    else if (verified.grossMarginPct < 0) fundamental -= 2;
  }
  fundamental = Math.max(0, Math.min(20, Math.round(fundamental)));

  // ------------------------------------------------------------------
  // PILAR 2: Ruang Market Cap & Valuasi Pihak Ketiga (0-20)
  // ------------------------------------------------------------------
  let runway = 8;
  const mcap = verified.marketCapUsd;
  if (mcap !== null) {
    if (mcap >= 150_000_000 && mcap <= 4_000_000_000) {
      runway += 6;
      reasons.push(`Market Cap ${verified.marketCapBucket} — ruang ekspansi multi-bagger lebar`);
    } else if (mcap > 4_000_000_000 && mcap <= 15_000_000_000) {
      runway += 4;
      reasons.push(`Mid-Cap ${verified.marketCapBucket} — ruang pertumbuhan kuat`);
    } else if (mcap < 150_000_000) {
      runway += 4;
    } else if (mcap > 15_000_000_000 && mcap <= 80_000_000_000) {
      runway += 1;
    } else if (mcap > 100_000_000_000) {
      runway -= 5;
      reasons.push('Mega-Cap (>$100B) — ruang lonjakan ribuan persen terbatas secara matematis');
    }
  }

  if (verified.priceToSales !== null) {
    if (verified.priceToSales <= 6) {
      runway += 3;
      reasons.push(`Valuasi menarik (P/S ${verified.priceToSales.toFixed(1)}x)`);
    } else if (verified.priceToSales <= 14) {
      runway += 1;
    } else if (verified.priceToSales >= 40) {
      runway -= 2;
    }
  }

  const analystUpside =
    verified.analystTargetAvg && price > 0
      ? ((verified.analystTargetAvg - price) / price) * 100
      : null;
  if (analystUpside !== null) {
    if (analystUpside >= 40) {
      runway += 3;
      reasons.push(`Target analis Wall Street $${verified.analystTargetAvg?.toFixed(2)} (+${analystUpside.toFixed(0)}%)`);
    } else if (analystUpside >= 15) {
      runway += 2;
    } else if (analystUpside < -10) {
      runway -= 2;
    }
  }
  const totalAnalysts =
    verified.analystBuyCount + verified.analystHoldCount + verified.analystSellCount;
  if (totalAnalysts >= 3 && verified.analystBuyCount / totalAnalysts >= 0.65) {
    runway += 1;
  }
  runway = Math.max(0, Math.min(20, Math.round(runway)));

  // ------------------------------------------------------------------
  // PILAR 3: Radar SEC EDGAR (Akuisisi/Kontrak/13D) & Katalis (0-20)
  // ------------------------------------------------------------------
  let secCatalyst = tier === 'Tier 1 · Supply Bottleneck' ? 12 : tier === 'Tier 2 · Asymmetric Inflection' ? 11 : 9;
  if (verified.hasFreshMajorFiling) {
    secCatalyst += 7;
    const topEvent = verified.secFilings[0];
    reasons.push(
      `SEC EDGAR BARU (${topEvent?.filingDate ?? 'terbaru'}): ${topEvent?.category ?? 'Kontrak/Akuisisi Material'}`
    );
  } else if (verified.hasAcquisitionOrContract) {
    secCatalyst += 4;
    reasons.push('Terverifikasi SEC 8-K Kontrak/Akuisisi dalam 45 hari terakhir');
  }
  if (verified.insiderFilings30d >= 3) {
    secCatalyst += 2;
    reasons.push(`${verified.insiderFilings30d} pelaporan SEC Form 4 insider dalam 30 hari`);
  }
  if (verified.secFilings.some((f) => f.category === 'Institusional >5%')) {
    secCatalyst += 2;
    reasons.push('Pelaporan SEC 13D/13G kepemilikan institusional >5%');
  }
  secCatalyst = Math.max(0, Math.min(20, Math.round(secCatalyst)));

  // ------------------------------------------------------------------
  // PILAR 4: Teknikal, Diskon 52M & R:R ATR (0-20)
  // ------------------------------------------------------------------
  let technical = 8;
  const aboveSma20 = sma20 !== null && price > sma20;
  const aboveSma50 = sma50 !== null && price > sma50;
  const aboveSma200 = sma200 !== null && price > sma200;

  if (aboveSma50 && aboveSma200) technical += 4;
  else if (aboveSma50 || aboveSma200) technical += 2;
  else technical -= 2;

  if (aboveSma20 && macdHistogram !== null && macdHistogram > 0) technical += 2;
  else if (macdHistogram !== null && macdHistogram < 0 && !aboveSma50) technical -= 2;

  if (rsi14 !== null) {
    if (rsi14 <= 36) {
      technical += 4;
      reasons.push(`RSI-14 oversold (${rsi14.toFixed(1)}) — zona diskon entry`);
    } else if (rsi14 >= 40 && rsi14 <= 64) {
      technical += 3;
    } else if (rsi14 >= 75) {
      technical -= 4;
      reasons.push(`RSI-14 jenuh beli (${rsi14.toFixed(1)}) — rawan pullback`);
    }
  }

  if (drawdownFromHighPct <= -20 && drawdownFromHighPct >= -60) {
    technical += 2;
  }
  if (riskRewardRatio >= 2.5) technical += 2;
  else if (riskRewardRatio < 1.3) technical -= 2;
  technical = Math.max(0, Math.min(20, Math.round(technical)));

  // ------------------------------------------------------------------
  // PILAR 5: Arus Volume Institusional & Supply Bottleneck (0-20)
  // ------------------------------------------------------------------
  let flow = tier === 'Tier 1 · Supply Bottleneck' ? 12 : 10;
  if (volumeFlowBias === 'Akumulasi') {
    flow += 5;
    reasons.push('Arus volume 20H menunjukkan akumulasi pembeli');
  } else if (volumeFlowBias === 'Distribusi') {
    flow -= 4;
    reasons.push('Arus volume 20H didominasi tekanan jual/distribusi');
  }

  if (volumeRatio >= 1.6 && (aboveSma20 || volumeFlowBias === 'Akumulasi')) {
    flow += 3;
    reasons.push(`Lonjakan volume ${volumeRatio.toFixed(2)}x rata-rata 30H`);
  } else if (volumeRatio >= 1.8 && volumeFlowBias === 'Distribusi') {
    flow -= 2;
  }
  flow = Math.max(0, Math.min(20, Math.round(flow)));

  const total = fundamental + runway + secCatalyst + technical + flow;

  // Determine Signal Label
  let signal: SignalLabel = 'Neutral';
  if (rsi14 !== null && rsi14 >= 74) {
    signal = 'Overbought';
  } else if (rsi14 !== null && rsi14 <= 35 && drawdownFromHighPct <= -18) {
    signal = 'Oversold Rebound';
  } else if (aboveSma50 && aboveSma200 && volumeRatio >= 1.25 && (rsi14 ?? 55) >= 50) {
    signal = 'Breakout';
  } else if (
    (drawdownFromHighPct <= -15 && (rsi14 ?? 50) <= 56) ||
    (volumeFlowBias === 'Akumulasi' && total >= 65)
  ) {
    signal = 'Accumulation';
  } else if (riskLevel === 'Ekstrem' && !aboveSma50 && drawdownFromHighPct <= -55) {
    signal = 'High Risk';
  }

  // Determine Institutional Manager Action
  let managerAction: ManagerAction = 'WATCHLIST';
  if (rsi14 !== null && rsi14 >= 76) {
    managerAction = 'TAKE PROFIT / WAIT';
  } else if (
    total >= 74 &&
    riskRewardRatio >= 2.0 &&
    volumeFlowBias !== 'Distribusi' &&
    verified.financialHealthGrade !== 'Waspada Utang'
  ) {
    managerAction = 'STRONG BUY SETUP';
  } else if (total >= 62 && riskRewardRatio >= 1.5 && (rsi14 ?? 50) < 70) {
    managerAction = 'ACCUMULATE';
  } else if (
    (riskLevel === 'Ekstrem' && total < 52) ||
    (verified.financialHealthGrade === 'Waspada Utang' && volumeFlowBias === 'Distribusi')
  ) {
    managerAction = 'AVOID / HIGH RISK';
  }

  if (reasons.length === 0) {
    reasons.push('Konsolidasi teknikal — pantau rilis SEC 8-K atau breakout volume');
  }

  return {
    signal,
    managerAction,
    pillarScore: { total, fundamental, runway, secCatalyst, technical, flow },
    reasons: reasons.slice(0, 4),
  };
}

interface RawYahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        symbol?: string;
        shortName?: string;
        longName?: string;
        exchangeName?: string;
        currency?: string;
        regularMarketPrice?: number;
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
          high?: Array<number | null>;
          low?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
  };
}

function defaultMetadata(symbol: string): StockMetadata {
  return {
    symbol,
    name: symbol,
    sector: 'Custom',
    tier: 'Custom',
    riskLevel: 'Tinggi',
    horizonLabel: '6–12 Bulan',
    catalystDate: 'Kustom',
    catalystTitle: 'Pantauan Saham Kustom (Diverifikasi Live SEC & Nasdaq)',
    supplyBottleneck: 'Emiten kustom — verifikasi neraca, market cap, dan dokumen SEC EDGAR secara langsung.',
    macroTailwind: 'Diverifikasi langsung dari data pasar live, laporan keuangan Nasdaq, dan SEC EDGAR.',
    thesis: 'Saham kustom yang dianalisis otomatis menggunakan Skor 5-Pilar dan radar filing SEC EDGAR.',
    keyRisk: 'Periksa langsung laporan keuangan, risiko dilusi, dan volatilitas sebelum eksekusi.',
    suggestedAllocation: 'Sesuai profil risiko',
  };
}

function emptyVerified(): VerifiedFundamentals {
  return {
    marketCapUsd: null,
    marketCapBucket: 'N/A',
    financialPeriod: null,
    revenueUsd: null,
    revenueGrowthYoY: null,
    grossMarginPct: null,
    cashAndStInvUsd: null,
    totalDebtUsd: null,
    netCashUsd: null,
    cashToDebtRatio: null,
    priceToSales: null,
    financialHealthGrade: 'Belum Tersedia',
    analystTargetAvg: null,
    analystTargetHigh: null,
    analystTargetLow: null,
    analystBuyCount: 0,
    analystHoldCount: 0,
    analystSellCount: 0,
    secCik: null,
    secFilings: [],
    insiderFilings30d: 0,
    hasFreshMajorFiling: false,
    hasAcquisitionOrContract: false,
    verifiedSources: [],
  };
}

async function fetchYahooChart(
  symbol: string,
  verified: VerifiedFundamentals
): Promise<ScreenedStock | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=1y&interval=1d&includePrePost=false`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const json = (await res.json()) as RawYahooChartResponse;
    const result = json.chart?.result?.[0];
    if (!result?.meta) return null;

    const meta = result.meta;
    const timestamps = result.timestamp ?? [];
    const quote = result.indicators?.quote?.[0];
    const rawCloses = quote?.close ?? [];
    const rawHighs = quote?.high ?? [];
    const rawLows = quote?.low ?? [];
    const rawVolumes = quote?.volume ?? [];

    const bars: Array<{ date: string; close: number; high: number; low: number; volume: number }> =
      [];

    for (let i = 0; i < timestamps.length; i++) {
      const c = rawCloses[i];
      if (typeof c === 'number' && Number.isFinite(c) && c > 0) {
        const dt = new Date(timestamps[i] * 1000).toISOString().slice(0, 10);
        const h = typeof rawHighs[i] === 'number' && rawHighs[i]! > 0 ? rawHighs[i]! : c;
        const l = typeof rawLows[i] === 'number' && rawLows[i]! > 0 ? rawLows[i]! : c;
        const v = typeof rawVolumes[i] === 'number' && rawVolumes[i]! >= 0 ? rawVolumes[i]! : 0;
        bars.push({ date: dt, close: c, high: h, low: l, volume: v });
      }
    }

    if (bars.length < 2) return null;

    const closes = bars.map((b) => b.close);
    const latestClose = bars[bars.length - 1].close;
    const price =
      typeof meta.regularMarketPrice === 'number' && meta.regularMarketPrice > 0
        ? meta.regularMarketPrice
        : latestClose;

    const prevClose =
      bars.length >= 2
        ? bars[bars.length - 2].close
        : meta.previousClose ?? meta.chartPreviousClose ?? price;

    const change = round2(price - prevClose);
    const changePercent = prevClose > 0 ? round2((change / prevClose) * 100) : 0;

    const highSeries = bars.map((b) => b.high);
    const lowSeries = bars.map((b) => b.low);
    const fiftyTwoWeekHigh = round2(
      Math.max(meta.fiftyTwoWeekHigh ?? 0, ...highSeries, price)
    );
    const fiftyTwoWeekLow = round2(
      Math.min(
        meta.fiftyTwoWeekLow && meta.fiftyTwoWeekLow > 0 ? meta.fiftyTwoWeekLow : Infinity,
        ...lowSeries,
        price
      )
    );

    const drawdownFromHighPct =
      fiftyTwoWeekHigh > 0 ? round2(((price - fiftyTwoWeekHigh) / fiftyTwoWeekHigh) * 100) : 0;
    const distanceFromLowPct =
      fiftyTwoWeekLow > 0 ? round2(((price - fiftyTwoWeekLow) / fiftyTwoWeekLow) * 100) : 0;
    const rangeSpan = fiftyTwoWeekHigh - fiftyTwoWeekLow;
    const rangePositionPct =
      rangeSpan > 0 ? round2(((price - fiftyTwoWeekLow) / rangeSpan) * 100) : 50;

    const recentVols = bars.slice(-30).map((b) => b.volume).filter((v) => v > 0);
    const avgVolume30d =
      recentVols.length > 0
        ? Math.round(recentVols.reduce((acc, v) => acc + v, 0) / recentVols.length)
        : 0;
    const latestVolume =
      typeof meta.regularMarketVolume === 'number' && meta.regularMarketVolume > 0
        ? meta.regularMarketVolume
        : bars[bars.length - 1].volume;
    const volumeRatio = avgVolume30d > 0 ? round2(latestVolume / avgVolume30d) : 1;

    const volumeFlow = computeVolumeFlow(bars);
    const sma20 = computeSMA(closes, 20);
    const sma50 = computeSMA(closes, 50);
    const sma200 = computeSMA(closes, 200);
    const rsi14 = computeRSI(closes, 14);
    const macd = computeMACD(closes);
    const atr14 = computeATR(bars, 14);
    const atrPct = atr14 !== null && price > 0 ? round2((atr14 / price) * 100) : null;
    const annualizedVolPct = computeAnnualizedVolatility(closes);
    const return3mPct = computeReturnPct(closes, 63);
    const return6mPct = computeReturnPct(closes, 126);
    const return1yPct =
      closes.length > 10 && closes[0] > 0
        ? round2(((price - closes[0]) / closes[0]) * 100)
        : null;

    const impliedUpsidePct =
      price > 0 && fiftyTwoWeekHigh > price
        ? round2(((fiftyTwoWeekHigh - price) / price) * 100)
        : 0;

    const analystUpsidePct =
      verified.analystTargetAvg && price > 0
        ? round2(((verified.analystTargetAvg - price) / price) * 100)
        : null;

    const info = METADATA_MAP.get(symbol) ?? defaultMetadata(symbol);

    const tradePlan = buildTradePlan({
      price: round2(price),
      atr14,
      fiftyTwoWeekHigh,
      fiftyTwoWeekLow,
      analystTargetAvg: verified.analystTargetAvg,
      analystTargetHigh: verified.analystTargetHigh,
      tier: info.tier,
      suggestedAllocation: info.suggestedAllocation,
    });

    const evaluated = evaluateFivePillars({
      price,
      sma20,
      sma50,
      sma200,
      rsi14,
      macdHistogram: macd.histogram,
      drawdownFromHighPct,
      volumeRatio,
      volumeFlowBias: volumeFlow.bias,
      riskRewardRatio: tradePlan.riskRewardRatio,
      verified,
      tier: info.tier,
      riskLevel: info.riskLevel,
      supplyBottleneck: info.supplyBottleneck,
    });

    const history: PricePoint[] = bars.slice(-160).map((b) => ({
      date: b.date,
      close: round2(b.close),
    }));
    const sparkline = bars.slice(-30).map((b) => round2(b.close));

    return {
      symbol,
      name: info.sector === 'Custom' ? meta.shortName || meta.longName || symbol : info.name,
      exchange: meta.exchangeName || 'US',
      currency: meta.currency || 'USD',
      sector: info.sector,
      tier: info.tier,
      riskLevel: info.riskLevel,
      horizonLabel: info.horizonLabel,
      catalystDate: info.catalystDate,
      catalystTitle: info.catalystTitle,
      supplyBottleneck: info.supplyBottleneck,
      macroTailwind: info.macroTailwind,
      thesis: info.thesis,
      keyRisk: info.keyRisk,
      price: round2(price),
      previousClose: round2(prevClose),
      change,
      changePercent,
      dayHigh:
        typeof meta.regularMarketDayHigh === 'number' ? round2(meta.regularMarketDayHigh) : null,
      dayLow:
        typeof meta.regularMarketDayLow === 'number' ? round2(meta.regularMarketDayLow) : null,
      volume: latestVolume,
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
      impliedUpsidePct,
      analystUpsidePct,
      verified,
      signal: evaluated.signal,
      managerAction: evaluated.managerAction,
      pillarScore: evaluated.pillarScore,
      tradePlan,
      signalReasons: evaluated.reasons,
      sparkline,
      history,
      dataSource: 'yahoo',
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchStooqFallback(
  symbol: string,
  verified: VerifiedFundamentals
): Promise<ScreenedStock | null> {
  const stooqSym = `${symbol.toLowerCase().replace(/\./g, '-')}.us`;
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(stooqSym)}&i=d`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const csv = await res.text();
    const lines = csv.trim().split('\n');
    if (lines.length < 5 || !lines[0].toLowerCase().startsWith('date')) return null;

    const bars: Array<{ date: string; close: number; high: number; low: number; volume: number }> =
      [];
    for (let i = Math.max(1, lines.length - 260); i < lines.length; i++) {
      const parts = lines[i].split(',');
      if (parts.length < 5) continue;
      const close = Number(parts[4]);
      const high = Number(parts[2]);
      const low = Number(parts[3]);
      const volume = Number(parts[5] ?? 0);
      if (Number.isFinite(close) && close > 0) {
        bars.push({
          date: parts[0],
          close,
          high: Number.isFinite(high) && high > 0 ? high : close,
          low: Number.isFinite(low) && low > 0 ? low : close,
          volume: Number.isFinite(volume) && volume >= 0 ? volume : 0,
        });
      }
    }

    if (bars.length < 2) return null;

    const closes = bars.map((b) => b.close);
    const price = closes[closes.length - 1];
    const prevClose = closes[closes.length - 2];
    const change = round2(price - prevClose);
    const changePercent = prevClose > 0 ? round2((change / prevClose) * 100) : 0;

    const fiftyTwoWeekHigh = round2(Math.max(...bars.map((b) => b.high)));
    const fiftyTwoWeekLow = round2(Math.min(...bars.map((b) => b.low)));
    const drawdownFromHighPct =
      fiftyTwoWeekHigh > 0 ? round2(((price - fiftyTwoWeekHigh) / fiftyTwoWeekHigh) * 100) : 0;
    const distanceFromLowPct =
      fiftyTwoWeekLow > 0 ? round2(((price - fiftyTwoWeekLow) / fiftyTwoWeekLow) * 100) : 0;
    const rangeSpan = fiftyTwoWeekHigh - fiftyTwoWeekLow;
    const rangePositionPct =
      rangeSpan > 0 ? round2(((price - fiftyTwoWeekLow) / rangeSpan) * 100) : 50;

    const recentVols = bars.slice(-30).map((b) => b.volume).filter((v) => v > 0);
    const avgVolume30d =
      recentVols.length > 0
        ? Math.round(recentVols.reduce((acc, v) => acc + v, 0) / recentVols.length)
        : 0;
    const latestVolume = bars[bars.length - 1].volume;
    const volumeRatio = avgVolume30d > 0 ? round2(latestVolume / avgVolume30d) : 1;

    const volumeFlow = computeVolumeFlow(bars);
    const sma20 = computeSMA(closes, 20);
    const sma50 = computeSMA(closes, 50);
    const sma200 = computeSMA(closes, 200);
    const rsi14 = computeRSI(closes, 14);
    const macd = computeMACD(closes);
    const atr14 = computeATR(bars, 14);
    const atrPct = atr14 !== null && price > 0 ? round2((atr14 / price) * 100) : null;
    const annualizedVolPct = computeAnnualizedVolatility(closes);
    const return3mPct = computeReturnPct(closes, 63);
    const return6mPct = computeReturnPct(closes, 126);
    const return1yPct =
      closes.length > 10 && closes[0] > 0
        ? round2(((price - closes[0]) / closes[0]) * 100)
        : null;
    const impliedUpsidePct =
      price > 0 && fiftyTwoWeekHigh > price
        ? round2(((fiftyTwoWeekHigh - price) / price) * 100)
        : 0;
    const analystUpsidePct =
      verified.analystTargetAvg && price > 0
        ? round2(((verified.analystTargetAvg - price) / price) * 100)
        : null;

    const info = METADATA_MAP.get(symbol) ?? defaultMetadata(symbol);
    const tradePlan = buildTradePlan({
      price: round2(price),
      atr14,
      fiftyTwoWeekHigh,
      fiftyTwoWeekLow,
      analystTargetAvg: verified.analystTargetAvg,
      analystTargetHigh: verified.analystTargetHigh,
      tier: info.tier,
      suggestedAllocation: info.suggestedAllocation,
    });

    const evaluated = evaluateFivePillars({
      price,
      sma20,
      sma50,
      sma200,
      rsi14,
      macdHistogram: macd.histogram,
      drawdownFromHighPct,
      volumeRatio,
      volumeFlowBias: volumeFlow.bias,
      riskRewardRatio: tradePlan.riskRewardRatio,
      verified,
      tier: info.tier,
      riskLevel: info.riskLevel,
      supplyBottleneck: info.supplyBottleneck,
    });

    return {
      symbol,
      name: info.name,
      exchange: 'US',
      currency: 'USD',
      sector: info.sector,
      tier: info.tier,
      riskLevel: info.riskLevel,
      horizonLabel: info.horizonLabel,
      catalystDate: info.catalystDate,
      catalystTitle: info.catalystTitle,
      supplyBottleneck: info.supplyBottleneck,
      macroTailwind: info.macroTailwind,
      thesis: info.thesis,
      keyRisk: info.keyRisk,
      price: round2(price),
      previousClose: round2(prevClose),
      change,
      changePercent,
      dayHigh: round2(bars[bars.length - 1].high),
      dayLow: round2(bars[bars.length - 1].low),
      volume: latestVolume,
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
      impliedUpsidePct,
      analystUpsidePct,
      verified,
      signal: evaluated.signal,
      managerAction: evaluated.managerAction,
      pillarScore: evaluated.pillarScore,
      tradePlan,
      signalReasons: evaluated.reasons,
      sparkline: bars.slice(-30).map((b) => round2(b.close)),
      history: bars.slice(-160).map((b) => ({ date: b.date, close: round2(b.close) })),
      dataSource: 'stooq',
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchSingleStock(
  symbol: string,
  verified: VerifiedFundamentals,
  bypassCache: boolean
): Promise<ScreenedStock | null> {
  const now = Date.now();
  const cached = stockCache.get(symbol);
  if (!bypassCache && cached && cached.expiresAt > now) {
    return cached.data;
  }

  let data = await fetchYahooChart(symbol, verified);
  if (!data) {
    data = await fetchStooqFallback(symbol, verified);
  }

  if (data) {
    stockCache.set(symbol, { data, expiresAt: now + STOCK_CACHE_TTL_MS });
  }
  return data;
}

export async function runScreener(
  symbols?: string[],
  options?: { bypassCache?: boolean }
): Promise<ScreenerResponse> {
  const targetSymbols = symbols && symbols.length > 0 ? symbols : sanitizeSymbols();
  const bypassCache = options?.bypassCache ?? false;

  // Fetch verified SEC EDGAR (4m TTL) & Nasdaq financials (30m TTL) without hammering financials on every price refresh
  const verifiedMap = await fetchVerifiedBatch(targetSymbols, false);

  const settled = await Promise.all(
    targetSymbols.map(async (sym) => ({
      sym,
      data: await fetchSingleStock(sym, verifiedMap.get(sym) ?? emptyVerified(), bypassCache),
    }))
  );

  const stocks: ScreenedStock[] = [];
  const failedSymbols: string[] = [];

  for (const item of settled) {
    if (item.data) stocks.push(item.data);
    else failedSymbols.push(item.sym);
  }

  return {
    status: 'ok',
    fetchedAt: new Date().toISOString(),
    totalRequested: targetSymbols.length,
    totalLoaded: stocks.length,
    failedSymbols,
    stocks,
  };
}

export function evaluateAlerts(
  stocks: ScreenedStock[],
  thresholds: AlertThresholds = DEFAULT_ALERT_THRESHOLDS
): ScreenerAlert[] {
  const alerts: ScreenerAlert[] = [];

  for (const s of stocks) {
    const triggers: string[] = [];
    const topSec = s.verified.secFilings[0] ?? null;

    // 1. PRIORITY: Fresh Official SEC EDGAR Acquisition / Material Contract / 13D
    if (s.verified.hasFreshMajorFiling && topSec) {
      triggers.push(`🚨 SEC ${topSec.form} (${topSec.filingDate}): ${topSec.category}`);
    }

    // 2. High-Conviction 5-Pillar Setup
    if (s.managerAction === 'STRONG BUY SETUP') {
      triggers.push(
        `Strong Buy 5-Pilar (${s.pillarScore.total}/100, R:R 1:${s.tradePlan.riskRewardRatio.toFixed(1)})`
      );
    }

    // 3. Technical & Flow Triggers
    if (s.rsi14 !== null && s.rsi14 <= thresholds.rsiOversold) {
      triggers.push(`RSI Oversold (${s.rsi14.toFixed(1)} <= ${thresholds.rsiOversold})`);
    }
    if (Math.abs(s.changePercent) >= thresholds.dailyMovePct) {
      const dir = s.changePercent > 0 ? 'Lonjakan' : 'Koreksi';
      triggers.push(
        `${dir} Harian ${s.changePercent > 0 ? '+' : ''}${s.changePercent.toFixed(2)}%`
      );
    }
    if (s.volumeRatio >= thresholds.volumeSpike) {
      triggers.push(`Lonjakan Volume ${s.volumeRatio.toFixed(2)}x (${s.volumeFlowBias})`);
    }
    if (s.signal === 'Breakout' && s.volumeFlowBias === 'Akumulasi') {
      triggers.push('Konfirmasi Breakout + Arus Akumulasi');
    }

    if (triggers.length > 0) {
      alerts.push({
        symbol: s.symbol,
        name: s.name,
        tier: s.tier,
        sector: s.sector,
        price: s.price,
        changePercent: s.changePercent,
        rsi14: s.rsi14,
        volumeRatio: s.volumeRatio,
        volumeFlowBias: s.volumeFlowBias,
        marketCapUsd: s.verified.marketCapUsd,
        marketCapBucket: s.verified.marketCapBucket,
        financialHealthGrade: s.verified.financialHealthGrade,
        revenueGrowthYoY: s.verified.revenueGrowthYoY,
        analystTargetAvg: s.verified.analystTargetAvg,
        analystUpsidePct: s.analystUpsidePct,
        hasFreshMajorFiling: s.verified.hasFreshMajorFiling,
        latestSecEvent: topSec,
        supplyBottleneck: s.supplyBottleneck,
        signal: s.signal,
        managerAction: s.managerAction,
        convictionScore: s.pillarScore.total,
        pillarScore: s.pillarScore,
        tradePlan: s.tradePlan,
        catalystDate: s.catalystDate,
        catalystTitle: s.catalystTitle,
        thesis: s.thesis,
        keyRisk: s.keyRisk,
        triggers,
      });
    }
  }

  // Sort: Fresh SEC 8-K M&A/Contract first, then 5-Pillar Conviction Score
  return alerts.sort((a, b) => {
    if (a.hasFreshMajorFiling !== b.hasFreshMajorFiling) {
      return a.hasFreshMajorFiling ? -1 : 1;
    }
    if (b.convictionScore !== a.convictionScore) {
      return b.convictionScore - a.convictionScore;
    }
    return Math.abs(b.changePercent) - Math.abs(a.changePercent);
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatCompactMoney(val: number | null): string {
  if (val === null) return 'N/A';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) return `${sign}$${(abs / 1_000_000_000_000).toFixed(2)}T`;
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(0)}M`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatWibTimestamp(iso: string): string {
  const d = new Date(iso);
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(wib.getUTCDate()).padStart(2, '0');
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const min = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min} WIB`;
}

function buildFundManagerMemo(params: {
  stocks: ScreenedStock[];
  alerts: ScreenerAlert[];
  checkedAt: string;
  forceTest: boolean;
}): { plainText: string; telegramHtml: string } {
  const { stocks, alerts, checkedAt, forceTest } = params;
  const wibStamp = formatWibTimestamp(checkedAt);

  const strongCount = stocks.filter((s) => s.managerAction === 'STRONG BUY SETUP').length;
  const accCount = stocks.filter((s) => s.managerAction === 'ACCUMULATE').length;
  const secFreshCount = stocks.filter((s) => s.verified.hasFreshMajorFiling).length;

  const sectorStats = new Map<string, { sum: number; count: number }>();
  for (const s of stocks) {
    const cur = sectorStats.get(s.sector) ?? { sum: 0, count: 0 };
    cur.sum += s.changePercent;
    cur.count += 1;
    sectorStats.set(s.sector, cur);
  }
  let leadSector = 'AI Infra & Power';
  let leadAvg = -999;
  for (const [sec, st] of sectorStats.entries()) {
    const avg = st.sum / st.count;
    if (avg > leadAvg) {
      leadAvg = avg;
      leadSector = sec;
    }
  }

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
            marketCapUsd: s.verified.marketCapUsd,
            marketCapBucket: s.verified.marketCapBucket,
            financialHealthGrade: s.verified.financialHealthGrade,
            revenueGrowthYoY: s.verified.revenueGrowthYoY,
            analystTargetAvg: s.verified.analystTargetAvg,
            analystUpsidePct: s.analystUpsidePct,
            hasFreshMajorFiling: s.verified.hasFreshMajorFiling,
            latestSecEvent: s.verified.secFilings[0] ?? null,
            supplyBottleneck: s.supplyBottleneck,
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
    ? 'MERIDIAN FUND DESK — BRIEFING MULTIBAGGER (LIVE TEST)'
    : secFreshCount > 0
    ? 'MERIDIAN FUND DESK — RADAR SEC 8-K & ALERT SAHAM AS'
    : 'MERIDIAN FUND DESK — ALERT REKOMENDASI SAHAM AS';

  const macroLine = `Regime (${stocks.length} small/mid-cap): ${strongCount} Strong Buy · ${accCount} Accumulate · ${secFreshCount} Filing SEC Baru | Sektor terkuat: ${leadSector} (${leadAvg >= 0 ? '+' : ''}${leadAvg.toFixed(2)}%)`;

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
    const mcapText = formatCompactMoney(item.marketCapUsd);
    const revGrowthText =
      item.revenueGrowthYoY !== null
        ? `Rev ${item.revenueGrowthYoY >= 0 ? '+' : ''}${item.revenueGrowthYoY.toFixed(0)}% YoY`
        : 'Rev: Tahap Awal';
    const analystText =
      item.analystTargetAvg !== null && item.analystUpsidePct !== null
        ? `Target Analis $${item.analystTargetAvg.toFixed(2)} (${item.analystUpsidePct >= 0 ? '+' : ''}${item.analystUpsidePct.toFixed(0)}%)`
        : 'Target Analis: N/A';
    const secLine = item.latestSecEvent
      ? `SEC ${item.latestSecEvent.form} (${item.latestSecEvent.filingDate}): ${item.latestSecEvent.category}`
      : 'Belum ada 8-K akuisisi/kontrak baru 90H';

    const plainCard = [
      `${idx + 1}. ${item.symbol} (${item.name}) — ${item.managerAction} [${ps.total}/100]`,
      `   ${item.tier} | Cap: ${mcapText} (${item.marketCapBucket})`,
      `   Harga: $${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%) | RSI: ${item.rsi14 ?? '-'} | Flow: ${item.volumeFlowBias}`,
      `   Fundamental: ${item.financialHealthGrade} · ${revGrowthText} · ${analystText}`,
      `   Radar SEC EDGAR: ${secLine}`,
      `   Skor 5-Pilar: Fund ${ps.fundamental}/20 · Cap ${ps.runway}/20 · SEC ${ps.secCatalyst}/20 · Tek ${ps.technical}/20 · Flow ${ps.flow}/20`,
      `   Trade Plan: Beli $${tp.entryLow.toFixed(2)}–$${tp.entryHigh.toFixed(2)} | TP1 $${tp.target1.toFixed(2)} (+${tp.target1Pct.toFixed(0)}%) | TP2 $${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(0)}%) | SL $${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(0)}%) | R:R 1:${tp.riskRewardRatio.toFixed(1)}`,
      `   Supply Bottleneck: ${item.supplyBottleneck}`,
      `   Pemicu: ${item.triggers.slice(0, 2).join('; ')}`,
      `   Risiko: ${item.keyRisk}`,
    ].join('\n');

    const htmlCard = [
      `<b>${idx + 1}. ${escapeHtml(item.symbol)} (${escapeHtml(item.name)}) — ${escapeHtml(item.managerAction)} [${ps.total}/100]</b>`,
      `${escapeHtml(item.tier)} · Cap <code>${escapeHtml(mcapText)}</code>`,
      `Harga: <code>$${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%)</code> | RSI: <code>${item.rsi14 ?? '-'}</code> | Flow: ${escapeHtml(item.volumeFlowBias)}`,
      `<b>Neraca &amp; Konsensus:</b> ${escapeHtml(item.financialHealthGrade)} · ${escapeHtml(revGrowthText)} · ${escapeHtml(analystText)}`,
      `<b>Radar SEC:</b> ${escapeHtml(secLine)}`,
      `Pilar: Fund ${ps.fundamental} · Cap ${ps.runway} · SEC ${ps.secCatalyst} · Tek ${ps.technical} · Flow ${ps.flow} (/20)`,
      `<b>Trade Plan:</b> Beli <code>$${tp.entryLow.toFixed(2)}–$${tp.entryHigh.toFixed(2)}</code> | TP2 <code>$${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(0)}%)</code> | SL <code>$${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(0)}%)</code> | R:R <code>1:${tp.riskRewardRatio.toFixed(1)}</code>`,
      `<b>Supply:</b> ${escapeHtml(item.supplyBottleneck)}`,
      `<b>Pemicu:</b> ${escapeHtml(item.triggers.slice(0, 2).join(' · '))}`,
    ].join('\n');

    plainBlocks.push(plainCard, '');
    htmlBlocks.push(htmlCard, '');
  });

  const footer =
    'Sumber Terverifikasi: SEC EDGAR, Laporan Keuangan Nasdaq, Konsensus Analis & Yahoo Finance (edukatif, bukan nasihat keuangan).';
  plainBlocks.push(footer);
  htmlBlocks.push(`<i>${escapeHtml(footer)}</i>`);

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
          signal: AbortSignal.timeout(9000),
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

  const secEventCount = screener.stocks.filter((s) => s.verified.hasFreshMajorFiling).length;

  const topOpportunities = [...screener.stocks]
    .sort((a, b) => b.pillarScore.total - a.pillarScore.total)
    .slice(0, 6)
    .map((s) => ({
      symbol: s.symbol,
      tier: s.tier,
      marketCapBucket: s.verified.marketCapBucket,
      price: s.price,
      changePercent: s.changePercent,
      rsi14: s.rsi14,
      drawdownFromHighPct: s.drawdownFromHighPct,
      signal: s.signal,
      managerAction: s.managerAction,
      convictionScore: s.pillarScore.total,
      riskRewardRatio: s.tradePlan.riskRewardRatio,
      hasFreshMajorFiling: s.verified.hasFreshMajorFiling,
    }));

  const summary: CronRunResult = {
    status: 'ok',
    checkedAt,
    durationMs: Date.now() - startedAt,
    scannedCount: screener.totalLoaded,
    failedCount: screener.failedSymbols.length,
    alertCount: alerts.length,
    secEventCount,
    alerts,
    topOpportunities,
    memoPreview: memo.plainText,
    notificationsSent,
  };

  lastCronSnapshot = summary;
  return summary;
}
