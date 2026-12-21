# PintarSD — Aplikasi Web Latihan Soal & Ujian Anak SD

Aplikasi web latihan soal dan simulasi ujian untuk siswa Sekolah Dasar (Kelas 1–6 SD) yang **ringan, cepat, responsif, modern, minimalis**, mendukung **Light & Dark Mode**, serta **100% gratis** untuk dijalankan secara lokal maupun di-deploy ke cloud.

## Fitur Utama

### Mode Siswa
- **Masuk Cepat & Akun Sederhana:** Input Nama + Pilih Kelas tanpa password rumit, atau simpan sebagai profil di perangkat (dengan PIN opsional).
- **Filter Hierarki Sederhana:** Kelas (1–6 SD) → Mata Pelajaran → Daftar Paket Ujian.
- **Pengerjaan Fokus 1 Soal per Layar:** Tipografi besar & ramah anak, tombol *Sebelumnya*, *Selanjutnya*, *Ragu-ragu*, serta **Navigasi Nomor Soal** berwarna (Hijau = Dijawab, Kuning = Ragu-ragu, Abu-abu = Kosong).
- **Timer Mundur & Mode Santai:** Timer opsional (otomatis nonaktif jika durasi = 0 menit) + **Auto-save ke `localStorage`** agar jawaban tidak hilang jika browser ter-refresh.
- **4 Tipe Soal Lengkap:** Pilihan Ganda (PG), Benar/Salah, Isian Singkat / Essay (koreksi otomatis *case-insensitive trim* atau mode koreksi mandiri untuk essay panjang), dan Pilihan Ganda Kompleks / Checklist AKM.
- **Hasil, Pembahasan & Mode Cetak/PDF:** Nilai 0–100 dengan feedback penyemangat, filter review (*Semua*, *Salah/Kosong*, *Benar*), kotak pembahasan ramah anak, tombol *Ulangi Latihan* (acak soal), riwayat nilai, serta cetak **Hasil Ujian** maupun **Lembar Soal Kosong** (`window.print()`).

### Mode Admin (Guru / Orang Tua)
- **Manajemen Hierarki:** CRUD Kelas (1–6 SD), Mata Pelajaran (ikon & warna), dan Paket Ujian (`Draft` / `Published`, durasi).
- **Bulk Paste Parser (`src/utils/bulkPasteParser.js`):** Tempel banyak soal sekaligus dari Word/WA/ChatGPT/Gemini. Mendukung variasi format (`1.`, `1)`, `a.`, `A)`, `Kunci:`, `Jawaban:`, opsi sejajar) dan otomatis mendeteksi tipe soal (`mcq`, `multi_mcq`, `tf`, `short_answer`) ke dalam kartu preview yang bisa diedit sebelum disimpan.
- **AI Soal Generator (`gemini-3.5-flash-lite`):** Generate soal otomatis dalam format JSON terstruktur via `/api/generate-questions` + tombol **Copy Prompt AI** sebagai fallback jika kuota API sedang limit.

---

## Menjalankan di Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka URL lokal yang tampil (default `http://localhost:5173`).

> **Langsung Jalan Tanpa Setup Database:** Secara default, aplikasi berjalan dalam **Mode Lokal** menggunakan `localStorage` yang sudah terisi contoh soal lengkap Kelas 1–6 SD.
> - Login Admin lokal default: `admin@pintarsd.id` / `pintarsd123` (bisa diubah via `.env`).

3. **(Opsional) Aktifkan AI Generator Gemini 3.5 Flash Lite:**
   - Salin `.env.example` menjadi `.env`.
   - Dapatkan API Key gratis di [Google AI Studio](https://aistudio.google.com/apikey) lalu isi `GEMINI_API_KEY=...` di `.env`.
   - Restart `npm run dev`.

4. **Menjalankan Unit Test (Bulk Paste Parser & Grading Engine):**
   ```bash
   npm test
   ```

5. **Build Produksi:**
   ```bash
   npm run build
   ```

---

## Cara Deploy 100% Gratis (Vercel + Supabase / Neon)

### 1. Siapkan Database PostgreSQL Gratis (Supabase — Paling Cepat)
1. Buat proyek gratis di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** → salin seluruh isi file `supabase/schema.sql` → klik **Run**.
3. Buat akun Admin di menu **Authentication → Users → Add User** (Email + Password).
4. Buka **Project Settings → API** dan salin `Project URL` serta `anon public key`.

*(Jika memilih **Neon PostgreSQL** + backend Go/Gin terpisah, file `supabase/schema.sql` bagian definisi 5 tabel dan index juga 100% kompatibel dengan PostgreSQL standar di Neon.)*

### 2. Deploy ke Vercel (Gratis)
1. Push repository ini ke GitHub / GitLab.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository ini (Framework Preset: **Vite**).
3. Tambahkan **Environment Variables** di Vercel:
   - `GEMINI_API_KEY` = API key gratis dari Google AI Studio (digunakan oleh serverless route `/api/generate-questions.js`).
   - `VITE_SUPABASE_URL` = Project URL Supabase Anda.
   - `VITE_SUPABASE_ANON_KEY` = Anon Key Supabase Anda.
4. Klik **Deploy**. Selesai!
