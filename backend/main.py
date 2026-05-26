"""
MD Converter - Backend API (Production Ready)
Konverter berbagai tipe file menjadi Markdown
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse
from markitdown import MarkItDown
import tempfile
import os
from pathlib import Path
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Inisialisasi FastAPI
app = FastAPI(
    title="MD Converter API",
    description="Konversi berbagai tipe file menjadi Markdown",
    version="1.0.0"
)

# ==========================================
# CORS Configuration (Production)
# ==========================================
# Domain yang diizinkan mengakses API.
# Ganti dengan domain frontend Anda yang sebenarnya.
ALLOWED_ORIGINS = [
    "http://localhost:3000",          # Untuk development lokal
    "http://localhost:8000",          # Untuk development lokal
    "http://127.0.0.1:3000",          # Untuk development lokal
    "http://127.0.0.1:5500",          # VS Code Live Server
    "https://simkantah.web.id",       # Domain frontend production
    "http://simkantah.web.id",        # Fallback HTTP
    "https://www.simkantah.web.id",   # WWW variant
]

# Tambahan: izinkan origin dari environment variable (untuk fleksibilitas)
extra_origins = os.environ.get("ALLOWED_ORIGINS", "")
if extra_origins:
    ALLOWED_ORIGINS.extend([o.strip() for o in extra_origins.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Inisialisasi MarkItDown
md_converter = MarkItDown()

# Konfigurasi (bisa di-override lewat environment variables di Render)
MAX_FILE_SIZE = int(os.environ.get("MAX_FILE_SIZE", 50 * 1024 * 1024))  # 50 MB
ALLOWED_EXTENSIONS = {
    '.docx', '.doc',
    '.pptx', '.ppt',
    '.xlsx', '.xls',
    '.pdf',
    '.html', '.htm',
    '.txt', '.csv',
    '.json', '.xml'
}


@app.get("/")
async def root():
    """Endpoint informasi API"""
    return {
        "name": "MD Converter API",
        "version": "1.0.0",
        "status": "online",
        "supported_formats": sorted(list(ALLOWED_EXTENSIONS)),
        "max_file_size_mb": MAX_FILE_SIZE / (1024 * 1024)
    }


@app.get("/health")
async def health():
    """Health check endpoint untuk monitoring (UptimeRobot, dll)"""
    return {"status": "ok"}


@app.post("/convert")
async def convert_file(file: UploadFile = File(...)):
    """
    Konversi file menjadi Markdown
    
    - **file**: File yang akan dikonversi (docx, pptx, xlsx, pdf, dll)
    
    Returns Markdown content dalam format JSON
    """
    # Validasi nama file
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nama file tidak valid")
    
    # Validasi ekstensi
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Format file '{file_ext}' tidak didukung. "
                   f"Format yang didukung: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
        )
    
    # Baca content file
    content = await file.read()
    
    # Validasi ukuran file
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"Ukuran file melebihi batas {MAX_FILE_SIZE / (1024*1024):.0f} MB"
        )
    
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File kosong")
    
    # Simpan ke temporary file karena MarkItDown butuh path
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(
            delete=False, 
            suffix=file_ext
        ) as tmp:
            tmp.write(content)
            tmp_path = tmp.name
        
        logger.info(f"Mengkonversi file: {file.filename} ({len(content)} bytes)")
        
        # Lakukan konversi
        result = md_converter.convert(tmp_path)
        
        # Ambil hasil markdown
        markdown_text = result.text_content
        
        # Generate nama file output
        output_filename = Path(file.filename).stem + ".md"
        
        logger.info(f"Konversi selesai: {output_filename}")
        
        return JSONResponse({
            "success": True,
            "original_filename": file.filename,
            "output_filename": output_filename,
            "markdown": markdown_text,
            "size_bytes": len(markdown_text.encode('utf-8')),
            "char_count": len(markdown_text)
        })
        
    except Exception as e:
        logger.error(f"Error konversi: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Gagal mengkonversi file: {str(e)}"
        )
    finally:
        # Bersihkan temporary file
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception as e:
                logger.warning(f"Gagal hapus temp file: {e}")


@app.post("/convert/raw")
async def convert_file_raw(file: UploadFile = File(...)):
    """
    Sama seperti /convert tapi return raw markdown text (untuk direct download)
    """
    response = await convert_file(file)
    if isinstance(response, JSONResponse):
        import json
        data = json.loads(response.body)
        return PlainTextResponse(
            content=data["markdown"],
            headers={
                "Content-Disposition": f'attachment; filename="{data["output_filename"]}"'
            }
        )
    return response


if __name__ == "__main__":
    import uvicorn
    # Untuk Render: PORT diset otomatis lewat environment variable
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
