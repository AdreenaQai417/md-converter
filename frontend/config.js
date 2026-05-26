/* ============================================
   MD Converter — Configuration
   ============================================
   
   EDIT FILE INI untuk mengubah URL backend.
   
   - Saat development di laptop: pakai http://localhost:8000
   - Saat production: ganti dengan URL Render Anda
     Contoh: https://md-converter-api.onrender.com
*/

const CONFIG = {
    // ⬇️ GANTI URL INI dengan URL backend Render Anda setelah deploy
    API_URL: 'https://md-converter-api.onrender.com',
    
    // Untuk testing lokal, comment baris di atas dan uncomment baris di bawah:
    // API_URL: 'http://localhost:8000',
    
    // Pesan loading kustom (opsional)
    LOADING_MESSAGE: 'Mengkonversi file...',
    
    // Pesan saat backend "tidur" (Render free tier)
    COLD_START_MESSAGE: 'Membangunkan server (sekitar 30-60 detik untuk pertama kali)...'
};
