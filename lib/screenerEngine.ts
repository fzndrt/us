import {
  DilutionStatus,
  fetchVerifiedBatch,
  FinancialHealthGrade,
  InsiderSignal,
  MarketCapBucket,
  QuarterlyTrendLabel,
  SecFilingEvent,
  VerifiedFundamentals,
} from './verifiedData.js';

export type {
  DilutionStatus,
  FinancialHealthGrade,
  InsiderSignal,
  MarketCapBucket,
  QuarterlyTrendLabel,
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

export interface PendingDealSeed {
  dealType: PendingDealType;
  status: 'Tahap Final / Proses Resmi' | 'Tahap Rencana / Negosiasi';
  headline: string;
  explanation: string;
  baseProbabilityPct: number;
  supportingFactors: string[];
  blockingRisk: string;
}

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
  pendingDealSeed: PendingDealSeed;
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

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  rsiOversold: 35,
  dailyMovePct: 5,
  volumeSpike: 1.8,
};

/**
 * 22-Stock Small & Mid-Cap Multibagger Runway Universe ($88M - $15B Market Cap)
 * Tailored for 6–18+ month (semesteran sampai tahunan) capital gain investors.
 * Includes detailed Pending Deal / Acquisition / Contract Probability models.
 */
export const CURATED_UNIVERSE: StockMetadata[] = [
  // =========================================================================
  // TIER 1 · SUPPLY BOTTLENECK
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
      'Pemain mid-cap thermal management dengan pertumbuhan segmen data center pesat, arus kas operasi positif, dan disiplin buyback anti-dilusi.',
    keyRisk: 'Perlambatan belanja modal data center atau persaingan agresif produsen HVAC besar.',
    suggestedAllocation: '15%–20% (Core Mid-Cap)',
    pendingDealSeed: {
      dealType: 'Ekspansi Kapasitas / Kemitraan',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Kontrak Multi-Tahun Pendingin Cair Hyperscaler & Akuisisi Bolt-On Thermal',
      explanation:
        'Modine tengah menyelesaikan ekspansi lini chiller & CDU baru di AS/Eropa sekaligus memfinalisasi pasokan jangka panjang dengan hyperscaler AI serta akuisisi bolt-on untuk mempercepat kapasitas.',
      baseProbabilityPct: 74,
      supportingFactors: [
        'Arus kas operasi positif dan rekam jejak akuisisi thermal (Scott Springfield) yang sukses terintegrasi',
        'Backlog permintaan liquid cooling GPU generasi baru melampaui kapasitas industri saat ini',
      ],
      blockingRisk: 'Penundaan jadwal konstruksi pusat data pelanggan atau tekanan margin dari kompetitor besar.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Kontrak Pasokan Magnet Tahap Komersial Tambahan (Otomotif & Pertahanan AS)',
      explanation:
        'Selain perjanjian awal dengan GM, MP sedang dalam tahap kualifikasi komersial pasokan magnet NdFeB buatan Texas untuk kontraktor pertahanan AS dan OEM EV/robotika guna memutus ketergantungan impor Tiongkok.',
      baseProbabilityPct: 70,
      supportingFactors: [
        'Fasilitas Independence Texas sudah memproduksi logam & magnet awal dengan dukungan insentif pemerintah AS',
        'Posisi Net Cash kuat memberi napas finansial penuh hingga skala komersial tercapai',
      ],
      blockingRisk: 'Harga spot NdPr bertahan terlalu rendah atau hambatan teknis peningkatan yield pabrik magnet.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Tanda Tangan Kontrak Produksi Penuh (Program of Record) Drone Valkyrie & Hipersonik',
      explanation:
        'Kratos sedang menunggu transisi dari fase uji coba ke kontrak produksi penuh multi-tahun dari Korps Marinir/AU AS untuk drone XQ-58A Valkyrie serta paket peluncuran uji hipersonik (MACH-TB).',
      baseProbabilityPct: 72,
      supportingFactors: [
        'Valkyrie sudah terbang uji berulang bersama Pentagon dengan biaya jauh lebih murah dari jet tempur',
        'Anggaran pertahanan AS memprioritaskan sistem otonom murah dan teknologi hipersonik',
      ],
      blockingRisk: 'Keterlambatan pengesahan anggaran Kongres AS (Continuing Resolution) atau pemilihan vendor pesaing.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Penandatanganan Kontrak Sewa Colocation AI Hyperscaler di Situs Sweetwater (1.4 GW)',
      explanation:
        'IREN sedang menegosiasikan perjanjian colocation AI jangka panjang untuk situs daya besar (Sweetwater & Childress) dengan hyperscaler/laboratorium AI. Jika ditandatangani, valuasi dapat re-rating dari penambang ke infrastruktur AI.',
      baseProbabilityPct: 58,
      supportingFactors: [
        'Memiliki interkoneksi listrik terbarukan skala gigawatt yang sudah disetujui di Texas',
        'Kelangkaan pasokan listrik siap pakai memaksa hyperscaler membayar premi untuk situs siap bangun',
      ],
      blockingRisk: 'Negosiasi pembiayaan CapEx terlalu mahal atau hyperscaler memilih lokasi dengan latensi lebih dekat kota besar.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Eksekusi Sewa 15 Tahun Kampus AI Ellendale (400MW) & Opsi Ekspansi Hyperscaler',
      explanation:
        'Applied Digital dalam proses finalisasi dan serah terima bertahap kontrak sewa kampus HPC ratusan megawatt bersama penyewa hyperscaler utama serta pendanaan proyek Macquarie.',
      baseProbabilityPct: 72,
      supportingFactors: [
        'Didukung investasi ekuitas strategis dari institusi infrastruktur (Macquarie) dan ekosistem GPU AI',
        'Pertumbuhan pendapatan >150% YoY membuktikan permintaan kapasitas HPC riil',
      ],
      blockingRisk: 'Keterlambatan konstruksi atau pembengkakan biaya bunga pembiayaan proyek.',
    },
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
    pendingDealSeed: {
      dealType: 'Persetujuan Regulasi / FDA / NRC',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Persetujuan Label Tambahan FDA (Agitasi Alzheimer) & Potensi Target Buyout Big Pharma',
      explanation:
        'Axsome mengajukan perluasan indikasi Auvelity untuk agitasi Alzheimer (pasar multi-miliar dolar) sambil mempercepat penjualan komersial; profil produk komersial CNS yang tumbuh cepat juga menjadikannya kandidat akuisisi farmasi besar.',
      baseProbabilityPct: 68,
      supportingFactors: [
        'Obat utama Auvelity sudah disetujui FDA dan mencatat lonjakan resep komersial beruntun',
        'Data klinis Fase 3 indikasi agitasi Alzheimer menunjukkan efikasi bermakna',
      ],
      blockingRisk: 'Permintaan data tambahan dari FDA (CRL) atau perlambatan cakupan asuransi.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Aktivasi Komersial Penuh AT&T/Verizon/Vodafone & Kontrak Pemerintah AS (SDA)',
      explanation:
        'ASTS tengah mempercepat peluncuran gelombang satelit BlueBird Block 2 untuk mengaktifkan layanan broadband komersial penuh bersama operator telekomunikasi global serta potensi perluasan kontrak pertahanan AS.',
      baseProbabilityPct: 70,
      supportingFactors: [
        'Cadangan kas >$2B dan perjanjian definitif sudah ditandatangani dengan AT&T, Verizon, dan Vodafone',
        'Pendapatan mulai mengalami infleksi tajam seiring aktivasi kontrak awal',
      ],
      blockingRisk: 'Kegagalan roket peluncur atau keterlambatan produksi massal satelit Block 2.',
    },
  },

  // =========================================================================
  // TIER 2 · ASYMMETRIC INFLECTION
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Penetapan Task Order Lanjutan NASA NSNS & Kontrak Kendaraan Bulan (LTV)',
      explanation:
        'NASA akan mengumumkan pemenang akhir kontrak produksi Lunar Terrain Vehicle (LTV) bernilai miliaran dolar serta pencairan task order lanjutan jaringan satelit relay Bulan NSNS yang sudah dimenangkan LUNR.',
      baseProbabilityPct: 65,
      supportingFactors: [
        'LUNR adalah salah satu finalis utama program NASA LTV dan pemegang kontrak induk NSNS $4.8B',
        'Posisi kas membaik setelah konversi waran sehingga risiko likuiditas jangka pendek menurun',
      ],
      blockingRisk: 'Kalah tender akhir LTV dari konsorsium pesaing atau anomali teknis pada misi pendaratan berikutnya.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Kontrak Jangka Panjang Utilitas Nuklir AS & Pembiayaan Proyek Pasir Mineral Global',
      explanation:
        'Energy Fuels bernegosiasi menandatangani kontrak pasokan uranium jangka panjang baru pada harga premium bersama utilitas nuklir AS sekaligus menyelesaikan keputusan investasi (FID) pengembangan pasokan monazite/rare earth.',
      baseProbabilityPct: 62,
      supportingFactors: [
        'Larangan hukum AS terhadap impor uranium Rusia menciptakan permintaan wajib domestik',
        'Neraca bebas utang jangka panjang besar memberi daya tawar tinggi dalam kontrak',
      ],
      blockingRisk: 'Penurunan harga kontrak uranium global atau kendala perizinan proyek tambang luar negeri.',
    },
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
    pendingDealSeed: {
      dealType: 'Persetujuan Regulasi / FDA / NRC',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Penerimaan & Tinjauan Lisensi Gabungan NRC + Konversi LOI Data Center ke PPA Mengikat',
      explanation:
        'Sebagian besar pipeline daya Oklo (Switch, Equinix, dll.) masih berupa perjanjian induk/LOI yang menunggu konversi menjadi Power Purchase Agreement (PPA) mengikat seiring kemajuan tinjauan lisensi reaktor Aurora di NRC.',
      baseProbabilityPct: 50,
      supportingFactors: [
        'Dukungan kebijakan bipartisan AS (ADVANCE Act) mempercepat proses tinjauan reaktor canggih NRC',
        'Koneksi erat ekosistem AI data center memperbesar peluang konversi pelanggan',
      ],
      blockingRisk: 'Proses tinjauan NRC historis sering memakan waktu lebih lama dari target atau terjadi penolakan teknis.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Tanda Tangan Kontrak Konstruksi Komersial Pertama (Data Center AS / RoPower Rumania)',
      explanation:
        'NuScale bersama mitra komersial ENTRA1 sedang mengejar tanda tangan kontrak proyek SMR komersial mengikat pertama dengan pelanggan pusat data AS serta keputusan final investasi (FID) proyek RoPower di Rumania.',
      baseProbabilityPct: 45,
      supportingFactors: [
        'Satu-satunya pengembang SMR dengan desain 50MW & 77MW yang sudah mengantongi persetujuan NRC AS',
        'Kebutuhan daya data center AI membuka peluang pendanaan langsung dari raksasa teknologi',
      ],
      blockingRisk: 'Riwayat pembatalan proyek sebelumnya akibat pembengkakan biaya konstruksi dan potensi dilusi modal.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Ekspansi Kontrak Voice AI Global Restoran QSR & Integrasi Agentic AI Enterprise',
      explanation:
        'Pasca-akuisisi Amelia, SoundHound membidik perluasan kontrak ke jaringan restoran cepat saji global top-10, perbankan, serta integrasi suara kendaraan baru di AS/Eropa untuk mengejar titik impas EBITDA.',
      baseProbabilityPct: 58,
      supportingFactors: [
        'Pertumbuhan pendapatan kuartalan cepat didukung lintas-jual pelanggan enterprise pasca-akuisisi',
        'Banyak brand menolak menyerahkan data suara pelanggan langsung ke Big Tech pesaing',
      ],
      blockingRisk: 'Kompetisi model suara generatif berbiaya murah dan risiko dilusi saham untuk mendanai ekspansi.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Akuisisi / M&A',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Pengajuan Persetujuan Dipercepat FDA (DM1/DMD) & Potensi Akuisisi oleh Big Pharma',
      explanation:
        'Dyne menargetkan jalur Accelerated Approval FDA untuk kandidat terapi otot langka DYNE-101/251. Jika data pivotal konsisten aman, perusahaan menjadi kandidat kuat lisensi bernilai miliaran dolar atau buyout Big Pharma.',
      baseProbabilityPct: 54,
      supportingFactors: [
        'Data klinis awal menunjukkan peningkatan biomarker otot unggul dibanding terapi generasi lama',
        'Minat M&A Big Pharma pada terapi RNA penyakit langka sangat aktif (sering premi >80%)',
      ],
      blockingRisk: 'Temuan efek samping pada dosis tinggi atau FDA mewajibkan studi konfirmasi lebih panjang.',
    },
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
    pendingDealSeed: {
      dealType: 'Persetujuan Regulasi / FDA / NRC',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Milestone Pembayaran Kemitraan Biogen & Hasil Klinis Fase 3 Zorevunersen',
      explanation:
        'Stoke menjalankan uji klinis Fase 3 global EMPEROR untuk Sindrom Dravet dengan dukungan penuh Biogen (hak komersialisasi luar AS). Hasil positif membuka pembayaran milestone besar dan opsi akuisisi penuh.',
      baseProbabilityPct: 62,
      supportingFactors: [
        'Biogen telah menggelontorkan pembayaran di muka sebagai validasi ilmiah pihak ketiga',
        'Data Fase 1/2 menunjukkan penurunan kejang drastis yang bertahan lama',
      ],
      blockingRisk: 'Risiko kegagalan uji klinis Fase 3 acak (placebo-controlled) atau efek samping neurologis.',
    },
  },

  // =========================================================================
  // TIER 3 · MICRO / SMALL-CAP BINER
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Realisasi Pengiriman Pesanan US Army SRR & Kontrak Tambahan Sekutu NATO',
      explanation:
        'Setelah terpilih dalam program Short Range Reconnaissance (SRR) Angkatan Darat AS, Red Cat sedang meningkatkan produksi pabrik untuk merealisasikan pesanan berulang serta mengejar kontrak ekspor militer NATO.',
      baseProbabilityPct: 64,
      supportingFactors: [
        'Sudah memenangkan seleksi Program of Record Angkatan Darat AS (bukan sekadar proposal awal)',
        'Integrasi perangkat lunak navigasi otonom (kemitraan Palantir) memperkuat keunggulan produk',
      ],
      blockingRisk: 'Hambatan rantai pasok komponen pabrik, keterlambatan pengiriman, atau penerbitan saham baru.',
    },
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
    pendingDealSeed: {
      dealType: 'Ekspansi Kapasitas / Kemitraan',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Pencairan Lanjutan Pinjaman DOE ($303M) & Ekspansi Lini Otomatis ke Skala GWh',
      explanation:
        'Eos menargetkan pencapaian milestone manufaktur untuk mencairkan tahap lanjutan pinjaman Departemen Energi AS (DOE) dan mengonversi backlog proyek grid >$500M menjadi pendapatan bermargin positif.',
      baseProbabilityPct: 55,
      supportingFactors: [
        'Pinjaman DOE dan investasi Cerberus sudah mengikat dengan target milestone produksi yang terukur',
        'Kredit pajak produksi domestik AS (45X) membantu menekan biaya produksi per kWh secara signifikan',
      ],
      blockingRisk: 'Gagal memenuhi target output pabrik untuk pencairan DOE atau beban utang/dilusi tinggi.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Tender Lanjutan Kontrak AI Angkatan Darat AS & Ekspansi Biometrik Bandara Internasional',
      explanation:
        'BigBear.ai mengejar perluasan kontrak sistem orkestrasi data militer AS serta implementasi biometrik Pangiam di bandara utama guna membalikkan tren pendapatan menjadi akselerasi positif.',
      baseProbabilityPct: 48,
      supportingFactors: [
        'Sudah memiliki izin keamanan (security clearance) dan kontrak induk aktif di instansi federal AS',
        'Restrukturisasi utang konversi membantu menurunkan tekanan jatuh tempo jangka dekat',
      ],
      blockingRisk: 'Persaingan ketat dari kontraktor pertahanan besar dan risiko dilusi saham berlanjut.',
    },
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
    pendingDealSeed: {
      dealType: 'Persetujuan Regulasi / FDA / NRC',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Pengajuan & Keputusan Jalur Accelerated Approval BLA FDA untuk AMT-130',
      explanation:
        'uniQure tengah memfinalisasi paket data pengajuan Biologics License Application (BLA) ke FDA menggunakan jalur persetujuan dipercepat berdasarkan perlambatan progresi penyakit Huntington yang signifikan.',
      baseProbabilityPct: 52,
      supportingFactors: [
        'FDA sebelumnya telah menyetujui penggunaan endpoint klinis cUHDRS sebagai dasar pengajuan dipercepat',
        'Kebutuhan medis darurat tanpa alternatif terapi obat lain pada penyakit Huntington',
      ],
      blockingRisk: 'Ukuran sampel uji klinis kecil — jika FDA meminta studi Fase 3 baru, harga dapat turun tajam.',
    },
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
    pendingDealSeed: {
      dealType: 'Persetujuan Regulasi / FDA / NRC',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Data Pivotal Fase 2 PYNNACLE & Pengajuan NDA Onkologi Presisi (atau Kemitraan Farmasi)',
      explanation:
        'PMV Pharma menyiapkan pembacaan data pivotal untuk pengajuan NDA rezatapopt pada tumor solid bermutasi p53 Y220C serta membuka peluang kemitraan/lisensi global untuk komersialisasi.',
      baseProbabilityPct: 42,
      supportingFactors: [
        'Memperoleh status FDA Fast Track dan posisi kas sangat tebal dibanding kapitalisasi pasar micro-cap',
        'Pendekatan mutasi genetik p53 yang langka menarik minat onkologi Big Pharma bila respons tumor tinggi',
      ],
      blockingRisk: 'Durasi respons klinis (DoR) di bawah ekspektasi pasar atau keterlambatan pengajuan NDA.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Penjualan Unit Sistem On-Premise Advantage2 ke Pusat Riset Pemerintah & Korporasi',
      explanation:
        'Setelah penjualan sistem on-premise perdana di Eropa, D-Wave membidik kontrak pembelian unit Advantage2 tambahan dengan lembaga riset nasional AS/Eropa dan pelanggan optimasi AI enterprise.',
      baseProbabilityPct: 50,
      supportingFactors: [
        'Sudah membuktikan penjualan sistem fisik bernilai puluhan juta dolar ke lembaga superkomputer',
        'Posisi kas meningkat drastis sehingga aman membiayai siklus penjualan panjang',
      ],
      blockingRisk: 'Siklus pembelian institusi pemerintah sangat lambat dan valuasi saham sangat sensitif terhadap koreksi pasar.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Seleksi Tahap Lanjutan Program Kuantum DARPA & Kemitraan Manufaktur Chiplet',
      explanation:
        'Rigetti bersaing memperoleh alokasi pendanaan fase lanjutan program Quantum Benchmarking DARPA dan kontrak laboratorium nasional AS seiring rilis sistem multi-chiplet berakurasi lebih tinggi.',
      baseProbabilityPct: 44,
      supportingFactors: [
        'Memiliki pabrik chip kuantum sendiri di AS dan kemitraan strategis manufaktur bersama Quanta',
        'Cadangan kas kuat memberi ruang R&D beberapa tahun',
      ],
      blockingRisk: 'Pendapatan riil masih sangat kecil sementara persaingan dengan IBM/Google sangat ketat.',
    },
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
    pendingDealSeed: {
      dealType: 'Rencana Akuisisi / M&A',
      status: 'Tahap Final / Proses Resmi',
      headline: 'Integrasi Akuisisi Jaringan Kuantum & Kontrak Baru Angkatan Udara/Pertahanan AS',
      explanation:
        'IonQ aktif mengakuisisi perusahaan jaringan & keamanan kuantum (seperti ID Quantique/Lightsynq) untuk membangun ekosistem full-stack sekaligus mengejar perluasan kontrak US Air Force Research Lab.',
      baseProbabilityPct: 66,
      supportingFactors: [
        'Pertumbuhan pendapatan >100% YoY dan neraca kas terbesar di kelas pure-play quantum',
        'Rekam jejak kuat menutup akuisisi strategis dan memenangkan kontrak pertahanan AS',
      ],
      blockingRisk: 'Integrasi pasca-akuisisi yang kompleks serta valuasi P/S premium jika pertumbuhan melambat.',
    },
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

