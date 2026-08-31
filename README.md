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
| Ucapan ↔ teks | Disederhanakan — Web Speech API bawaan browser, bukan Whisper + Piper self-hosted |
| Nada suara (emosi vokal) | Disederhanakan — didekati dari volume mikrofon, bukan model speech-emotion self-hosted |
| Balasan pasien | Disederhanakan — skrip aturan kata kunci di browser, bukan Gemini + guardrail + prompt builder |
| Skoring 8 dimensi & validasi Edukator | Tidak ada — butuh backend + database |

Semua library dimuat dari CDN (three.js via `<script type="importmap">`, face-api.js dan
TensorFlow.js/pose-detection via `<script>` UMD biasa) — tidak ada `node_modules`, tidak ada
build step apa pun.

## Deploy ke Vercel

Tidak perlu build command apa pun — ini murni statis.

**Lewat CLI:**

```bash
cd demo
npx vercel --prod
```

**Lewat dashboard Vercel:**

1. Import repo ini sebagai project baru.
2. Di *Project Settings → General → Root Directory*, set ke `demo`.
3. *Framework Preset*: pilih "Other" (bukan Next.js) — folder ini tidak memakai Next.js sama
   sekali, hanya HTML/JS statis.
4. Build Command & Output Directory: kosongkan/default — Vercel akan menyajikan `index.html`
   apa adanya.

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
