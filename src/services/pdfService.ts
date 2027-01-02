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
  if (lower.endsWith('.pptx')) {
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  }
  if (lower.endsWith('.ppt')) return 'application/vnd.ms-powerpoint';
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

  if (lower.endsWith('.ppt')) {
    throw new Error('Please save this as PDF or PPTX and upload again.');
  }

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

  if (
    lower.endsWith('.pptx') ||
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

  if (lower.endsWith('.docx')) {
    const [docxText, base64Data] = await Promise.all([
      extractTextFromDocx(file),
      shouldEncodeBase64 ? fileToBase64(file).catch(() => undefined) : Promise.resolve(undefined)
    ]);
    if (!docxText.trim()) {
      throw new Error('Could not extract readable text from this DOCX file.');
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
  const trimmedText = text.trim();
  if (!trimmedText) {
    throw new Error('Could not extract readable text from this file.');
  }
  return {
    text: trimmedText,
    pageCount: Math.max(1, Math.ceil(trimmedText.length / 2200)),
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
