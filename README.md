# MD Converter

Web app untuk mengkonversi berbagai tipe file menjadi format Markdown (`.md`).

🌐 **Demo**: https://simkantah.web.id (setelah deployment)

## Fitur

- 🎯 Mendukung: **docx, pptx, xlsx, pdf, html, csv, json, txt, xml**
- 🚀 Drag & drop interface
- 👀 Preview real-time
- 📋 Copy / Download hasil
- 🎨 UI editorial modern

## Arsitektur

```
┌─────────────────────────────────┐         ┌──────────────────────────────┐
│  Frontend                       │  HTTPS  │  Backend                     │
│  (HTML/CSS/JS)                  │ ──────► │  (Python/FastAPI)            │
│                                 │         │                              │
│  Hosted on: ArvaCloud           │ ◄────── │  Hosted on: Render.com       │
│  simkantah.web.id               │         │  md-converter-api.onrender   │
└─────────────────────────────────┘         └──────────────────────────────┘
```

## Quick Start untuk Deployment

📖 **Baca panduan lengkap di [DEPLOYMENT.md](DEPLOYMENT.md)**

Ringkasan:
1. Upload kode ini ke GitHub
2. Deploy backend ke Render.com (free tier)
3. Upload frontend ke hosting ArvaCloud
4. Edit `frontend/config.js` dengan URL backend Render

## Untuk Development Lokal

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
1. Edit `frontend/config.js`: ubah `API_URL` ke `http://localhost:8000`
2. Buka `frontend/index.html` di browser, atau:
   ```bash
   cd frontend
   python -m http.server 3000
   ```
3. Akses: http://localhost:3000

## Struktur Proyek

```
md-converter/
├── README.md
├── DEPLOYMENT.md            # Panduan deployment
├── .gitignore
├── backend/
│   ├── main.py              # FastAPI server
│   ├── requirements.txt     # Python dependencies
│   ├── Procfile             # Render start command
│   ├── runtime.txt          # Python version
│   └── render.yaml          # Render configuration
└── frontend/
    ├── index.html           # Main page
    ├── style.css            # Styling
    ├── app.js               # Logic
    └── config.js            # ⚙️ EDIT INI untuk ubah URL backend
```

## Tech Stack

- **Backend**: Python 3.11 + FastAPI + MarkItDown (Microsoft)
- **Frontend**: Vanilla HTML/CSS/JS + Google Fonts
- **Hosting Backend**: Render.com (free tier)
- **Hosting Frontend**: ArvaCloud shared hosting

## Lisensi

MIT
