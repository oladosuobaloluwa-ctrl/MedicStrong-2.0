import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore - Vite bundles the worker cleanly as an asset URL
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedDocument {
  text: string;
  pageCount: number;
  isImageOrScanned: boolean;
  fileType: 'pdf' | 'docx' | 'pptx' | 'text' | 'image';
  mimeType: string;
  sizeBytes: number;
  base64Data?: string;
  extractionWarning?: string;
}

export const ACCEPTED_FILE_INPUT_ATTR =
  '.pdf,.pptx,.docx,.txt,.md,.csv,.jpg,.jpeg,.png,.webp,.heic,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,text/csv,image/jpeg,image/png,image/webp,image/heic';

const ACCEPTED_EXTENSIONS = new Set([
  'pdf',
  'pptx',
  'docx',
  'txt',
  'md',
  'csv',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'heic'
]);

const ACCEPTED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif'
]);

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic']);

export function getFileExtension(fileName: string): string {
  const lower = (fileName || '').trim().toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === lower.length - 1) return '';
  return lower.slice(dotIdx + 1);
}

export function getMimeTypeForFile(file: File): string {
  const ext = getFileExtension(file.name);
  if (ext === 'heic') return 'image/heic';
  if (ext === 'heif') return 'image/heif';
  if (file.type && file.type !== 'application/octet-stream') return file.type.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'docx') {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (ext === 'doc') return 'application/msword';
  if (ext === 'pptx') {
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  }
  if (ext === 'ppt') return 'application/vnd.ms-powerpoint';
  if (ext === 'md') return 'text/markdown';
  if (ext === 'csv') return 'text/csv';
  return 'text/plain';
}

export function isImageFile(file: File): boolean {
  const ext = getFileExtension(file.name);
  if (IMAGE_EXTENSIONS.has(ext)) return true;
  const mime = (file.type || '').toLowerCase();
  return (
    mime === 'image/jpeg' ||
    mime === 'image/jpg' ||
    mime === 'image/png' ||
    mime === 'image/webp' ||
    mime === 'image/heic' ||
    mime === 'image/heif'
  );
}

export function getUnsupportedFileMessage(file: File): string | null {
  const ext = getFileExtension(file.name);
  const mime = (file.type || '').trim().toLowerCase();

  if (ext === 'ppt' || mime === 'application/vnd.ms-powerpoint') {
    return 'Please save this as PDF or PPTX and upload again.';
  }
  if (ext === 'doc' || mime === 'application/msword') {
    return 'Please save this as PDF or DOCX and upload again.';
  }
  if (
    ext === 'rtf' ||
    ext === 'odt' ||
    ext === 'pages' ||
    ext === 'wpd' ||
    mime === 'application/rtf' ||
    mime === 'text/rtf'
  ) {
    return 'Please save this as PDF or DOCX and upload again.';
  }
  if (ext === 'key' || ext === 'odp') {
    return 'Please save this as PDF or PPTX and upload again.';
  }
  if (ext === 'xls' || ext === 'xlsx' || ext === 'ods' || ext === 'numbers' || ext === 'tsv') {
    return 'Please save this as CSV or PDF and upload again.';
  }
  if (
    ext === 'gif' ||
    ext === 'bmp' ||
    ext === 'tif' ||
    ext === 'tiff' ||
    ext === 'svg' ||
    ext === 'avif'
  ) {
    return 'Please save this photo as JPG, PNG, WEBP, or PDF and upload again.';
  }
  if (ext === 'html' || ext === 'htm' || ext === 'xml' || ext === 'json') {
    return 'Please save this as TXT, MD, or PDF and upload again.';
  }

  if (ext) {
    if (!ACCEPTED_EXTENSIONS.has(ext)) {
      return 'Unsupported file format. Please save this as PDF, PPTX, DOCX, TXT, MD, or CSV (or upload JPG, PNG, WEBP, or HEIC photos) and upload again.';
    }
    return null;
  }

  if (mime && mime !== 'application/octet-stream' && !ACCEPTED_MIME_TYPES.has(mime)) {
    return 'Unsupported file format. Please save this as PDF, PPTX, DOCX, TXT, MD, or CSV (or upload JPG, PNG, WEBP, or HEIC photos) and upload again.';
  }

  if (!ext && !mime) {
    return 'Unsupported file format. Please save this as PDF, PPTX, DOCX, TXT, MD, or CSV (or upload JPG, PNG, WEBP, or HEIC photos) and upload again.';
  }

  return null;
}

