import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore - Vite bundles the worker cleanly as an asset URL
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedDocument {
  text: string;
  pageCount: number;
  isImageOrScanned: boolean;
  fileType: 'pdf' | 'docx' | 'text' | 'image';
  mimeType: string;
  sizeBytes: number;
  base64Data?: string;
  extractionWarning?: string;
}

export function getMimeTypeForFile(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.md')) return 'text/markdown';
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.rtf')) return 'application/rtf';
  return 'text/plain';
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Failed to read file into base64'));
    reader.readAsDataURL(file);
  });
}

function stripRtf(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\{\*?\\[^}]+\}/g, '')
    .replace(/\\[a-z]+\d*\s?/gi, '')
    .replace(/[{}]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractTextFromDocx(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    const docXml = await zip.file('word/document.xml')?.async('string');
    if (!docXml) {
      throw new Error('Missing word/document.xml inside DOCX archive');
    }

    const withBreaks = docXml
      .replace(/<\/w:p>/g, '\n\n')
      .replace(/<w:br[^>]*\/>/g, '\n')
      .replace(/<w:tab[^>]*\/>/g, '\t')
      .replace(/<[^>]+>/g, '');

    return withBreaks
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } catch (err) {
    console.warn('[DOCX Extract] JSZip extraction failed:', err);
    return '';
  }
}

export async function extractTextFromPdf(
  file: File
): Promise<{ text: string; pageCount: number; warning?: string }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages || 1;
    let fullText = '';

    const maxPages = Math.min(totalPages, 100);
    const startMs = Date.now();

    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      if (Date.now() - startMs > 15000 && pageNum > 5) {
        break;
      }
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (pageText) {
        fullText += `--- Page ${pageNum} ---\n${pageText}\n\n`;
      }
    }

    const trimmed = fullText.trim();
    const warning =
      trimmed.length < 100
        ? 'Sparse or scanned PDF text detected — sending full file for server & Gemini reading.'
        : totalPages > maxPages
        ? `Quick preview extracted first ${maxPages} of ${totalPages} pages; sending full file to server.`
        : undefined;

    return { text: trimmed, pageCount: totalPages, warning };
  } catch (err: any) {
    console.warn('[PDF Extract] Browser PDF.js extraction error (server parser will handle):', err?.message || err);
    return {
      text: '',
      pageCount: 1,
      warning: 'Using server-side PDF & Gemini reading for reliable parsing.'
    };
  }
}

export async function extractDocumentContent(
  file: File,
  options?: { skipBase64OverBytes?: number }
): Promise<ExtractedDocument> {
  const lower = file.name.toLowerCase();
  const mimeType = getMimeTypeForFile(file);
  const skipBase64OverBytes = options?.skipBase64OverBytes ?? 6 * 1024 * 1024;
  const shouldEncodeBase64 = file.size <= skipBase64OverBytes;

  if (mimeType.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower)) {
    const base64Data = shouldEncodeBase64 ? await fileToBase64(file) : undefined;
    return {
      text: '',
      pageCount: 1,
      isImageOrScanned: true,
      fileType: 'image',
      mimeType,
      sizeBytes: file.size,
      base64Data
    };
  }

  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
    const [pdfRes, base64Data] = await Promise.all([
      extractTextFromPdf(file),
      shouldEncodeBase64 ? fileToBase64(file).catch(() => undefined) : Promise.resolve(undefined)
    ]);
    return {
      text: pdfRes.text,
      pageCount: pdfRes.pageCount,
      isImageOrScanned: pdfRes.text.length < 150,
      fileType: 'pdf',
      mimeType: 'application/pdf',
      sizeBytes: file.size,
      base64Data,
      extractionWarning: pdfRes.warning
    };
  }

  if (lower.endsWith('.docx')) {
    const [docxText, base64Data] = await Promise.all([
      extractTextFromDocx(file),
      shouldEncodeBase64 ? fileToBase64(file).catch(() => undefined) : Promise.resolve(undefined)
    ]);
    return {
      text: docxText,
      pageCount: Math.max(1, Math.ceil(docxText.length / 2000)),
      isImageOrScanned: false,
      fileType: 'docx',
      mimeType,
      sizeBytes: file.size,
      base64Data
    };
  }

  if (lower.endsWith('.doc')) {
    const base64Data = shouldEncodeBase64 ? await fileToBase64(file).catch(() => undefined) : undefined;
    return {
      text: '',
      pageCount: 1,
      isImageOrScanned: false,
      fileType: 'docx',
      mimeType,
      sizeBytes: file.size,
      base64Data,
      extractionWarning: 'Legacy .doc file will be parsed on the server.'
    };
  }

  // Plain text / Markdown / CSV / RTF
  let text = await file.text();
  if (lower.endsWith('.rtf')) {
    text = stripRtf(text);
  }
  return {
    text: text.trim(),
    pageCount: Math.max(1, Math.ceil(text.length / 2200)),
    isImageOrScanned: false,
    fileType: 'text',
    mimeType,
    sizeBytes: file.size
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
