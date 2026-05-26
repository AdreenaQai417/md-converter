# 🚀 Panduan Deployment MD Converter

Panduan lengkap untuk deploy aplikasi MD Converter ke:
- **Backend** → Render.com (gratis)
- **Frontend** → ArvaCloud (hosting Anda: `simkantah.web.id`)

⏱️ **Estimasi waktu total: 50 menit untuk pertama kali**

---

## 📋 Checklist Sebelum Mulai

Pastikan Anda punya:

- [ ] Akun GitHub (sudah punya ✓)
- [ ] Akun Render.com — *daftar nanti di Tahap 3, gratis*
- [ ] Akses ke ArvaCloud File Manager
- [ ] File hasil download dari Claude (folder `md-converter-prod`)
- [ ] Git ter-install di komputer (untuk Windows: https://git-scm.com/download/win)

---

# TAHAP 2: Upload Kode ke GitHub

GitHub adalah tempat menyimpan kode Anda. Render akan otomatis baca dari sini.

## 2.1. Buat Repository Baru di GitHub

1. Buka browser, login ke https://github.com
2. Klik tombol **"+"** di pojok kanan atas → pilih **"New repository"**
3. Isi form:
   - **Repository name**: `md-converter`
   - **Description** (opsional): `Web app konverter file ke Markdown`
   - Pilih **"Public"** (gratis, supaya Render bisa akses)
   - **JANGAN** centang "Add a README file" (kita sudah punya)
   - **JANGAN** centang ".gitignore" atau "license"
4. Klik **"Create repository"**

Anda akan diarahkan ke halaman repository kosong dengan instruksi. **Biarkan halaman ini terbuka**, kita akan butuh URL-nya.

## 2.2. Upload Kode Lewat Browser (cara termudah)

Ini cara paling mudah, tidak perlu install Git command-line:

1. Di halaman repository kosong tadi, klik link **"uploading an existing file"** (warna biru, di tengah)
2. Atau klik tombol **"Add file"** → **"Upload files"**
3. Buka File Explorer Anda, masuk ke folder `md-converter-prod`
4. **Select semua file dan folder** di dalamnya (Ctrl+A)
5. **Drag semua ke halaman GitHub** (atau klik "choose your files")
6. Scroll ke bawah, isi:
   - **Commit changes** → tulis: `Initial commit`
   - Pilih **"Commit directly to the main branch"**
7. Klik tombol hijau **"Commit changes"**

⏳ Tunggu beberapa detik upload selesai. Anda akan lihat semua file Anda di repository.

## 2.3. Verifikasi

Pastikan struktur file di GitHub seperti ini:

```
md-converter/
├── .gitignore
├── README.md
├── DEPLOYMENT.md
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Procfile
│   ├── runtime.txt
│   └── render.yaml
└── frontend/
    ├── index.html
    ├── style.css
    ├── app.js
    └── config.js
```

✅ Kalau sudah sesuai, lanjut ke Tahap 3!

---

# TAHAP 3: Deploy Backend ke Render.com

## 3.1. Daftar Akun Render

1. Buka https://render.com
2. Klik **"Get Started"** di pojok kanan atas
3. Pilih **"GitHub"** untuk daftar — ini paling mudah karena langsung terhubung
4. Login dengan akun GitHub Anda
5. Authorize Render untuk akses GitHub Anda
6. Isi profile dasar (nama, dll)

## 3.2. Buat Web Service Baru

1. Setelah masuk dashboard Render, klik tombol **"+ New"** di kanan atas
2. Pilih **"Web Service"**
3. Anda akan lihat daftar repository GitHub Anda
4. Cari **"md-converter"** lalu klik **"Connect"**
   - *Kalau tidak muncul, klik "Configure account" untuk berikan akses ke repository*

## 3.3. Konfigurasi Service

Isi form sebagai berikut **dengan teliti**:

| Field | Isi Dengan |
|-------|------------|
| **Name** | `md-converter-api` |
| **Region** | `Singapore` (paling dekat dengan Indonesia) |
| **Branch** | `main` |
| **Root Directory** | `backend` ⚠️ **PENTING — JANGAN KOSONG** |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Instance Type** | `Free` |

## 3.4. Environment Variables (Opsional tapi Disarankan)

Scroll ke bagian **"Environment Variables"**, klik **"Add Environment Variable"**:

| Key | Value |
|-----|-------|
| `PYTHON_VERSION` | `3.11.9` |
| `ALLOWED_ORIGINS` | `https://simkantah.web.id,http://simkantah.web.id` |

## 3.5. Deploy!

1. Klik tombol **"Create Web Service"** di bagian paling bawah
2. Render akan mulai **build** aplikasi Anda
3. ⏳ Tunggu **5-10 menit** (proses install dependencies cukup lama, terutama MarkItDown)
4. Anda akan lihat log berjalan — biarkan saja, normal

## 3.6. Tunggu Status "Live"

Setelah build selesai, akan muncul:
- ✅ Status hijau **"Live"** di pojok kanan atas
- ✅ URL aplikasi Anda, misalnya: `https://md-converter-api.onrender.com`

**Copy URL ini!** Akan kita pakai di Tahap 4.

## 3.7. Verifikasi Backend Berjalan

1. Buka URL Render Anda di browser, misalnya: `https://md-converter-api.onrender.com`
2. Anda harus melihat respons JSON seperti ini:

```json
{
  "name": "MD Converter API",
  "version": "1.0.0",
  "status": "online",
  "supported_formats": [".csv", ".doc", ".docx", "..."]
}
```

3. Coba juga buka: `https://md-converter-api.onrender.com/docs`
4. Anda akan lihat **Swagger UI** — halaman dokumentasi API otomatis 🎉

✅ Kalau dua-duanya muncul, backend sudah live!

---

# TAHAP 4: Upload Frontend ke ArvaCloud

## 4.1. Update URL Backend di config.js

⚠️ **PENTING**: Sebelum upload, edit file `config.js` di komputer Anda:

1. Buka folder `md-converter-prod/frontend/` di komputer
2. Klik kanan file `config.js` → **"Open with"** → **"Notepad"** atau editor lain
3. Cari baris ini:
   ```javascript
   API_URL: 'https://md-converter-api.onrender.com',
   ```
4. **Ganti URL** dengan URL Render Anda dari Tahap 3.6 (jika berbeda)
5. **Save** (Ctrl+S)

## 4.2. Login ke File Manager ArvaCloud

1. Login ke ArvaCloud Client Area (https://clients.arvacloud.com)
2. Klik **"Lihat Rincian"** pada paket Hosting Freedom DA Anda
3. Klik tombol **"Login ke cPanel"** atau **"Login ke DirectAdmin"** (tergantung control panel)
4. Cari ikon **"File Manager"** lalu klik

## 4.3. Navigasi ke public_html

1. Di File Manager, masuk ke folder **`public_html`**
2. Folder ini adalah tempat website Anda
3. **Backup dulu** isi yang ada (kalau ada file penting):
   - Select semua file
   - Klik kanan → "Compress" → buat backup zip

## 4.4. Upload File Frontend

**Opsi A: Upload satu per satu**
1. Klik tombol **"Upload"** di toolbar File Manager
2. Upload file-file berikut **satu per satu**:
   - `index.html`
   - `style.css`
   - `app.js`
   - `config.js`

**Opsi B: Upload zip (lebih cepat)**
1. Di komputer Anda, masuk ke folder `md-converter-prod/frontend/`
2. Select semua file (index.html, style.css, app.js, config.js)
3. Klik kanan → **"Send to" → "Compressed (zipped) folder"**
4. Beri nama `frontend.zip`
5. Upload `frontend.zip` ke `public_html` di File Manager
6. Klik kanan file zip → **"Extract"**
7. Hapus file `frontend.zip` setelah extract

## 4.5. Set Permissions (kalau perlu)

Pastikan permissions file benar:
- File HTML/CSS/JS: **644**
- Folder: **755**

Biasanya sudah otomatis benar, tapi kalau ada masalah, klik kanan file → Permissions → set ke 644.

---

# TAHAP 5: Testing Final 🎯

## 5.1. Buka Website Anda

1. Buka browser, kunjungi: `https://simkantah.web.id`
2. Anda harus melihat halaman MD Converter dengan UI cantik
3. Buka **Console** (tekan F12 → tab "Console") untuk lihat log

## 5.2. Test Konversi File

1. Siapkan satu file `.docx` atau `.pdf` untuk test
2. Drag file ke area drop, atau klik untuk pilih
3. **Untuk request pertama**: tunggu 30-60 detik (backend Render sedang "bangun")
4. Setelah itu, konversi akan cepat (~3-5 detik)
5. Hasil markdown akan muncul di preview
6. Test tombol **"Salin"** dan **"Unduh"**

## 5.3. Troubleshooting

### ❌ Frontend tidak terhubung ke backend ("Failed to fetch")

**Penyebab:**
- URL di `config.js` salah
- CORS belum dikonfigurasi dengan benar
- Backend Render sedang tidur (request pertama)

**Solusi:**
1. Cek Console browser (F12) untuk error message
2. Buka URL backend langsung di tab baru, pastikan respond
3. Cek `config.js` apakah URL sudah benar
4. Pastikan ALLOWED_ORIGINS di Render include `https://simkantah.web.id`

### ❌ Error CORS

Buka Render dashboard:
1. Klik service `md-converter-api`
2. Tab **"Environment"**
3. Pastikan ada `ALLOWED_ORIGINS = https://simkantah.web.id,http://simkantah.web.id`
4. Klik **"Save Changes"** — Render akan redeploy otomatis

### ❌ Backend timeout / tidak respond

- Free tier Render tidur setelah 15 menit idle
- Solusi: setup UptimeRobot (lihat bagian Bonus)

### ❌ File besar gagal upload

- Free tier Render: max ~50MB
- Solusi: kompres file, atau split jadi beberapa file

---

# 🎁 Bonus: Cegah Cold Start dengan UptimeRobot

UptimeRobot akan "ping" backend Anda setiap 5 menit supaya tidak tidur.

## Setup UptimeRobot

1. Daftar gratis di https://uptimerobot.com
2. Login → klik **"+ Add New Monitor"**
3. Isi:
   - **Monitor Type**: HTTP(s)
   - **Friendly Name**: `MD Converter Backend`
   - **URL**: `https://md-converter-api.onrender.com/health`
   - **Monitoring Interval**: 5 minutes
4. Klik **"Create Monitor"**

Sekarang backend Anda akan di-ping setiap 5 menit, **tidak akan tidur**! 🎉

⚠️ **Catatan**: Cara ini "abu-abu" — Render boleh saja deteksi dan tetap matikan free tier. Kalau itu terjadi, opsi paling stabil adalah upgrade ke $7/bulan.

---

# 🔄 Cara Update Aplikasi Nanti

Setelah deployment pertama, update sangat mudah:

## Update Backend (Python)

1. Edit file di komputer (misalnya `main.py`)
2. Di GitHub web: masuk ke file → klik pensil edit → paste perubahan → commit
3. Render akan **otomatis redeploy** dalam 5-10 menit

## Update Frontend (HTML/CSS/JS)

1. Edit file di komputer
2. Upload ulang via File Manager ArvaCloud, replace file lama
3. Hard refresh browser (Ctrl+Shift+R) untuk lihat perubahan

---

# 📞 Bantuan

Kalau ada langkah yang macet:
1. Screenshot error message
2. Catat di langkah mana Anda terhenti
3. Konsultasikan ke Claude

**Selamat deploy! 🚀**
