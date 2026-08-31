# THERA-COMM AI — Demo Interaktif

Halaman satu-file (`index.html`), tanpa build step, untuk showcase saja — **bukan** aplikasi
penuh. Tidak ada backend, tidak ada FastAPI/PostgreSQL yang berjalan di sini. Tapi ini bukan
cuma slide statis: Anda bisa benar-benar bicara/mengetik ke pasiennya dan menyalakan kamera.

Lihat tabel lengkap "apa yang nyata vs disederhanakan" di bagian `#kejujuran` halaman itu
sendiri. Ringkasnya:

| Bagian | Status |
|---|---|
| Model 3D (`assets/pak-slamet-riyadi.glb`, ~11 MB, sama persis dengan aplikasi utama) | **Nyata** — three.js, kepala & rahang bereaksi live |
| Gestur/bahasa tubuh pasien (anggukan, menghela napas, meringis, tangan di dada, dst.) | **Nyata** — tabel 17 gestur & distribusi ke tulang Head/Neck/Chest/Hips di-porting langsung dari `components/gestures.ts` & `Avatar3DScene.tsx` |
| Ekspresi wajah & kontak mata | **Nyata** — face-api.js, model & heuristik sama dengan `lib/facialExpression.ts` |
| Postur & gestur tubuh | **Nyata** — MoveNet (TensorFlow.js), heuristik sama dengan `lib/posture.ts` |
| Pola non-verbal berulang → pasien bertanya | **Nyata** — port langsung dari `backend/app/api/v1/ws_stream.py` (`_update_nonverbal_streaks`) & `backend/app/services/llm/prompt_builder.py` (`_PERSISTENT_NONVERBAL_RULE`) |
| Fase percakapan (pra_interaksi→orientasi→kerja→terminasi) & reaksi saat dilompati | **Nyata** — parser `[FASE:x]` & aturan satu-arahnya di-porting dari `backend/app/services/llm/phase.py` |
| Isyarat tubuh dalam kurung → gestur avatar | **Nyata** — lexicon & extractor teks yang sama persis dengan `backend/app/services/avatar/gesture.py`, bukan tiruan |
| Avatar mencerminkan ekspresi wajah Anda langsung (terpisah dari balasan percakapan) | **Nyata** — di-porting dari `lib/facialExpression.ts`'s `EXPRESSION_REACTIONS`/`nextExpressionReaction` (fitur baru yang juga sudah masuk ke aplikasi utama); mis. Anda terlihat marah 2+ bacaan berturut-turut → avatar tremble + menghindar, bukan ikut marah |
| Ekspresi "senyum" mengubah bentuk mulut avatar, bukan cuma tulang kepala | **Nyata** — blendshape `mouth_Smile` di GLB yang sama, skala & logika sama dengan `Avatar3DScene.tsx` |
| Balasan pasien | **Nyata** (default) — Gemini sungguhan lewat `api/chat.js`, memakai key milik proyek ini (env var Vercel, tidak pernah dikirim ke browser). Bisa dialihkan ke key Gemini pengunjung sendiri, atau ke skrip aturan (disederhanakan, tanpa AI) di panel demo |
| Ucapan ↔ teks | Disederhanakan — Web Speech API bawaan browser, bukan Whisper + Piper self-hosted. Gender suara dicocokkan ke karakter (pria, sama seperti `Character.gender` di backend) lewat nama voice atau penurunan pitch — Web Speech API tidak mengekspos properti gender sama sekali, jadi ini pendekatan terbaik yang bisa dilakukan, bukan jaminan tergantung voice apa yang tersedia di browser/OS pengunjung |
| Nada suara (emosi vokal) | Disederhanakan — didekati dari volume mikrofon, bukan model speech-emotion self-hosted |
| Guardrail etik & audit semantik | Tidak ada — server-side only di aplikasi asli |
| Skoring 8 dimensi & validasi Edukator | Tidak ada — butuh backend + database |

Semua library dimuat dari CDN (three.js via `<script type="importmap">`, face-api.js dan
TensorFlow.js/pose-detection via `<script>` UMD biasa) — tidak ada `node_modules`, tidak ada
build step apa pun.

## Tiga mode mesin balasan

Panel di bawah avatar punya tiga pilihan, semua menghasilkan teks lewat format yang SAMA
(`[FASE:x] (isyarat) ucapan`), diproses lewat DUA parser yang sama pula — lihat
`splitPhaseTag()`/`extractGestures()` di `index.html`, di-porting dari `phase.py`/`gesture.py` —
jadi gestur avatar & pelacakan fase bekerja identik apa pun mesin yang menjawab.

