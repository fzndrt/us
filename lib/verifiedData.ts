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
  // Filter 1: Quarterly Acceleration & Operating Leverage
  latestQuarterDate: string | null;
  quarterlyRevLatestUsd: number | null;
  quarterlyRevQoQPct: number | null;
  quarterlyRev3QChangePct: number | null;
  quarterlyRevAccelerating: boolean;
  operatingLeverageInflection: boolean;
  quarterlyTrendLabel: QuarterlyTrendLabel;
  // Filter 2: Anti-Dilution Check
  netStockIssuanceUsd: number | null;
  dilutionPctOfCap: number | null;
  dilutionStatus: DilutionStatus;
  // Wall Street Third-Party Consensus
  analystTargetAvg: number | null;
  analystTargetHigh: number | null;
  analystTargetLow: number | null;
  analystBuyCount: number;
  analystHoldCount: number;
  analystSellCount: number;
  // SEC EDGAR & Filter 4: Form 4 Buy vs Sell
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

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const SEC_HEADERS = {
  'User-Agent': 'MeridianScreener/1.0 (research@meridian-screener.app)',
  Accept: 'application/json',
};

const SEC_XML_HEADERS = {
  'User-Agent': 'MeridianScreener/1.0 (research@meridian-screener.app)',
  Accept: 'application/xml, text/xml, */*',
};

const NASDAQ_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  Accept: 'application/json',
};

const cikMapCache: { expiresAt: number; map: Map<string, string> } = {
  expiresAt: 0,
  map: new Map(),
};

const verifiedCache = new Map<string, CacheEntry<VerifiedFundamentals>>();
const secCache = new Map<
  string,
  CacheEntry<{
    filings: SecFilingEvent[];
    insiderFilings30d: number;
    insiderBuyCount60d: number;
    insiderSellCount60d: number;
    insiderBuyValueUsd: number;
    insiderSellValueUsd: number;
    insiderSignal: InsiderSignal;
    hasFreshMajorFiling: boolean;
    hasAcquisitionOrContract: boolean;
    ok: boolean;
  }>
>();

const SEC_CACHE_TTL_MS = 4 * 60 * 1000; // 4 minutes (fresh on 5-min cron)
const FIN_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes (audited annual & quarterly financials)
const CIK_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseDollarNumber(raw: unknown, multiplier = 1): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw * multiplier;
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!cleaned || cleaned === '--' || cleaned === 'N/A' || cleaned === '-') return null;
  const isParenNeg = cleaned.startsWith('(') && cleaned.endsWith(')');
  const numericStr = cleaned.replace(/[$,()\s]/g, '');
  const parsed = Number(numericStr);
  if (!Number.isFinite(parsed)) return null;
  return (isParenNeg ? -Math.abs(parsed) : parsed) * multiplier;
}

function getMarketCapBucket(mcap: number | null): MarketCapBucket {
  if (mcap === null || mcap <= 0) return 'N/A';
  if (mcap < 500_000_000) return 'Micro (<$500M)';
  if (mcap < 2_000_000_000) return 'Small ($500M–$2B)';
  if (mcap < 15_000_000_000) return 'Mid ($2B–$15B)';
  if (mcap < 100_000_000_000) return 'Large ($15B–$100B)';
  return 'Mega (>$100B)';
}

function classifyFinancialHealth(
  revenueUsd: number | null,
  cashUsd: number | null,
  debtUsd: number | null
): FinancialHealthGrade {
  if (cashUsd === null && debtUsd === null && revenueUsd === null) return 'Belum Tersedia';
  const cash = cashUsd ?? 0;
  const debt = debtUsd ?? 0;
  const rev = revenueUsd ?? 0;

  if (cash > debt && cash > 0) {
    return rev > 0 ? 'Sehat (Net Cash)' : 'Pra-Pendapatan';
  }
  if (debt > 0 && cash / debt >= 0.5) return 'Kuat';
  if (debt > 0 && cash / debt >= 0.2) return 'Moderat';
  if (debt > 0) return 'Waspada Utang';
  return rev > 0 ? 'Moderat' : 'Pra-Pendapatan';
}