let spyCache: CacheEntry<{ return6mPct: number | null; return1yPct: number | null }> | null = null;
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

function classifyMarketStage(params: {
  price: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  fiftyTwoWeekLow: number;
  drawdownFromHighPct: number;
  rsi14: number | null;
  rsVsSpy6mPct: number | null;
}): StageStatus {
  const { price, sma20, sma50, sma200, fiftyTwoWeekLow, drawdownFromHighPct, rsi14, rsVsSpy6mPct } =
    params;

  const aboveSma50 = sma50 !== null && price > sma50;
  const aboveSma200 = sma200 !== null && price > sma200;
  const sma50Above200 = sma50 !== null && sma200 !== null && sma50 >= sma200 * 0.98;
  const aboveLow25 = fiftyTwoWeekLow > 0 && price >= fiftyTwoWeekLow * 1.25;

  if (rsi14 !== null && rsi14 >= 74) {
    return 'Stage 3 · Distribusi / Extended';
  }
  // Minervini Stage 2 Uptrend Template
  if (
    aboveSma50 &&
    aboveSma200 &&
    sma50Above200 &&
    aboveLow25 &&
    drawdownFromHighPct >= -35 &&
    (rsVsSpy6mPct === null || rsVsSpy6mPct >= -5)
  ) {
    return 'Stage 2 · Uptrend Institusional';
  }
  if (!aboveSma50 && !aboveSma200 && (rsVsSpy6mPct ?? 0) < -15 && drawdownFromHighPct <= -35) {
    return 'Stage 4 · Downtrend';
  }
  if (sma20 !== null && price < sma20 && aboveSma200 && drawdownFromHighPct > -15) {
    return 'Stage 3 · Distribusi / Extended';
  }
  return 'Stage 1 · Base Akumulasi';
}

