# Meridian US Stock Screener

Aplikasi screener saham AS berbasis data live (Yahoo Finance dengan fallback Stooq) yang dirancang untuk strategi **hold 6–12 bulan**, lengkap dengan pelacak katalis, simulasi modal fraksional (mulai $16), dan endpoint serverless `/api/cron` siap di-ping setiap **5 menit** di Vercel.

## Fitur Utama
- **Live Screener Saham AS (`/api/screener`):** Mengambil data harian 1 tahun secara langsung dan menghitung otomatis **RSI-14**, **SMA50**, **SMA200**, **drawdown dari 52W High**, **return 6 bulan/1 tahun**, **lonjakan volume**, serta klasifikasi sinyal (*Oversold Rebound*, *Accumulation*, *Breakout*, *Overbought*, *High Risk*).
- **Tambah Ticker Kustom & Ekspor CSV:** Tambahkan saham AS apa saja (mis. `AAPL`, `TSLA`, `SOFI`, `BRK-B`) dan unduh hasil screening ke CSV.
- **Kalender Katalis & Tesis 6–12 Bulan:** Ringkasan katalis 2027 dan risiko utama dari watchlist saham pilihan.
- **Simulasi Modal Fraksional:** Hitung lembar fraksional, dampak fee/spread broker pada modal kecil ($16+), target take-profit, dan stop-loss dalam USD & IDR.
- **Endpoint Cronjob 5 Menit (`/api/cron`):** Memindai seluruh daftar saham secara otomatis, mendeteksi sinyal alert (RSI oversold, gerak harian besar, lonjakan volume), dan opsional mengirim notifikasi ke **Telegram** atau **Discord**.

---

## Struktur File Penting untuk GitHub & Vercel
- `vercel.json` — Konfigurasi build Vite + routing serverless `/api/*` (aman untuk paket gratis **Vercel Hobby**).
- `api/screener.ts` — Serverless function untuk live screening saham AS.
- `api/cron.ts` — Serverless function target ping cronjob 5 menit.
- `api/health.ts` — Endpoint health-check ringan.
- `lib/screenerEngine.ts` — Mesin kalkulasi teknikal, fetcher live data, dan pengirim alert Telegram/Discord.
- `server.ts` — Server lokal Express + Vite untuk menjalankan aplikasi di komputer lokal (`npm run dev`).
- `.github/workflows/cron-ping.yml` — Opsional workflow GitHub Actions sebagai cadangan cron ping.

---

## Cara Push ke GitHub & Deploy ke Vercel

### 1. Push ke Repository GitHub
```bash
git init
git add .
git commit -m "Initial Meridian US Stock Screener"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<NAMA-REPO>.git
git push -u origin main
```

### 2. Deploy di Vercel
1. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository GitHub Anda.
2. Biarkan setting default (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist` — sudah diatur di `vercel.json`).
3. *(Opsional)* Tambahkan Environment Variables di **Project Settings → Environment Variables**:
   - `CRON_SECRET`: token rahasia buatan Anda sendiri (agar hanya cronjob Anda yang bisa memicu `/api/cron`).
   - `CRON_SYMBOLS`: daftar ticker kustom dipisah koma, mis. `MU,LUNR,ASTS,RKLB,QURE,QBTS`.
   - `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID`: untuk notifikasi sinyal otomatis ke Telegram.
   - `DISCORD_WEBHOOK_URL`: untuk notifikasi sinyal otomatis ke Discord.
4. Klik **Deploy** hingga mendapatkan domain seperti `https://screener-anda.vercel.app`.

### 3. Setup Cronjob Ping Setiap 5 Menit (Gratis via cron-job.org)
> Catatan: Paket gratis **Vercel Hobby** membatasi cron bawaan `vercel.json` hanya 1x sehari. Oleh karena itu, gunakan layanan eksternal gratis seperti **cron-job.org** untuk memping endpoint Vercel Anda setiap **5 menit**.

1. Daftar / login di [cron-job.org](https://cron-job.org) → klik **Create Cronjob**.
2. Isi **URL**:
   ```
   https://screener-anda.vercel.app/api/cron
   ```
   *(Anda juga bisa menyertakan parameter filter, mis. `?rsiOversold=35&dailyMovePct=5&volumeSpike=1.8`)*
3. Atur **Execution Schedule** ke **Every 5 minutes** (`*/5 * * * *`).
4. Jika Anda mengisi `CRON_SECRET` di Vercel, buka tab **Advanced → Headers** lalu tambahkan:
   - Key: `Authorization`
   - Value: `Bearer <ISI_CRON_SECRET_ANDA>`
5. Simpan dan klik **Test Run**. Anda akan melihat respons `HTTP 200 OK` berisi jumlah saham yang dipindai dan daftar alert yang terpicu.

---

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:3000`.