**1. "Gemini (bawaan proyek)" — default.** Memanggil `api/chat.js`, sebuah Vercel Serverless
Function yang membaca `GEMINI_API_KEY` dari environment variable server (lihat "Deploy ke
Vercel" di bawah) lalu meneruskan ke Gemini. **Key ini TIDAK PERNAH dikirim ke browser** —
inilah bedanya dengan menaruh key langsung di `index.html`, yang bisa dibaca siapa pun lewat
view-source. Trade-off yang perlu disadari: siapa pun yang menemukan URL demo ini bisa memicu
panggilan lewat endpoint ini, memakai kuota/billing key milik proyek — tidak ada rate-limit
per-pengunjung (fungsi serverless polos tidak punya penyimpanan untuk menghitungnya). Kalau demo
ini dapat trafik nyata, pasang billing cap/usage alert di Google Cloud Console untuk key
tersebut, sebagai jaring pengaman operasional yang sesungguhnya.

**2. "Gemini — API key saya sendiri."** Key HANYA disimpan di `localStorage` browser pengunjung
sendiri, dikirim LANGSUNG dari browser itu ke `generativelanguage.googleapis.com` — tidak lewat
`api/chat.js` maupun server manapun. Dapatkan key gratis di
[Google AI Studio](https://aistudio.google.com/apikey). Cocok kalau pengunjung ingin memakai
kuota mereka sendiri, bukan milik proyek ini.

**3. "Skrip aturan."** Tanpa AI, tanpa koneksi jaringan sama sekali — jatuh otomatis ke sini
kalau kedua mode di atas gagal (network error, key belum diset, dsb).

System prompt yang dipakai kedua mode Gemini (lihat `buildSystemPrompt()` di `index.html`)
adalah versi ringkas dari `backend/app/services/llm/prompt_builder.py`, dengan persona persis
sama dengan karakter "Bapak Wahyu Santoso" yang di-seed `backend/app/db/seed_demo_content.py`.

## Deploy ke Vercel

Sejak ada `api/chat.js`, ini bukan lagi murni statis — ada satu Serverless Function, tapi tetap
tanpa build command dan tetap deploy sekali klik.

**Lewat CLI:**

```bash
cd demo
npx vercel --prod
# lalu set env var (sekali saja, atau lewat dashboard — lihat di bawah):
npx vercel env add GEMINI_API_KEY production
```

**Lewat dashboard Vercel:**

1. Import repo ini sebagai project baru.
2. Di *Project Settings → General → Root Directory*, set ke `demo`.
3. *Framework Preset*: pilih "Other" — folder ini tidak memakai Next.js/framework apa pun,
   `api/chat.js` cukup dikenali otomatis oleh Vercel sebagai Serverless Function.
4. Build Command & Output Directory: kosongkan/default.
5. **Wajib untuk mode default**: *Project Settings → Environment Variables* → tambah
   `GEMINI_API_KEY` dengan value key Gemini yang **sudah di-rotate** (lihat peringatan
   `api_gemini.txt` di README root proyek — jangan pernah pakai key lama yang sempat plaintext).
   Tanpa ini, mode "Gemini (bawaan proyek)" otomatis jatuh ke skrip aturan untuk semua
   pengunjung — bukan error yang menghentikan demo, hanya kehilangan fitur AI-nya.
6. Redeploy setelah menambah env var (Vercel tidak menyuntikkannya ke deployment yang sudah ada).

## Kenapa terpisah dari `apps/thera-comm-ai`

Aplikasi sungguhan (`apps/thera-comm-ai`) adalah Next.js yang **wajib** terhubung ke backend
FastAPI (WebSocket untuk audio real-time, database sesi, dll) — tidak bisa didemokan sebagai
static site. Folder `demo/` ini sengaja berdiri sendiri (HTML polos, tanpa Next.js, tanpa
`node_modules`) supaya bisa di-deploy sebagai project Vercel terpisah, gratis, tanpa perlu
menyalakan server apa pun, khusus untuk memperlihatkan konsep & tampilannya ke orang yang belum
bisa menjalankan stack penuhnya secara lokal.

## Mengganti/memperbarui aset

Kalau model karakter di `apps/thera-comm-ai/public/characters/pak-slamet-riyadi.glb` diganti,
salin ulang file yang sama ke `demo/assets/pak-slamet-riyadi.glb` supaya demo ini tetap
menampilkan karakter yang sama dengan aplikasi sungguhan.