function computePendingDealAssessment(
  seed: PendingDealSeed,
  verified: VerifiedFundamentals
): PendingDealAssessment {
  let prob = seed.baseProbabilityPct;
  const basisParts: string[] = [`Dasar tahap proyek ${seed.baseProbabilityPct}%`];
  let status: PendingDealStatus = seed.status;

  const highImpactSec = verified.secFilings.find((f) => f.isHighImpact);
  if (verified.hasFreshMajorFiling && highImpactSec) {
    prob += 12;
    status = 'Terealisasi / Ditandatangani (SEC 8-K)';
    basisParts.push(`+12% verifikasi ${highImpactSec.form} (${highImpactSec.filingDate})`);
  } else if (verified.hasAcquisitionOrContract) {
    prob += 6;
    basisParts.push('+6% dokumen SEC 8-K kontrak/akuisisi <45H');
  }

  if (verified.financialHealthGrade === 'Sehat (Net Cash)') {
    prob += 5;
    basisParts.push('+5% neraca Net Cash siap eksekusi');
  } else if (verified.financialHealthGrade === 'Waspada Utang') {
    prob -= 7;
    basisParts.push('-7% tekanan utang neraca');
  }

  if (verified.dilutionStatus === 'Dilusi Tinggi (Waspada)') {
    prob -= 6;
    basisParts.push('-6% risiko dilusi saham tinggi');
  } else if (verified.dilutionStatus === 'Anti-Dilusi / Buyback') {
    prob += 3;
    basisParts.push('+3% disiplin anti-dilusi');
  }

  if (verified.insiderSignal === 'Net Insider Buy (P)') {
    prob += 5;
    basisParts.push('+5% insider beli pasar terbuka (Form 4 P)');
  }

  const probabilityPct = Math.max(20, Math.min(90, Math.round(prob)));
  const probabilityLabel =
    probabilityPct >= 70
      ? 'Tinggi (≥70%)'
      : probabilityPct >= 50
      ? 'Menengah (50%–69%)'
      : 'Spekulatif (<50%)';

  return {
    dealType: seed.dealType,
    status,
    headline: seed.headline,
    explanation: seed.explanation,
    probabilityPct,
    probabilityLabel,
    probabilityBasis: basisParts.join(' · '),
    supportingFactors: seed.supportingFactors,
    blockingRisk: seed.blockingRisk,
  };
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
  rsVsSpy6mPct: number | null;
  stageStatus: StageStatus;
  riskRewardRatio: number;
  verified: VerifiedFundamentals;
  pendingDeal: PendingDealAssessment;
  tier: ConvictionTier;
  riskLevel: RiskLevel;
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
    rsVsSpy6mPct,
    stageStatus,
    riskRewardRatio,
    verified,
    pendingDeal,
    tier,
    riskLevel,
  } = params;

  const reasons: string[] = [];

  // ------------------------------------------------------------------
  // PILAR 1: Fundamental, Akselerasi Kuartalan & Anti-Dilusi (0-20)
  // ------------------------------------------------------------------
  let fundamental = 6;
  if (verified.financialHealthGrade === 'Sehat (Net Cash)') {
    fundamental += 5;
    reasons.push('Neraca Net Cash > Utang');
  } else if (verified.financialHealthGrade === 'Kuat') {
    fundamental += 3;
  } else if (verified.financialHealthGrade === 'Waspada Utang') {
    fundamental -= 4;
    reasons.push('Waspada beban utang tinggi');
  }

  // Filter 1: Quarterly Acceleration & Operating Leverage
  if (verified.quarterlyTrendLabel === 'Akselerasi Kuat') {
    fundamental += 5;
    reasons.push(
      `Akselerasi kuartalan kuat (${verified.quarterlyRev3QChangePct !== null ? `+${verified.quarterlyRev3QChangePct.toFixed(0)}% 3Q` : 'margin melebar'})`
    );
  } else if (verified.quarterlyTrendLabel === 'Infleksi Positif') {
    fundamental += 3;
    reasons.push('Infleksi pendapatan/margin kuartalan positif');
  } else if (verified.quarterlyTrendLabel === 'Melambat') {
    fundamental -= 2;
  } else if (verified.revenueGrowthYoY !== null && verified.revenueGrowthYoY >= 25) {
    fundamental += 3;
  }

  // Filter 2: Anti-Dilution Discipline
  if (verified.dilutionStatus === 'Anti-Dilusi / Buyback') {
    fundamental += 4;
    reasons.push('Anti-Dilusi / Buyback (jumlah saham terjaga)');
  } else if (verified.dilutionStatus === 'Dilusi Rendah') {
    fundamental += 2;
  } else if (verified.dilutionStatus === 'Dilusi Tinggi (Waspada)') {
    fundamental -= 4;
    reasons.push(
      `Waspada dilusi saham tinggi (${verified.dilutionPctOfCap !== null ? `${verified.dilutionPctOfCap.toFixed(1)}% Cap` : 'penerbitan besar'})`
    );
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
    } else if (mcap > 4_000_000_000 && mcap <= 15_000_000_000) {
      runway += 4;
    } else if (mcap < 150_000_000) {
      runway += 4;
    } else if (mcap > 100_000_000_000) {
      runway -= 5;
      reasons.push('Mega-Cap (>$100B) — ruang ekspansi ribuan persen terbatas');
    }
  }

  if (verified.priceToSales !== null) {
    if (verified.priceToSales <= 6) runway += 3;
    else if (verified.priceToSales <= 14) runway += 1;
    else if (verified.priceToSales >= 40) runway -= 2;
  }

  const analystUpside =
    verified.analystTargetAvg && price > 0
      ? ((verified.analystTargetAvg - price) / price) * 100
      : null;
  if (analystUpside !== null) {
    if (analystUpside >= 40) runway += 3;
    else if (analystUpside >= 15) runway += 2;
    else if (analystUpside < -10) runway -= 2;
  }
  runway = Math.max(0, Math.min(20, Math.round(runway)));

  // ------------------------------------------------------------------
  // PILAR 3: Radar SEC EDGAR, Form 4 Buy/Sell & Probabilitas Deal (0-20)
  // ------------------------------------------------------------------
  let secCatalyst = Math.round(pendingDeal.probabilityPct / 8); // 20..90% -> 3..11 pts
  if (verified.hasFreshMajorFiling) {
    secCatalyst += 6;
    const topEvent = verified.secFilings[0];
    reasons.push(
      `SEC ${topEvent?.form ?? '8-K'} BARU (${topEvent?.filingDate ?? ''}): ${topEvent?.category ?? 'Kontrak/M&A'}`
    );
  } else if (verified.hasAcquisitionOrContract) {
    secCatalyst += 3;
  }

  // Filter 4: Real SEC Form 4 Buy (P) vs Sell (S)
  if (verified.insiderSignal === 'Net Insider Buy (P)') {
    secCatalyst += 5;
    reasons.push(`SEC Form 4: Insider Beli Pasar Terbuka (${verified.insiderBuyCount60d}x Code P)`);
  } else if (verified.insiderSignal === 'Net Insider Sell (S)' && verified.insiderSellCount60d >= 2) {
    secCatalyst -= 2;
  }

  if (verified.secFilings.some((f) => f.category === 'Institusional >5%')) {
    secCatalyst += 2;
  }
  secCatalyst = Math.max(0, Math.min(20, Math.round(secCatalyst)));

  // ------------------------------------------------------------------
  // PILAR 4: Filter 3 (RS vs SPY + Stage 2) & Trade Plan R:R (0-20)
  // ------------------------------------------------------------------
  let technical = 7;
  if (stageStatus === 'Stage 2 · Uptrend Institusional') {
    technical += 6;
    reasons.push('Stage 2 Uptrend Institusional (di atas SMA50 & SMA200)');
  } else if (stageStatus === 'Stage 1 · Base Akumulasi') {
    technical += 3;
  } else if (stageStatus === 'Stage 4 · Downtrend') {
    technical -= 4;
  } else if (stageStatus === 'Stage 3 · Distribusi / Extended') {
    technical -= 3;
  }

  if (rsVsSpy6mPct !== null) {
    if (rsVsSpy6mPct >= 20) {
      technical += 4;
      reasons.push(`Ungguli S&P 500 (RS 6B +${rsVsSpy6mPct.toFixed(0)}% vs SPY)`);
    } else if (rsVsSpy6mPct >= 0) {
      technical += 2;
    } else if (rsVsSpy6mPct <= -25) {
      technical -= 2;
    }
  }

  if (rsi14 !== null && rsi14 <= 36) technical += 3;
  else if (rsi14 !== null && rsi14 >= 75) technical -= 3;

  if (riskRewardRatio >= 2.5) technical += 2;
  else if (riskRewardRatio < 1.3) technical -= 2;
  technical = Math.max(0, Math.min(20, Math.round(technical)));

  // ------------------------------------------------------------------
  // PILAR 5: Arus Volume Institusional & Supply Bottleneck (0-20)
  // ------------------------------------------------------------------
  let flow = tier === 'Tier 1 · Supply Bottleneck' ? 12 : 10;
  if (volumeFlowBias === 'Akumulasi') {
    flow += 5;
    reasons.push('Arus volume 20H dominan akumulasi');
  } else if (volumeFlowBias === 'Distribusi') {
    flow -= 4;
  }
  const aboveSma20 = sma20 !== null && price > sma20;
  if (volumeRatio >= 1.6 && (aboveSma20 || volumeFlowBias === 'Akumulasi')) {
    flow += 3;
  }
  flow = Math.max(0, Math.min(20, Math.round(flow)));

  const total = fundamental + runway + secCatalyst + technical + flow;

  const aboveSma50 = sma50 !== null && price > sma50;
  const aboveSma200 = sma200 !== null && price > sma200;

  let signal: SignalLabel = 'Neutral';
  if (rsi14 !== null && rsi14 >= 74) {
    signal = 'Overbought';
  } else if (rsi14 !== null && rsi14 <= 35 && drawdownFromHighPct <= -18) {
    signal = 'Oversold Rebound';
  } else if (aboveSma50 && aboveSma200 && (volumeRatio >= 1.2 || (rsVsSpy6mPct ?? 0) >= 15)) {
    signal = 'Breakout';
  } else if (
    (drawdownFromHighPct <= -15 && (rsi14 ?? 50) <= 56) ||
    (volumeFlowBias === 'Akumulasi' && total >= 65)
  ) {
    signal = 'Accumulation';
  } else if (riskLevel === 'Ekstrem' && !aboveSma50 && drawdownFromHighPct <= -55) {
    signal = 'High Risk';
  }

  let managerAction: ManagerAction = 'WATCHLIST';
  if (rsi14 !== null && rsi14 >= 76) {
    managerAction = 'TAKE PROFIT / WAIT';
  } else if (
    total >= 72 &&
    riskRewardRatio >= 2.0 &&
    volumeFlowBias !== 'Distribusi' &&
    verified.financialHealthGrade !== 'Waspada Utang' &&
    verified.dilutionStatus !== 'Dilusi Tinggi (Waspada)'
  ) {
    managerAction = 'STRONG BUY SETUP';
  } else if (total >= 60 && riskRewardRatio >= 1.5 && (rsi14 ?? 50) < 70) {
    managerAction = 'ACCUMULATE';
  } else if (
    (riskLevel === 'Ekstrem' && total < 50) ||
    (verified.dilutionStatus === 'Dilusi Tinggi (Waspada)' && stageStatus === 'Stage 4 · Downtrend')
  ) {
    managerAction = 'AVOID / HIGH RISK';
  }

  if (reasons.length === 0) {
    reasons.push('Konsolidasi — pantau infleksi kuartalan atau rilis SEC 8-K');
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

async function fetchSpyBenchmark(): Promise<{
  return6mPct: number | null;
  return1yPct: number | null;
}> {
  if (spyCache && spyCache.expiresAt > Date.now()) {
    return spyCache.data;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      'https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=1y&interval=1d&includePrePost=false',
      { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }, signal: controller.signal }
    );
    if (!res.ok) return { return6mPct: null, return1yPct: null };
    const json = (await res.json()) as RawYahooChartResponse;
    const rawCloses = json.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? [];
    const closes = rawCloses.filter((c): c is number => typeof c === 'number' && Number.isFinite(c) && c > 0);
    if (closes.length < 30) return { return6mPct: null, return1yPct: null };
    const data = {
      return6mPct: computeReturnPct(closes, 126),
      return1yPct:
        closes[0] > 0 ? round2(((closes[closes.length - 1] - closes[0]) / closes[0]) * 100) : null,
    };
    spyCache = { expiresAt: Date.now() + STOCK_CACHE_TTL_MS, data };
    return data;
  } catch {
    return { return6mPct: null, return1yPct: null };
  } finally {
    clearTimeout(timer);
  }
}

