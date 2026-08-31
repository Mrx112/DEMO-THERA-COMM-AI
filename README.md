# THERA-COMM AI — Demo Statis

Halaman satu-file (`index.html`) untuk showcase saja — **bukan** aplikasi penuh. Tidak ada
backend, tidak ada FastAPI/PostgreSQL/Whisper/Piper/Gemini yang berjalan di sini. Semua yang
tampil adalah:

- **Model 3D karakter asli** (`assets/pak-slamet-riyadi.glb`, ~11 MB — sama persis dengan yang
  dipakai aplikasi sungguhan di `apps/thera-comm-ai/public/characters/`), dirender live di
  browser lewat Three.js (dimuat dari CDN via `<script type="importmap">`, tidak perlu build
  step).
- **Cuplikan percakapan yang diskenariokan** (bukan rekaman sesi sungguhan, bukan AI yang
  benar-benar berjalan) untuk menunjukkan bagaimana sinyal non-verbal (ekspresi wajah, nada
  suara, kontak mata, postur) memengaruhi reaksi pasien — lihat blok `<script>` di
  `index.html` yang mencerminkan logika di `backend/app/api/v1/ws_stream.py`
  (`_update_nonverbal_streaks`) dan `backend/app/services/llm/prompt_builder.py`
  (`_PERSISTENT_NONVERBAL_RULE`).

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
