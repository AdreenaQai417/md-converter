/* ============================================
   MD Converter — Frontend Logic (Production)
   ============================================ */

// URL backend diambil dari config.js
const API_URL = CONFIG.API_URL;

// Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const status = document.getElementById('status');
const statusText = document.getElementById('statusText');
const result = document.getElementById('result');
const resultFilename = document.getElementById('resultFilename');
const resultMeta = document.getElementById('resultMeta');
const previewPane = document.getElementById('previewPane');
const rawPane = document.getElementById('rawPane').querySelector('code');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const errorBox = document.getElementById('error');
const errorText = document.getElementById('errorText');
const tabs = document.querySelectorAll('.tab');

let currentMarkdown = '';
let currentFilename = 'file.md';
let backendIsWarm = false;

// ===== Wake up backend di awal (preload untuk hindari cold start saat user upload) =====
async function wakeUpBackend() {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);
        
        const response = await fetch(`${API_URL}/health`, {
            method: 'GET',
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
            backendIsWarm = true;
            console.log('✓ Backend siap');
        }
    } catch (err) {
        console.warn('Backend belum bisa dihubungi:', err.message);
    }
}

// Wake up saat halaman dibuka
window.addEventListener('load', wakeUpBackend);

// ===== Event Listeners =====
dropzone.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') {
        fileInput.click();
    }
});

browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

// Drag & drop
['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragging');
    });
});

['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragging');
    });
});

dropzone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

// Prevent global drag/drop
['dragover', 'drop'].forEach(eventName => {
    document.addEventListener(eventName, (e) => e.preventDefault());
});

// Tabs
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.querySelectorAll('.pane').forEach(p => p.classList.remove('active'));
        document.getElementById(target === 'preview' ? 'previewPane' : 'rawPane').classList.add('active');
    });
});

// Buttons
copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(currentMarkdown);
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span class="btn-icon">✓</span> Tersalin';
        setTimeout(() => { copyBtn.innerHTML = originalText; }, 2000);
    } catch (err) {
        showError('Gagal menyalin ke clipboard');
    }
});

downloadBtn.addEventListener('click', () => {
    const blob = new Blob([currentMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

resetBtn.addEventListener('click', reset);

// ===== Core Functions =====
async function handleFile(file) {
    hideAll();
    
    // Tampilkan pesan beda jika backend mungkin tidur
    const message = backendIsWarm 
        ? `Mengkonversi ${file.name}...`
        : CONFIG.COLD_START_MESSAGE;
    
    showStatus(message);

    const formData = new FormData();
    formData.append('file', file);

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 menit max
        
        const response = await fetch(`${API_URL}/convert`, {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Konversi gagal');
        }

        backendIsWarm = true;
        showResult(data);
    } catch (err) {
        if (err.name === 'AbortError') {
            showError('Permintaan timeout. Coba lagi atau gunakan file yang lebih kecil.');
        } else if (err.message.includes('Failed to fetch')) {
            showError('Tidak bisa terhubung ke server. Backend mungkin sedang tidur, coba refresh halaman dan tunggu 30 detik.');
        } else {
            showError(err.message || 'Terjadi kesalahan saat konversi.');
        }
    }
}

function showStatus(text) {
    statusText.textContent = text;
    status.classList.remove('hidden');
}

function showResult(data) {
    hideAll();
    currentMarkdown = data.markdown;
    currentFilename = data.output_filename;
    
    resultFilename.textContent = data.output_filename;
    resultMeta.textContent = `${data.char_count.toLocaleString()} karakter · ${(data.size_bytes / 1024).toFixed(1)} KB`;
    
    // Raw view
    rawPane.textContent = data.markdown;
    
    // Preview view (simple markdown to HTML conversion)
    previewPane.innerHTML = simpleMarkdownToHtml(data.markdown);
    
    result.classList.remove('hidden');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(message) {
    hideAll();
    errorText.textContent = message;
    errorBox.classList.remove('hidden');
}

function hideAll() {
    status.classList.add('hidden');
    result.classList.add('hidden');
    errorBox.classList.add('hidden');
}

function reset() {
    hideAll();
    fileInput.value = '';
    currentMarkdown = '';
    currentFilename = 'file.md';
    dropzone.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ===== Simple Markdown → HTML =====
function simpleMarkdownToHtml(md) {
    let html = md;
    
    // Escape HTML
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    
    // Headers
    html = html.replace(/^###### (.+)$/gm, '<h6>$1</h6>');
    html = html.replace(/^##### (.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    
    // Bold & italic
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Links
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    // Blockquotes
    html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');
    
    // Lists
    html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);
    
    // Tables (basic)
    html = html.replace(/^\|(.+)\|$/gm, (match, content) => {
        const cells = content.split('|').map(c => `<td>${c.trim()}</td>`).join('');
        return `<tr>${cells}</tr>`;
    });
    html = html.replace(/(<tr>.*<\/tr>\n?)+/g, (match) => `<table>${match}</table>`);
    
    // Paragraphs
    html = html.split(/\n\n+/).map(block => {
        block = block.trim();
        if (!block) return '';
        if (block.match(/^<(h[1-6]|ul|ol|pre|blockquote|table|div)/)) return block;
        return `<p>${block.replace(/\n/g, '<br>')}</p>`;
    }).join('\n');
    
    return html;
}