function defaultMetadata(symbol: string): StockMetadata {
  return {
    symbol,
    name: symbol,
    sector: 'Custom',
    tier: 'Custom',
    riskLevel: 'Tinggi',
    horizonLabel: '6–18 Bulan',
    catalystDate: 'Kustom',
    catalystTitle: 'Pantauan Saham Kustom (Terverifikasi SEC & Nasdaq)',
    supplyBottleneck: 'Emiten kustom — cek laporan kuartalan, anti-dilusi, dan dokumen SEC EDGAR.',
    macroTailwind: 'Diverifikasi langsung dari data pasar live, laporan keuangan kuartalan, dan SEC EDGAR.',
    thesis: 'Saham kustom dianalisis otomatis menggunakan 4 filter DNA multibagger historis dan Skor 5-Pilar.',
    keyRisk: 'Periksa langsung laporan keuangan, risiko dilusi, dan volatilitas sebelum eksekusi.',
    suggestedAllocation: 'Sesuai profil risiko',
    pendingDealSeed: {
      dealType: 'Rencana Kontrak / Proyek',
      status: 'Tahap Rencana / Negosiasi',
      headline: 'Pantauan Rilis SEC Form 8-K (Kontrak / Akuisisi) Emiten Kustom',
      explanation:
        'Emiten kustom dipantau secara otomatis terhadap filing resmi SEC Form 8-K Item 1.01 (Kontrak Material) dan Item 2.01 (Akuisisi/M&A) serta transaksi insider Form 4.',
      baseProbabilityPct: 45,
      supportingFactors: [
        'Diverifikasi otomatis terhadap laporan keuangan Nasdaq dan SEC EDGAR',
      ],
      blockingRisk: 'Lakukan verifikasi berita resmi perusahaan untuk rencana akuisisi yang belum masuk SEC 8-K.',
    },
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
    operatingCashFlowUsd: null,
    priceToSales: null,
    financialHealthGrade: 'Belum Tersedia',
    latestQuarterDate: null,
    quarterlyRevLatestUsd: null,
    quarterlyRevQoQPct: null,
    quarterlyRev3QChangePct: null,
    quarterlyRevAccelerating: false,
    operatingLeverageInflection: false,
    quarterlyTrendLabel: 'Belum Tersedia',
    netStockIssuanceUsd: null,
    dilutionPctOfCap: null,
    dilutionStatus: 'Belum Tersedia',
    analystTargetAvg: null,
    analystTargetHigh: null,
    analystTargetLow: null,
    analystBuyCount: 0,
    analystHoldCount: 0,
    analystSellCount: 0,
    secCik: null,
    secFilings: [],
    insiderFilings30d: 0,
    insiderBuyCount60d: 0,
    insiderSellCount60d: 0,
    insiderBuyValueUsd: 0,
    insiderSellValueUsd: 0,
    insiderSignal: 'Tidak Ada Form 4',
    hasFreshMajorFiling: false,
    hasAcquisitionOrContract: false,
    verifiedSources: [],
  };
}