export function sanitizeFriendlyFileError(
  rawMsg: string | undefined | null,
  fallback = 'We could not finish processing this file right now. Please try again or upload a clearer copy.'
): string {
  const msg = String(rawMsg || '').trim();
  if (!msg) return fallback;
  if (
    /unexpected token|unterminated|syntaxerror|unreadable json|json\.parse|is not valid json|unexpected end/i.test(
      msg
    )
  ) {
    return 'We could not finish organizing the study notes from this file cleanly. Please try again, or upload a smaller section or fewer photos at once.';
  }
  return msg;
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

function decodeXmlEntities(xmlText: string): string {
  return xmlText
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
}

export async function extractTextFromDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docXml = await zip.file('word/document.xml')?.async('string');
  if (!docXml) {
    throw new Error('Could not read the text inside this DOCX file. Please save as PDF or DOCX and upload again.');
  }

  const withBreaks = docXml
    .replace(/<\/w:p>/g, '\n\n')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<w:tab[^>]*\/>/g, '\t')
    .replace(/<[^>]+>/g, '');

  return decodeXmlEntities(withBreaks)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractDrawingMlText(xml: string, excludeSlideNumField = false): string {
  const cleanedXml = excludeSlideNumField
    ? xml.replace(/<a:fld[^>]*type="slidenum"[^>]*>[\s\S]*?<\/a:fld>/gi, '')
    : xml;
  const withBreaks = cleanedXml
    .replace(/<\/a:p>/g, '\n')
    .replace(/<a:br[^>]*\/>/g, '\n')
    .replace(/<a:tab[^>]*\/>/g, '\t')
    .replace(/<\/a:tc>/g, ' | ')
    .replace(/<[^>]+>/g, '');
  return decodeXmlEntities(withBreaks)
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractTextFromPptx(
  file: File
): Promise<{ text: string; slideCount: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  const slideEntries = Object.keys(zip.files)
    .map(name => {
      const match = /^ppt\/slides\/slide(\d+)\.xml$/i.exec(name);
      return match ? { name, slideNum: Number(match[1]) } : null;
    })
    .filter((entry): entry is { name: string; slideNum: number } => Boolean(entry))
    .sort((a, b) => a.slideNum - b.slideNum);

  if (slideEntries.length === 0) {
    throw new Error('No slides were found inside this PPTX presentation.');
  }

  const slideSections: string[] = [];
  for (const entry of slideEntries) {
    const slideXml = await zip.file(entry.name)?.async('string');
    const slideText = slideXml ? extractDrawingMlText(slideXml) : '';
    const notesXml = await zip
      .file(`ppt/notesSlides/notesSlide${entry.slideNum}.xml`)
      ?.async('string');
    const notesText = notesXml ? extractDrawingMlText(notesXml, true) : '';

    if (slideText || notesText) {
      const parts = [`--- Slide ${entry.slideNum} ---`];
      if (slideText) parts.push(slideText);
      if (notesText) parts.push(`[Speaker Notes]\n${notesText}`);
      slideSections.push(parts.join('\n'));
    }
  }

  const combined = slideSections.join('\n\n').trim();
  if (!combined) {
    throw new Error(
      'Could not extract any text from the slides in this PPTX file. If the slides contain only images, please save as PDF and upload again.'
    );
  }

  return { text: combined, slideCount: slideEntries.length };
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
        ? 'Sparse or scanned PDF text detected — sending full file for Gemini visual reading.'
        : totalPages > maxPages
        ? `Quick preview extracted first ${maxPages} of ${totalPages} pages; sending full file to server.`
        : undefined;

    return { text: trimmed, pageCount: totalPages, warning };
  } catch (err: any) {
    console.warn('[PDF Extract] Browser PDF.js extraction error (server & Gemini will read directly):', err?.message || err);
    return {
      text: '',
      pageCount: 1,
      warning: 'Sending PDF directly for Gemini reading.'
    };
  }
}

export async function extractDocumentContent(
  file: File,
  options?: { skipBase64OverBytes?: number }
): Promise<ExtractedDocument> {
  const unsupportedMsg = getUnsupportedFileMessage(file);
  if (unsupportedMsg) {
    throw new Error(unsupportedMsg);
  }

  const ext = getFileExtension(file.name);
  const mimeType = getMimeTypeForFile(file);
  const skipBase64OverBytes = options?.skipBase64OverBytes ?? 6 * 1024 * 1024;
  const shouldEncodeBase64 = file.size <= skipBase64OverBytes;

  if (isImageFile(file)) {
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

  if (ext === 'pdf' || mimeType === 'application/pdf') {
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

  if (
    ext === 'pptx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    const [pptxRes, base64Data] = await Promise.all([
      extractTextFromPptx(file),
      shouldEncodeBase64 ? fileToBase64(file).catch(() => undefined) : Promise.resolve(undefined)
    ]);
    return {
      text: pptxRes.text,
      pageCount: pptxRes.slideCount,
      isImageOrScanned: false,
      fileType: 'pptx',
      mimeType,
      sizeBytes: file.size,
      base64Data
    };
  }

  if (
    ext === 'docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const [docxText, base64Data] = await Promise.all([
      extractTextFromDocx(file),
      shouldEncodeBase64 ? fileToBase64(file).catch(() => undefined) : Promise.resolve(undefined)
    ]);
    if (!docxText.trim()) {
      throw new Error('Could not extract readable text from this DOCX file. If it contains only images, please save as PDF and upload again.');
    }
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

  // Plain text / Markdown / CSV
  const text = (await file.text()).trim();
  if (!text) {
    throw new Error('Could not extract readable text from this file.');
  }
  return {
    text,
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
