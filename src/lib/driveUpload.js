// Upload file ke Google Drive lewat endpoint backend.
// Kontrak endpoint: POST multipart/form-data (field "file") -> JSON { id, name, webViewLink }

export const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || '/api/upload';
export const MAX_SIZE_MB = 10;
export const ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const ALLOWED_EXT = ACCEPT.split(',').map((e) => e.slice(1));

const isMock = () => import.meta.env.VITE_UPLOAD_MOCK === 'true';

/** Mengembalikan pesan error, atau '' bila file valid. */
export function validateFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) return `Format .${ext} tidak didukung. Gunakan PDF, DOC, DOCX, JPG, atau PNG.`;
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return `Ukuran file melebihi ${MAX_SIZE_MB} MB.`;
  if (file.size === 0) return 'File kosong.';
  return '';
}

function mockUpload(file, { onProgress, signal }) {
  return new Promise((resolve, reject) => {
    let p = 0;
    const timer = setInterval(() => {
      p += 25;
      onProgress?.(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(timer);
        resolve({ id: `mock-${Date.now()}`, name: file.name, webViewLink: 'https://drive.google.com/' });
      }
    }, 250);
    signal?.addEventListener('abort', () => {
      clearInterval(timer);
      reject(new DOMException('Dibatalkan', 'AbortError'));
    });
  });
}

/** Upload satu file. Resolve: { id, name, webViewLink }. */
export function uploadToDrive(file, { onProgress, signal, meta = {} } = {}) {
  if (isMock()) return mockUpload(file, { onProgress, signal });

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', UPLOAD_URL);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(`Upload gagal (status ${xhr.status}).`));
      try {
        resolve(JSON.parse(xhr.responseText));
      } catch {
        reject(new Error('Respons server tidak valid.'));
      }
    };
    xhr.onerror = () => reject(new Error('Tidak bisa terhubung ke server upload.'));
    signal?.addEventListener('abort', () => {
      xhr.abort();
      reject(new DOMException('Dibatalkan', 'AbortError'));
    });

    const body = new FormData();
    body.append('file', file);
    for (const [k, v] of Object.entries(meta)) body.append(k, v);
    xhr.send(body);
  });
}