function assembleStock(params: {
  symbol: string;
  metaName: string;
  exchange: string;
  currency: string;
  price: number;
  prevClose: number;
  dayHigh: number | null;
  dayLow: number | null;
  latestVolume: number;
  meta52High?: number;
  meta52Low?: number;
  bars: Array<{ date: string; close: number; high: number; low: number; volume: number }>;
  verified: VerifiedFundamentals;
  spy: { return6mPct: number | null; return1yPct: number | null };
  dataSource: 'yahoo' | 'stooq';
}): ScreenedStock {
  const {
    symbol,
    metaName,
    exchange,
    currency,
    price,
    prevClose,
    dayHigh,
    dayLow,
    latestVolume,
    meta52High,
    meta52Low,
    bars,
    verified,
    spy,
    dataSource,
  } = params;

  const closes = bars.map((b) => b.close);
  const change = round2(price - prevClose);
  const changePercent = prevClose > 0 ? round2((change / prevClose) * 100) : 0;

  const fiftyTwoWeekHigh = round2(Math.max(meta52High ?? 0, ...bars.map((b) => b.high), price));
  const fiftyTwoWeekLow = round2(
    Math.min(meta52Low && meta52Low > 0 ? meta52Low : Infinity, ...bars.map((b) => b.low), price)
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

  const rsVsSpy6mPct =
    return6mPct !== null && spy.return6mPct !== null ? round2(return6mPct - spy.return6mPct) : null;
  const rsVsSpy1yPct =
    return1yPct !== null && spy.return1yPct !== null ? round2(return1yPct - spy.return1yPct) : null;

  const stageStatus = classifyMarketStage({
    price,
    sma20,
    sma50,
    sma200,
    fiftyTwoWeekLow,
    drawdownFromHighPct,
    rsi14,
    rsVsSpy6mPct,
  });

  const impliedUpsidePct =
    price > 0 && fiftyTwoWeekHigh > price ? round2(((fiftyTwoWeekHigh - price) / price) * 100) : 0;
  const analystUpsidePct =
    verified.analystTargetAvg && price > 0
      ? round2(((verified.analystTargetAvg - price) / price) * 100)
      : null;

  const info = METADATA_MAP.get(symbol) ?? defaultMetadata(symbol);
  const pendingDeal = computePendingDealAssessment(info.pendingDealSeed, verified);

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
    rsVsSpy6mPct,
    stageStatus,
    riskRewardRatio: tradePlan.riskRewardRatio,
    verified,
    pendingDeal,
    tier: info.tier,
    riskLevel: info.riskLevel,
  });

  return {
    symbol,
    name: info.sector === 'Custom' ? metaName : info.name,
    exchange,
    currency,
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
    dayHigh,
    dayLow,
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
    rsVsSpy6mPct,
    rsVsSpy1yPct,
    stageStatus,
    impliedUpsidePct,
    analystUpsidePct,
    verified,
    pendingDeal,
    signal: evaluated.signal,
    managerAction: evaluated.managerAction,
    pillarScore: evaluated.pillarScore,
    tradePlan,
    signalReasons: evaluated.reasons,
    sparkline: bars.slice(-30).map((b) => round2(b.close)),
    history: bars.slice(-160).map((b) => ({ date: b.date, close: round2(b.close) })),
    dataSource,
    updatedAt: new Date().toISOString(),
  };
}