function classifyDilution(
  netStockIssuanceUsd: number | null,
  marketCapUsd: number | null
): { dilutionPctOfCap: number | null; dilutionStatus: DilutionStatus } {
  if (netStockIssuanceUsd === null) {
    return { dilutionPctOfCap: null, dilutionStatus: 'Belum Tersedia' };
  }
  if (netStockIssuanceUsd <= 0) {
    const pct =
      marketCapUsd && marketCapUsd > 0 ? round2((netStockIssuanceUsd / marketCapUsd) * 100) : 0;
    return { dilutionPctOfCap: pct, dilutionStatus: 'Anti-Dilusi / Buyback' };
  }
  if (!marketCapUsd || marketCapUsd <= 0) {
    return { dilutionPctOfCap: null, dilutionStatus: 'Dilusi Sedang' };
  }
  const pct = round2((netStockIssuanceUsd / marketCapUsd) * 100);
  if (pct <= 3) return { dilutionPctOfCap: pct, dilutionStatus: 'Dilusi Rendah' };
  if (pct <= 10) return { dilutionPctOfCap: pct, dilutionStatus: 'Dilusi Sedang' };
  return { dilutionPctOfCap: pct, dilutionStatus: 'Dilusi Tinggi (Waspada)' };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 4000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 3000
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getSecCikMap(): Promise<Map<string, string>> {
  const now = Date.now();
  if (cikMapCache.expiresAt > now && cikMapCache.map.size > 0) {
    return cikMapCache.map;
  }

  const data = await fetchJsonWithTimeout<
    Record<string, { cik_str?: number | string; ticker?: string }>
  >('https://www.sec.gov/files/company_tickers.json', SEC_HEADERS, 6000);

  if (data) {
    const nextMap = new Map<string, string>();
    for (const item of Object.values(data)) {
      if (item?.ticker && item?.cik_str !== undefined) {
        const padded = String(item.cik_str).padStart(10, '0');
        nextMap.set(item.ticker.toUpperCase(), padded);
      }
    }
    if (nextMap.size > 0) {
      cikMapCache.map = nextMap;
      cikMapCache.expiresAt = now + CIK_CACHE_TTL_MS;
    }
  }

  return cikMapCache.map;
}

function daysBetweenIso(isoDate: string): number {
  const t = Date.parse(isoDate);
  if (!Number.isFinite(t)) return 999;
  const diffMs = Date.now() - t;
  return Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
}

function describe8KItems(items: string[]): {
  category: SecFilingCategory;
  summary: string;
  isHighImpact: boolean;
} {
  const set = new Set(items.map((x) => x.trim()));
  if (set.has('2.01')) {
    return {
      category: 'Akuisisi / M&A',
      summary: 'SEC Form 8-K Item 2.01: Penyelesaian Akuisisi atau Divestasi Aset Strategis',
      isHighImpact: true,
    };
  }
  if (set.has('1.01')) {
    return {
      category: 'Kontrak / Proyek Material',
      summary: 'SEC Form 8-K Item 1.01: Penandatanganan Kontrak / Perjanjian Definitif Material',
      isHighImpact: true,
    };
  }
  if (set.has('2.02')) {
    return {
      category: 'Rilis Material / Kinerja',
      summary: 'SEC Form 8-K Item 2.02: Rilis Hasil Keuangan & Operasional Resmi',
      isHighImpact: false,
    };
  }
  if (set.has('7.01') || set.has('8.01')) {
    return {
      category: 'Rilis Material / Kinerja',
      summary: 'SEC Form 8-K Item 7.01/8.01: Pengumuman Regulasi / Update Korporasi Material',
      isHighImpact: false,
    };
  }
  return {
    category: 'Rilis Material / Kinerja',
    summary: `SEC Form 8-K (Item ${items.join(', ') || 'Umum'})`,
    isHighImpact: false,
  };
}

function parseForm4Xml(xml: string): {
  buys: number;
  sells: number;
  buyValueUsd: number;
  sellValueUsd: number;
} {
  let buys = 0;
  let sells = 0;
  let buyValueUsd = 0;
  let sellValueUsd = 0;

  // Match each <nonDerivativeTransaction> block so transactionCode pairs cleanly with shares & price
  const txBlocks = xml.match(/<nonDerivativeTransaction>[\s\S]*?<\/nonDerivativeTransaction>/gi) ?? [];
  for (const block of txBlocks) {
    const codeMatch = block.match(/<transactionCode>\s*([A-Z])\s*<\/transactionCode>/i);
    const code = codeMatch?.[1]?.toUpperCase();
    if (code !== 'P' && code !== 'S') continue;

    const sharesMatch = block.match(/<transactionShares>\s*<value>([\d.]+)<\/value>/i);
    const priceMatch = block.match(/<transactionPricePerShare>\s*<value>([\d.]+)<\/value>/i);
    const shares = sharesMatch ? Number(sharesMatch[1]) : 0;
    const price = priceMatch ? Number(priceMatch[1]) : 0;
    const val = Number.isFinite(shares * price) ? shares * price : 0;

    if (code === 'P') {
      buys += 1;
      buyValueUsd += val;
    } else if (code === 'S') {
      sells += 1;
      sellValueUsd += val;
    }
  }

  return { buys, sells, buyValueUsd: Math.round(buyValueUsd), sellValueUsd: Math.round(sellValueUsd) };
}

interface SecSubmissionResponse {
  filings?: {
    recent?: {
      accessionNumber?: string[];
      filingDate?: string[];
      form?: string[];
      items?: string[][];
      primaryDocument?: string[];
    };
  };
}

async function fetchSecFilings(cik: string): Promise<{
  filings: SecFilingEvent[];
  insiderFilings30d: number;
  insiderBuyCount60d: number;
  insiderSellCount60d: number;
  insiderBuyValueUsd: number;
  insiderSellValueUsd: number;
  insiderSignal: InsiderSignal;
  hasFreshMajorFiling: boolean;
  hasAcquisitionOrContract: boolean;
  ok: boolean;
}> {
  const data = await fetchJsonWithTimeout<SecSubmissionResponse>(
    `https://data.sec.gov/submissions/CIK${cik}.json`,
    SEC_HEADERS,
    4500
  );

  const recent = data?.filings?.recent;
  if (!recent?.form || !recent.filingDate) {
    return {
      filings: [],
      insiderFilings30d: 0,
      insiderBuyCount60d: 0,
      insiderSellCount60d: 0,
      insiderBuyValueUsd: 0,
      insiderSellValueUsd: 0,
      insiderSignal: 'Tidak Ada Form 4',
      hasFreshMajorFiling: false,
      hasAcquisitionOrContract: false,
      ok: false,
    };
  }

  const events: SecFilingEvent[] = [];
  const form4XmlUrls: string[] = [];
  let insiderFilings30d = 0;
  let insiderFilings60d = 0;
  let hasFreshMajorFiling = false;
  let hasAcquisitionOrContract = false;

  const limit = Math.min(recent.form.length, 50);
  const cikNumeric = String(Number(cik));

  for (let i = 0; i < limit; i++) {
    const form = (recent.form[i] ?? '').trim().toUpperCase();
    const filingDate = recent.filingDate[i] ?? '';
    const daysAgo = daysBetweenIso(filingDate);
    if (daysAgo > 90) continue;

    const accession = (recent.accessionNumber?.[i] ?? '').replace(/-/g, '');
    const primaryDoc = recent.primaryDocument?.[i] ?? '';

    if (form === '4' || form === '4/A') {
      if (daysAgo <= 30) insiderFilings30d += 1;
      if (daysAgo <= 60) {
        insiderFilings60d += 1;
        // Queue up to 2 most recent Form 4 XML documents for real Buy (P) vs Sell (S) parsing
        if (form4XmlUrls.length < 2 && accession && primaryDoc) {
          const cleanXmlDoc = primaryDoc.replace(/^xsl[^/]+\//i, '');
          if (cleanXmlDoc.toLowerCase().endsWith('.xml')) {
            form4XmlUrls.push(
              `https://www.sec.gov/Archives/edgar/data/${cikNumeric}/${accession}/${encodeURIComponent(cleanXmlDoc)}`
            );
          }
        }
      }
      continue;
    }

    const url =
      accession && primaryDoc
        ? `https://www.sec.gov/Archives/edgar/data/${cikNumeric}/${accession}/${encodeURIComponent(primaryDoc)}`
        : `https://www.sec.gov/edgar/browse/?CIK=${cik}`;

    if (form === '8-K' || form === '8-K/A' || form === '6-K') {
      const rawItems = recent.items?.[i];
      const items = Array.isArray(rawItems)
        ? rawItems.map(String)
        : typeof rawItems === 'string'
        ? String(rawItems).split(',').filter(Boolean)
        : [];
      const desc =
        form === '6-K'
          ? {
              category: 'Rilis Material / Kinerja' as SecFilingCategory,
              summary: 'SEC Form 6-K: Laporan Material Emiten Asing di Bursa AS',
              isHighImpact: false,
            }
          : describe8KItems(items);

      if (desc.isHighImpact && daysAgo <= 45) hasAcquisitionOrContract = true;
      if (desc.isHighImpact && daysAgo <= 14) hasFreshMajorFiling = true;

      events.push({
        form,
        filingDate,
        items,
        category: desc.category,
        summary: desc.summary,
        url,
        isHighImpact: desc.isHighImpact,
        daysAgo,
      });
    } else if (
      form === 'SC 13D' ||
      form === 'SC 13D/A' ||
      form === 'SC 13G' ||
      form === 'SC 13G/A' ||
      form === 'SCHEDULE 13D' ||
      form === 'SCHEDULE 13G'
    ) {
      const isActivist = form.includes('13D');
      if (isActivist && daysAgo <= 21) hasFreshMajorFiling = true;
      events.push({
        form,
        filingDate,
        items: [],
        category: 'Institusional >5%',
        summary: isActivist
          ? `${form}: Investor Institusional/Aktivis Laporkan Kepemilikan >5%`
          : `${form}: Institusi Besar Laporkan Kepemilikan Pasif >5%`,
        url,
        isHighImpact: isActivist,
        daysAgo,
      });
    } else if (form === '10-Q' || form === '10-K' || form === '20-F') {
      events.push({
        form,
        filingDate,
        items: [],
        category: 'Laporan Keuangan',
        summary: `SEC Form ${form}: Laporan Keuangan Kuartalan/Tahunan Terverifikasi`,
        url,
        isHighImpact: false,
        daysAgo,
      });
    }
  }

  // Parse real Form 4 XML documents (Buy P vs Sell S)
  let insiderBuyCount60d = 0;
  let insiderSellCount60d = 0;
  let insiderBuyValueUsd = 0;
  let insiderSellValueUsd = 0;

  if (form4XmlUrls.length > 0) {
    const xmlDocs = await Promise.all(
      form4XmlUrls.map((u) => fetchTextWithTimeout(u, SEC_XML_HEADERS, 2600))
    );
    for (const xml of xmlDocs) {
      if (!xml) continue;
      const parsed = parseForm4Xml(xml);
      insiderBuyCount60d += parsed.buys;
      insiderSellCount60d += parsed.sells;
      insiderBuyValueUsd += parsed.buyValueUsd;
      insiderSellValueUsd += parsed.sellValueUsd;
    }
  }

  let insiderSignal: InsiderSignal = 'Tidak Ada Form 4';
  if (insiderBuyCount60d > 0 && insiderSellCount60d === 0) {
    insiderSignal = 'Net Insider Buy (P)';
  } else if (insiderBuyCount60d > 0 && insiderSellCount60d > 0) {
    insiderSignal =
      insiderBuyValueUsd > insiderSellValueUsd * 1.25
        ? 'Net Insider Buy (P)'
        : 'Campuran (Buy & Sell)';
  } else if (insiderSellCount60d > 0) {
    insiderSignal = 'Net Insider Sell (S)';
  } else if (insiderFilings60d > 0) {
    insiderSignal = 'Opsi / Grant Saja';
  }

  events.sort((a, b) => {
    if (a.isHighImpact !== b.isHighImpact) return a.isHighImpact ? -1 : 1;
    return a.daysAgo - b.daysAgo;
  });

  return {
    filings: events.slice(0, 4),
    insiderFilings30d,
    insiderBuyCount60d,
    insiderSellCount60d,
    insiderBuyValueUsd,
    insiderSellValueUsd,
    insiderSignal,
    hasFreshMajorFiling,
    hasAcquisitionOrContract,
    ok: true,
  };
}

interface NasdaqSummaryRes {
  data?: {
    summaryData?: {
      MarketCap?: { value?: string };
      OneYrTarget?: { value?: string };
    };
  };
}

interface NasdaqFinancialsRow {
  value1?: string;
  value2?: string;
  value3?: string;
  value4?: string;
  value5?: string;
}

interface NasdaqFinancialsRes {
  data?: {
    incomeStatementTable?: {
      headers?: { value2?: string };
      rows?: NasdaqFinancialsRow[];
    };
    balanceSheetTable?: {
      rows?: NasdaqFinancialsRow[];
    };
    cashFlowTable?: {
      rows?: NasdaqFinancialsRow[];
    };
  };
}

interface NasdaqAnalystRes {
  data?: {
    consensusOverview?: {
      lowPriceTarget?: number;
      highPriceTarget?: number;
      priceTarget?: number;
      buy?: number;
      hold?: number;
      sell?: number;
    };
  };
}

function findRow(
  rows: NasdaqFinancialsRow[] | undefined,
  exactOrPrefix: string
): NasdaqFinancialsRow | undefined {
  if (!rows) return undefined;
  const target = exactOrPrefix.toLowerCase();
  return (
    rows.find((r) => (r.value1 ?? '').trim().toLowerCase() === target) ??
    rows.find((r) => (r.value1 ?? '').trim().toLowerCase().startsWith(target))
  );
}

function evaluateQuarterlyInflection(qFin: NasdaqFinancialsRes | null): {
  latestQuarterDate: string | null;
  quarterlyRevLatestUsd: number | null;
  quarterlyRevQoQPct: number | null;
  quarterlyRev3QChangePct: number | null;
  quarterlyRevAccelerating: boolean;
  operatingLeverageInflection: boolean;
  quarterlyTrendLabel: QuarterlyTrendLabel;
} {
  const incRows = qFin?.data?.incomeStatementTable?.rows;
  const latestQuarterDate = qFin?.data?.incomeStatementTable?.headers?.value2 ?? null;
  const revRow = findRow(incRows, 'Total Revenue');
  const gpRow = findRow(incRows, 'Gross Profit');
  const opRow = findRow(incRows, 'Operating Income');

  const q0 = parseDollarNumber(revRow?.value2, 1000);
  const q1 = parseDollarNumber(revRow?.value3, 1000);
  const q2 = parseDollarNumber(revRow?.value4, 1000);
  const q3 = parseDollarNumber(revRow?.value5, 1000);

  if (q0 === null && q1 === null) {
    return {
      latestQuarterDate,
      quarterlyRevLatestUsd: null,
      quarterlyRevQoQPct: null,
      quarterlyRev3QChangePct: null,
      quarterlyRevAccelerating: false,
      operatingLeverageInflection: false,
      quarterlyTrendLabel: 'Belum Tersedia',
    };
  }

  if ((q0 ?? 0) <= 0 && (q1 ?? 0) <= 0) {
    return {
      latestQuarterDate,
      quarterlyRevLatestUsd: q0,
      quarterlyRevQoQPct: null,
      quarterlyRev3QChangePct: null,
      quarterlyRevAccelerating: false,
      operatingLeverageInflection: false,
      quarterlyTrendLabel: 'Pra-Pendapatan',
    };
  }

  const qoq0 = q0 !== null && q1 !== null && q1 > 0 ? round2(((q0 - q1) / q1) * 100) : null;
  const qoq1 = q1 !== null && q2 !== null && q2 > 0 ? round2(((q1 - q2) / q2) * 100) : null;
  const change3Q = q0 !== null && q3 !== null && q3 > 0 ? round2(((q0 - q3) / q3) * 100) : null;

  const quarterlyRevAccelerating = Boolean(
    (qoq0 !== null && qoq0 >= 10 && (qoq1 === null || qoq0 > qoq1)) ||
      (change3Q !== null && change3Q >= 25 && (qoq0 ?? 0) >= 5)
  );

  // Operating leverage check: gross margin expanding OR operating income improving significantly
  const gp0 = parseDollarNumber(gpRow?.value2, 1000);
  const gp3 = parseDollarNumber(gpRow?.value5, 1000);
  const gm0 = gp0 !== null && q0 && q0 > 0 ? (gp0 / q0) * 100 : null;
  const gm3 = gp3 !== null && q3 && q3 > 0 ? (gp3 / q3) * 100 : null;
  const op0 = parseDollarNumber(opRow?.value2, 1000);
  const op3 = parseDollarNumber(opRow?.value5, 1000);

  const operatingLeverageInflection = Boolean(
    (op0 !== null && op3 !== null && ((op3 < 0 && op0 > 0) || (op0 > op3 && op0 > 0 && (change3Q ?? 0) > 10))) ||
      (gm0 !== null && gm3 !== null && gm0 - gm3 >= 3)
  );

  let quarterlyTrendLabel: QuarterlyTrendLabel = 'Stabil';
  if (quarterlyRevAccelerating && (operatingLeverageInflection || (change3Q ?? 0) >= 35)) {
    quarterlyTrendLabel = 'Akselerasi Kuat';
  } else if (quarterlyRevAccelerating || operatingLeverageInflection || (qoq0 ?? 0) >= 8) {
    quarterlyTrendLabel = 'Infleksi Positif';
  } else if ((qoq0 !== null && qoq0 <= -10) || (change3Q !== null && change3Q <= -12)) {
    quarterlyTrendLabel = 'Melambat';
  }

  return {
    latestQuarterDate,
    quarterlyRevLatestUsd: q0,
    quarterlyRevQoQPct: qoq0,
    quarterlyRev3QChangePct: change3Q,
    quarterlyRevAccelerating,
    operatingLeverageInflection,
    quarterlyTrendLabel,
  };
}

async function fetchNasdaqBundle(symbol: string, bypassFinCache: boolean) {
  const sym = symbol.toUpperCase();
  const cached = verifiedCache.get(sym);
  if (!bypassFinCache && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const [summaryRes, annualFinRes, quarterlyFinRes, analystRes] = await Promise.all([
    fetchJsonWithTimeout<NasdaqSummaryRes>(
      `https://api.nasdaq.com/api/quote/${encodeURIComponent(sym)}/summary?assetclass=stocks`,
      NASDAQ_HEADERS,
      3600
    ),
    fetchJsonWithTimeout<NasdaqFinancialsRes>(
      `https://api.nasdaq.com/api/company/${encodeURIComponent(sym)}/financials?frequency=1`,
      NASDAQ_HEADERS,
      3600
    ),
    fetchJsonWithTimeout<NasdaqFinancialsRes>(
      `https://api.nasdaq.com/api/company/${encodeURIComponent(sym)}/financials?frequency=2`,
      NASDAQ_HEADERS,
      3600
    ),
    fetchJsonWithTimeout<NasdaqAnalystRes>(
      `https://api.nasdaq.com/api/analyst/${encodeURIComponent(sym)}/targetprice`,
      NASDAQ_HEADERS,
      3600
    ),
  ]);

  const verifiedSources: string[] = [];

  const marketCapUsd = parseDollarNumber(summaryRes?.data?.summaryData?.MarketCap?.value, 1);
  const summaryTarget = parseDollarNumber(summaryRes?.data?.summaryData?.OneYrTarget?.value, 1);
  if (marketCapUsd !== null) verifiedSources.push('Nasdaq Market Cap');

  const incRows = annualFinRes?.data?.incomeStatementTable?.rows;
  const balRows = annualFinRes?.data?.balanceSheetTable?.rows;
  const cfRows = annualFinRes?.data?.cashFlowTable?.rows;
  const financialPeriod = annualFinRes?.data?.incomeStatementTable?.headers?.value2 ?? null;

  const revRow = findRow(incRows, 'Total Revenue');
  const gpRow = findRow(incRows, 'Gross Profit');
  const cashRow = findRow(balRows, 'Cash and Cash Equivalents');
  const stInvRow = findRow(balRows, 'Short-Term Investments');
  const stDebtRow = findRow(balRows, 'Short-Term Debt');
  const ltDebtRow = findRow(balRows, 'Long-Term Debt');
  const ocfRow = findRow(cfRows, 'Net Cash Flow-Operating');
  const stockIssuanceRow = findRow(cfRows, 'Sale and Purchase of Stock');

  const revenueUsd = parseDollarNumber(revRow?.value2, 1000);
  const prevRevenueUsd = parseDollarNumber(revRow?.value3, 1000);
  const grossProfitUsd = parseDollarNumber(gpRow?.value2, 1000);

  const cashOnly = parseDollarNumber(cashRow?.value2, 1000);
  const stInvOnly = parseDollarNumber(stInvRow?.value2, 1000);
  const cashAndStInvUsd =
    cashOnly !== null || stInvOnly !== null ? (cashOnly ?? 0) + (stInvOnly ?? 0) : null;

  const stDebt = parseDollarNumber(stDebtRow?.value2, 1000);
  const ltDebt = parseDollarNumber(ltDebtRow?.value2, 1000);
  const totalDebtUsd = stDebt !== null || ltDebt !== null ? (stDebt ?? 0) + (ltDebt ?? 0) : null;

  const netCashUsd =
    cashAndStInvUsd !== null
      ? cashAndStInvUsd - (totalDebtUsd ?? 0)
      : totalDebtUsd !== null
      ? -totalDebtUsd
      : null;

  const cashToDebtRatio =
    cashAndStInvUsd !== null && totalDebtUsd !== null && totalDebtUsd > 0
      ? round2(cashAndStInvUsd / totalDebtUsd)
      : cashAndStInvUsd !== null && cashAndStInvUsd > 0 && (totalDebtUsd === 0 || totalDebtUsd === null)
      ? 9.99
      : null;

  const operatingCashFlowUsd = parseDollarNumber(ocfRow?.value2, 1000);
  const netStockIssuanceUsd = parseDollarNumber(stockIssuanceRow?.value2, 1000);
  const { dilutionPctOfCap, dilutionStatus } = classifyDilution(netStockIssuanceUsd, marketCapUsd);

  const revenueGrowthYoY =
    revenueUsd !== null && prevRevenueUsd !== null && prevRevenueUsd > 0
      ? round2(((revenueUsd - prevRevenueUsd) / prevRevenueUsd) * 100)
      : null;

  const grossMarginPct =
    grossProfitUsd !== null && revenueUsd !== null && revenueUsd > 0
      ? round2((grossProfitUsd / revenueUsd) * 100)
      : null;

  const priceToSales =
    marketCapUsd !== null && revenueUsd !== null && revenueUsd > 0
      ? round2(marketCapUsd / revenueUsd)
      : null;

  const quarterly = evaluateQuarterlyInflection(quarterlyFinRes);

  if (revenueUsd !== null || cashAndStInvUsd !== null || quarterly.quarterlyRevLatestUsd !== null) {
    verifiedSources.push('Laporan Keuangan Tahunan & Kuartalan');
  }

  const consensus = analystRes?.data?.consensusOverview;
  const analystTargetAvg =
    typeof consensus?.priceTarget === 'number' && consensus.priceTarget > 0
      ? round2(consensus.priceTarget)
      : summaryTarget !== null
      ? round2(summaryTarget)
      : null;
  const analystTargetHigh =
    typeof consensus?.highPriceTarget === 'number' && consensus.highPriceTarget > 0
      ? round2(consensus.highPriceTarget)
      : null;
  const analystTargetLow =
    typeof consensus?.lowPriceTarget === 'number' && consensus.lowPriceTarget > 0
      ? round2(consensus.lowPriceTarget)
      : null;
  const analystBuyCount = typeof consensus?.buy === 'number' ? consensus.buy : 0;
  const analystHoldCount = typeof consensus?.hold === 'number' ? consensus.hold : 0;
  const analystSellCount = typeof consensus?.sell === 'number' ? consensus.sell : 0;

  if (analystTargetAvg !== null || analystBuyCount + analystHoldCount + analystSellCount > 0) {
    verifiedSources.push('Konsensus Analis Wall Street');
  }

  const base: VerifiedFundamentals = {
    marketCapUsd,
    marketCapBucket: getMarketCapBucket(marketCapUsd),
    financialPeriod,
    revenueUsd,
    revenueGrowthYoY,
    grossMarginPct,
    cashAndStInvUsd,
    totalDebtUsd,
    netCashUsd,
    cashToDebtRatio,
    operatingCashFlowUsd,
    priceToSales,
    financialHealthGrade: classifyFinancialHealth(revenueUsd, cashAndStInvUsd, totalDebtUsd),
    latestQuarterDate: quarterly.latestQuarterDate,
    quarterlyRevLatestUsd: quarterly.quarterlyRevLatestUsd,
    quarterlyRevQoQPct: quarterly.quarterlyRevQoQPct,
    quarterlyRev3QChangePct: quarterly.quarterlyRev3QChangePct,
    quarterlyRevAccelerating: quarterly.quarterlyRevAccelerating,
    operatingLeverageInflection: quarterly.operatingLeverageInflection,
    quarterlyTrendLabel: quarterly.quarterlyTrendLabel,
    netStockIssuanceUsd,
    dilutionPctOfCap,
    dilutionStatus,
    analystTargetAvg,
    analystTargetHigh,
    analystTargetLow,
    analystBuyCount,
    analystHoldCount,
    analystSellCount,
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
    verifiedSources,
  };

  if (marketCapUsd !== null || revenueUsd !== null || analystTargetAvg !== null) {
    verifiedCache.set(sym, {
      expiresAt: Date.now() + FIN_CACHE_TTL_MS,
      data: base,
    });
  }

  return base;
}

async function fetchSecCached(cik: string | null) {
  if (!cik) {
    return {
      filings: [] as SecFilingEvent[],
      insiderFilings30d: 0,
      insiderBuyCount60d: 0,
      insiderSellCount60d: 0,
      insiderBuyValueUsd: 0,
      insiderSellValueUsd: 0,
      insiderSignal: 'Tidak Ada Form 4' as InsiderSignal,
      hasFreshMajorFiling: false,
      hasAcquisitionOrContract: false,
      ok: false,
    };
  }
  const cached = secCache.get(cik);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const fresh = await fetchSecFilings(cik);
  if (fresh.ok) {
    secCache.set(cik, { expiresAt: Date.now() + SEC_CACHE_TTL_MS, data: fresh });
  }
  return fresh;
}

export async function fetchVerifiedBatch(
  symbols: string[],
  bypassFinCache = false
): Promise<Map<string, VerifiedFundamentals>> {
  const uniqueSyms = Array.from(new Set(symbols.map((s) => s.toUpperCase())));

  const runNasdaqWaves = async (): Promise<Map<string, VerifiedFundamentals>> => {
    const out = new Map<string, VerifiedFundamentals>();
    const waveSize = 5;
    for (let i = 0; i < uniqueSyms.length; i += waveSize) {
      const chunk = uniqueSyms.slice(i, i + waveSize);
      const settled = await Promise.all(
        chunk.map((sym) => fetchNasdaqBundle(sym, bypassFinCache))
      );
      chunk.forEach((sym, idx) => out.set(sym, settled[idx]));
      if (i + waveSize < uniqueSyms.length) {
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
    }
    return out;
  };

  const runSecWaves = async () => {
    const cikMap = await getSecCikMap();
    const secResults = new Map<
      string,
      {
        filings: SecFilingEvent[];
        insiderFilings30d: number;
        insiderBuyCount60d: number;
        insiderSellCount60d: number;
        insiderBuyValueUsd: number;
        insiderSellValueUsd: number;
        insiderSignal: InsiderSignal;
        hasFreshMajorFiling: boolean;
        hasAcquisitionOrContract: boolean;
        ok: boolean;
      }
    >();

    // Polite batching (6 concurrent) since each stock may fetch 1 submission JSON + up to 2 Form 4 XMLs
    const secBatchSize = 6;
    for (let i = 0; i < uniqueSyms.length; i += secBatchSize) {
      const chunk = uniqueSyms.slice(i, i + secBatchSize);
      const settled = await Promise.all(
        chunk.map((sym) => fetchSecCached(cikMap.get(sym) ?? null))
      );
      chunk.forEach((sym, idx) => secResults.set(sym, settled[idx]));
      if (i + secBatchSize < uniqueSyms.length) {
        await new Promise((resolve) => setTimeout(resolve, 110));
      }
    }
    return { cikMap, secResults };
  };

  const [nasdaqMap, { cikMap, secResults }] = await Promise.all([
    runNasdaqWaves(),
    runSecWaves(),
  ]);

  const map = new Map<string, VerifiedFundamentals>();
  uniqueSyms.forEach((sym) => {
    const base = nasdaqMap.get(sym)!;
    const sec = secResults.get(sym);
    const sources = [...base.verifiedSources];
    if (sec?.ok && !sources.includes('SEC EDGAR Resmi')) {
      sources.push('SEC EDGAR Resmi');
    }
    map.set(sym, {
      ...base,
      secCik: cikMap.get(sym) ?? null,
      secFilings: sec?.filings ?? [],
      insiderFilings30d: sec?.insiderFilings30d ?? 0,
      insiderBuyCount60d: sec?.insiderBuyCount60d ?? 0,
      insiderSellCount60d: sec?.insiderSellCount60d ?? 0,
      insiderBuyValueUsd: sec?.insiderBuyValueUsd ?? 0,
      insiderSellValueUsd: sec?.insiderSellValueUsd ?? 0,
      insiderSignal: sec?.insiderSignal ?? 'Tidak Ada Form 4',
      hasFreshMajorFiling: sec?.hasFreshMajorFiling ?? false,
      hasAcquisitionOrContract: sec?.hasAcquisitionOrContract ?? false,
      verifiedSources: sources,
    });
  });

  return map;
}