async function fetchYahooChart(
  symbol: string,
  verified: VerifiedFundamentals,
  spy: { return6mPct: number | null; return1yPct: number | null }
): Promise<ScreenedStock | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=1y&interval=1d&includePrePost=false`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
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

    const latestClose = bars[bars.length - 1].close;
    const price =
      typeof meta.regularMarketPrice === 'number' && meta.regularMarketPrice > 0
        ? meta.regularMarketPrice
        : latestClose;
    const prevClose =
      bars.length >= 2
        ? bars[bars.length - 2].close
        : meta.previousClose ?? meta.chartPreviousClose ?? price;
    const latestVolume =
      typeof meta.regularMarketVolume === 'number' && meta.regularMarketVolume > 0
        ? meta.regularMarketVolume
        : bars[bars.length - 1].volume;

    return assembleStock({
      symbol,
      metaName: meta.shortName || meta.longName || symbol,
      exchange: meta.exchangeName || 'US',
      currency: meta.currency || 'USD',
      price,
      prevClose,
      dayHigh:
        typeof meta.regularMarketDayHigh === 'number' ? round2(meta.regularMarketDayHigh) : null,
      dayLow: typeof meta.regularMarketDayLow === 'number' ? round2(meta.regularMarketDayLow) : null,
      latestVolume,
      meta52High: meta.fiftyTwoWeekHigh,
      meta52Low: meta.fiftyTwoWeekLow,
      bars,
      verified,
      spy,
      dataSource: 'yahoo',
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchStooqFallback(
  symbol: string,
  verified: VerifiedFundamentals,
  spy: { return6mPct: number | null; return1yPct: number | null }
): Promise<ScreenedStock | null> {
  const stooqSym = `${symbol.toLowerCase().replace(/\./g, '-')}.us`;
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(stooqSym)}&i=d`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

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

    return assembleStock({
      symbol,
      metaName: symbol,
      exchange: 'US',
      currency: 'USD',
      price: bars[bars.length - 1].close,
      prevClose: bars[bars.length - 2].close,
      dayHigh: round2(bars[bars.length - 1].high),
      dayLow: round2(bars[bars.length - 1].low),
      latestVolume: bars[bars.length - 1].volume,
      bars,
      verified,
      spy,
      dataSource: 'stooq',
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchSingleStock(
  symbol: string,
  verified: VerifiedFundamentals,
  spy: { return6mPct: number | null; return1yPct: number | null },
  bypassCache: boolean
): Promise<ScreenedStock | null> {
  const now = Date.now();
  const cached = stockCache.get(symbol);
  if (!bypassCache && cached && cached.expiresAt > now) {
    return cached.data;
  }

  let data = await fetchYahooChart(symbol, verified, spy);
  if (!data) {
    data = await fetchStooqFallback(symbol, verified, spy);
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

  // Fetch SPY benchmark + Verified SEC/Nasdaq data in parallel!
  const [spy, verifiedMap] = await Promise.all([
    fetchSpyBenchmark(),
    fetchVerifiedBatch(targetSymbols, false),
  ]);

  const stocks: ScreenedStock[] = [];
  const failedSymbols: string[] = [];

  // Batch price fetches (8 concurrent) to stay polite with Yahoo Finance
  const priceBatchSize = 8;
  for (let i = 0; i < targetSymbols.length; i += priceBatchSize) {
    const chunk = targetSymbols.slice(i, i + priceBatchSize);
    const settled = await Promise.all(
      chunk.map(async (sym) => ({
        sym,
        data: await fetchSingleStock(sym, verifiedMap.get(sym) ?? emptyVerified(), spy, bypassCache),
      }))
    );
    for (const item of settled) {
      if (item.data) stocks.push(item.data);
      else failedSymbols.push(item.sym);
    }
  }

  return {
    status: 'ok',
    fetchedAt: new Date().toISOString(),
    spyReturn6mPct: spy.return6mPct,
    spyReturn1yPct: spy.return1yPct,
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

    if (s.verified.hasFreshMajorFiling && topSec) {
      triggers.push(`🚨 SEC ${topSec.form} (${topSec.filingDate}): ${topSec.category}`);
    }
    if (s.verified.insiderSignal === 'Net Insider Buy (P)') {
      triggers.push(`Insider Beli Pasar Terbuka (${s.verified.insiderBuyCount60d}x Form 4 P)`);
    }
    if (s.managerAction === 'STRONG BUY SETUP') {
      triggers.push(
        `Strong Buy 5-Pilar (${s.pillarScore.total}/100 · Deal ${s.pendingDeal.probabilityPct}%)`
      );
    }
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
    if (s.stageStatus === 'Stage 2 · Uptrend Institusional' && (s.rsVsSpy6mPct ?? 0) >= 20) {
      triggers.push(`Stage 2 RS +${s.rsVsSpy6mPct?.toFixed(0)}% vs SPY`);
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
        dilutionStatus: s.verified.dilutionStatus,
        quarterlyTrendLabel: s.verified.quarterlyTrendLabel,
        insiderSignal: s.verified.insiderSignal,
        rsVsSpy6mPct: s.rsVsSpy6mPct,
        stageStatus: s.stageStatus,
        revenueGrowthYoY: s.verified.revenueGrowthYoY,
        analystTargetAvg: s.verified.analystTargetAvg,
        analystUpsidePct: s.analystUpsidePct,
        hasFreshMajorFiling: s.verified.hasFreshMajorFiling,
        latestSecEvent: topSec,
        pendingDeal: s.pendingDeal,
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

  return alerts.sort((a, b) => {
    if (a.hasFreshMajorFiling !== b.hasFreshMajorFiling) {
      return a.hasFreshMajorFiling ? -1 : 1;
    }
    if (b.convictionScore !== a.convictionScore) {
      return b.convictionScore - a.convictionScore;
    }
    return b.pendingDeal.probabilityPct - a.pendingDeal.probabilityPct;
  });
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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
  const stage2Count = stocks.filter(
    (s) => s.stageStatus === 'Stage 2 · Uptrend Institusional'
  ).length;
  const secFreshCount = stocks.filter((s) => s.verified.hasFreshMajorFiling).length;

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
            dilutionStatus: s.verified.dilutionStatus,
            quarterlyTrendLabel: s.verified.quarterlyTrendLabel,
            insiderSignal: s.verified.insiderSignal,
            rsVsSpy6mPct: s.rsVsSpy6mPct,
            stageStatus: s.stageStatus,
            revenueGrowthYoY: s.verified.revenueGrowthYoY,
            analystTargetAvg: s.verified.analystTargetAvg,
            analystUpsidePct: s.analystUpsidePct,
            hasFreshMajorFiling: s.verified.hasFreshMajorFiling,
            latestSecEvent: s.verified.secFilings[0] ?? null,
            pendingDeal: s.pendingDeal,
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
    ? 'MERIDIAN FUND DESK — BRIEFING SEMESTERAN/TAHUNAN (LIVE TEST)'
    : secFreshCount > 0
    ? 'MERIDIAN FUND DESK — RADAR SEC 8-K & PELUANG MULTIBAGGER'
    : 'MERIDIAN FUND DESK — BRIEFING MULTIBAGGER 5-PILAR';

  const macroLine = `Rezim (${stocks.length} emiten): ${strongCount} Strong Buy · ${stage2Count} Stage 2 Uptrend · ${secFreshCount} Filing SEC Baru`;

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
    const pd = item.pendingDeal;
    const mcapText = formatCompactMoney(item.marketCapUsd);
    const rsText =
      item.rsVsSpy6mPct !== null
        ? `RS 6B ${item.rsVsSpy6mPct >= 0 ? '+' : ''}${item.rsVsSpy6mPct.toFixed(0)}% vs SPY`
        : 'RS: N/A';
    const analystText =
      item.analystTargetAvg !== null && item.analystUpsidePct !== null
        ? `Analis $${item.analystTargetAvg.toFixed(2)} (${item.analystUpsidePct >= 0 ? '+' : ''}${item.analystUpsidePct.toFixed(0)}%)`
        : 'Analis: N/A';

    const plainCard = [
      `${idx + 1}. ${item.symbol} (${item.name}) — ${item.managerAction} [${ps.total}/100]`,
      `   Cap: ${mcapText} | Harga: $${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%) | ${analystText}`,
      `   DNA 4-Filter: Kuartalan ${item.quarterlyTrendLabel} · ${item.dilutionStatus} · ${rsText} · ${item.insiderSignal}`,
      `   Stage & Neraca: ${item.stageStatus} · ${item.financialHealthGrade}`,
      `   Rencana Deal/Kontrak [${pd.probabilityPct}% — ${pd.status}]: ${pd.headline}`,
      `   Penjelasan: ${pd.explanation}`,
      `   Dasar Skor Deal: ${pd.probabilityBasis}`,
      `   Syarat Batal: ${pd.blockingRisk}`,
      `   Trade Plan (6–18 Bln): Beli $${tp.entryLow.toFixed(2)}–$${tp.entryHigh.toFixed(2)} | TP2 $${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(0)}%) | SL $${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(0)}%) | R:R 1:${tp.riskRewardRatio.toFixed(1)}`,
    ].join('\n');

    const htmlCard = [
      `<b>${idx + 1}. ${escapeHtml(item.symbol)} (${escapeHtml(item.name)}) — ${escapeHtml(item.managerAction)} [${ps.total}/100]</b>`,
      `Cap <code>${escapeHtml(mcapText)}</code> · Harga <code>$${item.price.toFixed(2)} (${sign}${item.changePercent.toFixed(2)}%)</code> · ${escapeHtml(analystText)}`,
      `<b>DNA 4-Filter:</b> Kuartal ${escapeHtml(item.quarterlyTrendLabel)} · ${escapeHtml(item.dilutionStatus)} · ${escapeHtml(rsText)} · ${escapeHtml(item.insiderSignal)}`,
      `<b>Rencana Deal [${pd.probabilityPct}% · ${escapeHtml(pd.status)}]:</b> ${escapeHtml(pd.headline)}`,
      `${escapeHtml(pd.explanation)}`,
      `<i>Dasar Peluang:</i> ${escapeHtml(pd.probabilityBasis)} | <i>Risiko Batal:</i> ${escapeHtml(pd.blockingRisk)}`,
      `<b>Trade Plan:</b> Beli <code>$${tp.entryLow.toFixed(2)}–$${tp.entryHigh.toFixed(2)}</code> | TP2 <code>$${tp.target2.toFixed(2)} (+${tp.target2Pct.toFixed(0)}%)</code> | SL <code>$${tp.stopLoss.toFixed(2)} (${tp.stopLossPct.toFixed(0)}%)</code> | R:R <code>1:${tp.riskRewardRatio.toFixed(1)}</code>`,
    ].join('\n');

    plainBlocks.push(plainCard, '');
    htmlBlocks.push(htmlCard, '');
  });

  const footer =
    'Sumber: SEC EDGAR (8-K & Form 4 XML), Laporan Keuangan Kuartalan/Tahunan Nasdaq & Yahoo Finance (edukatif).';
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
  // 60s price TTL refreshes naturally on every 5-minute cron while preventing back-to-back Yahoo 429 on manual UI tests
  const screener = await runScreener(symbols, { bypassCache: false });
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
      rsVsSpy6mPct: s.rsVsSpy6mPct,
      stageStatus: s.stageStatus,
      drawdownFromHighPct: s.drawdownFromHighPct,
      signal: s.signal,
      managerAction: s.managerAction,
      convictionScore: s.pillarScore.total,
      riskRewardRatio: s.tradePlan.riskRewardRatio,
      dealProbabilityPct: s.pendingDeal.probabilityPct,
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
