import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  BookOpen,
  HelpCircle,
  CheckCircle,
  ArrowRight,
  Brain,
  AlertCircle
} from 'lucide-react';
import {
  extractDocumentContent,
  formatFileSize,
  getMimeTypeForFile,
  type ExtractedDocument
} from '../services/pdfService.ts';
import { INITIAL_SUBJECTS } from '../server/data.ts';
import confetti from 'canvas-confetti';
import { apiUrl } from '../utils/api.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenGeneratedTopic?: (topicId: string) => void;
  onLaunchQuizOnPdf?: (subjectId: string, topicId: string) => void;
}

export const PdfStudyCenterModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenGeneratedTopic,
  onLaunchQuizOnPdf
}) => {
  const { user, refreshUser } = useAuth();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedDoc, setExtractedDoc] = useState<ExtractedDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'text' | 'file'>('text');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(INITIAL_SUBJECTS[0].id);

  const [pageCount, setPageCount] = useState<number>(0);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');

  const [generatedResult, setGeneratedResult] = useState<{
    topic: any;
    subject: any;
    questionsAdded: number;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'upload' | 'reader' | 'notes'>('upload');

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const isAcceptedFile = (file: File) => {
    const lower = file.name.toLowerCase();
    return (
      /\.(pdf|docx?|pptx?|txt|md|csv|rtf|png|jpe?g|webp)$/i.test(lower) ||
      file.type === 'application/pdf' ||
      file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
      file.type === 'application/vnd.ms-powerpoint' ||
      file.type.startsWith('image/') ||
      file.type.startsWith('text/')
    );
  };

  const handleFileSelect = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.ppt')) {
      setSelectedFile(null);
      setExtractedDoc(null);
      setExtractedText('');
      setViewMode('upload');
      setError('Please save this as PDF or PPTX and upload again.');
      return;
    }

    if (!isAcceptedFile(file)) {
      setError('Please choose a PDF, PowerPoint (.pptx), Word (.docx/.doc), text (.txt/.md/.rtf/.csv), or image (.png/.jpg/.webp) file.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File size exceeds the 50 MB limit. Please upload a file under 50 MB.');
      return;
    }

    setError(null);
    setSelectedFile(file);
    setGeneratedResult(null);

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setPreviewUrl(blobUrl);

    setIsProcessing(true);
    setProcessingStatus('Reading document contents...');

    try {
      const parsed = await extractDocumentContent(file, { skipBase64OverBytes: 0 });
      const wordCount = parsed.text ? parsed.text.split(/\s+/).filter(Boolean).length : 0;

      if (wordCount === 0 && parsed.fileType !== 'image' && parsed.fileType !== 'pdf') {
        throw new Error('Could not extract readable text from this file.');
      }

      setExtractedDoc(parsed);
      setPageCount(parsed.pageCount);
      setExtractedText(parsed.text);
      setPreviewKind(parsed.fileType === 'image' ? 'file' : 'text');
      const unitLabel =
        parsed.fileType === 'pptx'
          ? parsed.pageCount === 1
            ? 'slide'
            : 'slides'
          : parsed.pageCount === 1
          ? 'page'
          : 'pages';
      setProcessingStatus(
        wordCount > 0
          ? `Prepared ${parsed.pageCount} ${unitLabel} (${wordCount.toLocaleString()} words). Ready to analyze.`
          : 'Scanned PDF or image detected — ready for full Gemini visual reading.'
      );
      setViewMode('reader');
    } catch (err: any) {
      console.error('Error reading file:', err);
      setSelectedFile(null);
      setExtractedDoc(null);
      setExtractedText('');
      setViewMode('upload');
      setError(err?.message || 'Could not extract readable text from this file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateStudyGuide = async () => {
    if (!selectedFile) {
      setError('Please upload a file first.');
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Gemini is reading your PDF directly to USMLE & Nigerian/MDCN MBBS standards...');
    setError(null);

    try {
      let res: Response;
      const resolvedMime = extractedDoc?.mimeType || getMimeTypeForFile(selectedFile);

      // Prefer streaming raw binary upload for real files (zero base64 JSON memory bloat on mobile)
      if (selectedFile.size > 0 && !selectedFile.name.startsWith('SAMPLE_')) {
        res = await fetch(apiUrl('/api/topics/upload-raw'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'x-file-name': encodeURIComponent(selectedFile.name),
            'x-mime-type': resolvedMime,
            'x-user-id': user?.id || '',
            'x-subject-id': selectedSubjectId,
            'x-page-count': String(pageCount || 1)
          },
          body: selectedFile
        });
      } else {
        res = await fetch(apiUrl('/api/topics/upload-pdf'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: selectedFile.name,
            fileSize: formatFileSize(selectedFile.size),
            pdfText: extractedText,
            fileData: extractedDoc?.base64Data,
            mimeType: resolvedMime,
            pageCount: pageCount || 1,
            subjectId: selectedSubjectId,
            userId: user?.id
          })
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 413) {
          throw new Error('This file is too large (max 50 MB). Try splitting it into smaller chapters.');
        }
        throw new Error(data.error || `Failed to process study file (HTTP ${res.status})`);
      }

      const usedGeminiReader =
        data.readerSource === 'gemini-multimodal' || data.readerSource === 'gemini-text';
      if (
        data.extractedText &&
        data.extractedText.trim().length > 0 &&
        (usedGeminiReader || data.extractedText.length > extractedText.length)
      ) {
        setExtractedText(data.extractedText);
      }

      const questionsCount =
        typeof data.questionsAdded === 'number'
          ? data.questionsAdded
          : Array.isArray(data.generatedQuestions)
          ? data.generatedQuestions.length
          : data.topic?.quizQuestionsCount || 0;

      setGeneratedResult({
        topic: data.topic,
        subject: data.subject,
        questionsAdded: questionsCount
      });
      setViewMode('notes');
      await refreshUser();
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch (err: any) {
      console.error('Error generating notes:', err);
      setError(err?.message || 'Error converting file into study notes.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadSamplePdf = (sampleName: string, textSample: string) => {
    const fakeBlob = new Blob([textSample], { type: 'text/plain' });
    const fakeFile = new File([fakeBlob], `SAMPLE_${sampleName}`, { type: 'text/plain' });
    setSelectedFile(fakeFile);
    setExtractedText(textSample);
    setExtractedDoc({
      text: textSample,
      pageCount: 3,
      isImageOrScanned: false,
      fileType: 'text',
      mimeType: 'text/plain',
      sizeBytes: fakeBlob.size
    });
    setPreviewUrl(null);
    setPreviewKind('text');
    setPageCount(3);
    setError(null);
    setViewMode('reader');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#0B1120]/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl h-[92dvh] sm:h-[88vh] bg-[#F8FAFC] dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden text-[#0F172A] dark:text-[#F1F5F9] flex flex-col">
        {/* Top Header Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#213B2E] text-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#1D4ED8] text-[#E6F2EC] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold tracking-tight truncate">
                Study File &amp; Notes Center
              </h3>
              <p className="text-xs text-[#C7D7CD] truncate">
                PDF, Word, Text &amp; Scans · Summaries &amp; Quizzes (+50 XP)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {selectedFile && generatedResult && (
              <div className="flex bg-[#16281F] p-1 rounded-xl text-[11px] sm:text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode('reader')}
                  className={`px-3 min-h-[36px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'reader'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#B5C7BC] hover:text-white'
                  }`}
                >
                  Document
                </button>
                {generatedResult && (
                  <button
                    type="button"
                    onClick={() => setViewMode('notes')}
                    className={`px-3 min-h-[36px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === 'notes'
                        ? 'bg-[#C26D3D] text-white'
                        : 'text-[#B5C7BC] hover:text-white'
                    }`}
                  >
                    Study Notes
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close file study center"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#C7D7CD] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col">
          {error && (
            <div className="mb-4 p-3.5 bg-[#FDF2EE] dark:bg-[#3A221A] text-[#9A3412] dark:text-[#FDBA74] text-xs rounded-2xl border border-[#F2C9B8] dark:border-[#6B3A29] flex items-start gap-2.5 shrink-0">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* VIEW MODE 1: UPLOAD & DROPZONE */}
          {!selectedFile && (
            <div className="max-w-2xl mx-auto w-full my-auto space-y-5">
              <div className="bg-white dark:bg-[#1E293B] rounded-3xl border-2 border-dashed border-[#A3BFA9] dark:border-[#3D5A47] hover:border-[#1D4ED8] p-6 sm:p-10 text-center transition-colors">
                <input
                  type="file"
                  id="pdfUploadInput"
                  accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.md,.csv,.rtf,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,image/*"
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
                <label
                  htmlFor="pdfUploadInput"
                  className="cursor-pointer flex flex-col items-center justify-center gap-3"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Upload Study File or Slide Deck
                    </h4>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                      Tap to pick a PDF, PowerPoint (.pptx), Word (.docx), Text, or Scanned Page (up to 50 MB)
                    </p>
                  </div>
                  <span className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold">
                    Choose File from Device
                  </span>
                </label>
              </div>

              {/* Subject Selection */}
              <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">Target Subject</span>
                  <p className="text-[#475569] dark:text-[#94A3B8] text-[11px]">
                    Where to file the generated summary &amp; questions
                  </p>
                </div>
                <select
                  value={selectedSubjectId}
                  onChange={e => setSelectedSubjectId(e.target.value)}
                  className="min-h-[44px] px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] dark:border-[#394A40] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] font-medium"
                >
                  {INITIAL_SUBJECTS.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Sample Handouts */}
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] block">
                  Or try with sample preclinical handouts
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleLoadSamplePdf(
                        'Cardiovascular_Hemodynamics.txt',
                        `CARDIOVASCULAR PHYSIOLOGY & HEMODYNAMICS HANDOUT
Section 1: The Cardiac Cycle & Pressure-Volume Loops
Left ventricular pressure rises dramatically during isovolumetric contraction (mitral valve closure to aortic valve opening).
Preload is determined by end-diastolic volume (EDV) and venous return. Afterload is systemic vascular resistance (SVR) and mean arterial pressure.
Contractility (inotropy) shifts the end-systolic pressure-volume relationship (ESPVR) upward and to the left.
Section 2: High-Yield Board Takeaways
- Mitral stenosis produces an opening snap followed by a mid-diastolic rumbling murmur best heard in the left lateral decubitus position.
- Aortic stenosis causes a crescendo-decrescendo systolic murmur radiating to carotids with pulsus parvus et tardus.
- S3 heart sound represents volume overload and rapid ventricular filling in heart failure; S4 represents non-compliant stiff ventricle.`
                      )
                    }
                    className="p-3.5 min-h-[56px] bg-white dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A2C] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Cardiovascular Hemodynamics
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      PV-Loops · Murmurs · S3/S4
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleLoadSamplePdf(
                        'Brachial_Plexus_Clinical_Atlas.txt',
                        `NEUROANATOMY & CLINICAL BRACHIAL PLEXUS
Section 1: Organization & Roots
Formed by anterior ventral rami of C5, C6, C7, C8, and T1.
Erb-Duchenne Palsy involves upper trunk traction (C5-C6 roots) resulting in waiter's tip position: adducted shoulder, internally rotated arm, extended elbow, pronated forearm.
Klumpke Palsy involves lower trunk traction (C8-T1 roots) causing total claw hand deformity and ipsilateral Horner syndrome.
Section 2: Fractures & Peripheral Nerve Lesions
- Surgical neck of humerus: Axillary nerve (deltoid paralysis, loss of shoulder abduction beyond 15 degrees).
- Midshaft humerus fracture: Radial nerve in spiral groove (wrist drop, intact triceps).
- Supracondylar humerus fracture: Median nerve and brachial artery injury.`
                      )
                    }
                    className="p-3.5 min-h-[56px] bg-white dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A2C] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Brachial Plexus Atlas
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      Erb Palsy · Klumpke · Fractures
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleLoadSamplePdf(
                        'Renal_Countercurrent_Pharmacology.txt',
                        `RENAL PHYSIOLOGY & DIURETIC TARGETS
Section 1: Nephron Countercurrent Mechanism
The Thick Ascending Limb (TAL) of the Loop of Henle is water-impermeable and reabsorbs Na+, K+, and 2Cl- via NKCC2 cotransporters.
This generates the corticomedullary hyperosmotic gradient necessary for ADH-mediated water reabsorption in the collecting duct.
Section 2: Pharmacological Diuretic Targets
- Carbonic Anhydrase Inhibitors (Acetazolamide) in PCT.
- Loop Diuretics (Furosemide) inhibit NKCC2 in TAL; risk hypokalemia, hypocalcemia, and ototoxicity.
- Thiazides (Hydrochlorothiazide) inhibit NCCT in DCT; cause hypercalcemia.
- K+-Sparing (Spironolactone, ENaC blockers) in cortical collecting duct.`
                      )
                    }
                    className="p-3.5 min-h-[56px] bg-white dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A2C] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Renal &amp; Diuretics Review
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      Loop of Henle · Pharmacology
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW MODE 2: DOCUMENT PREVIEW & AI SYNTHESIS */}
          {selectedFile && viewMode === 'reader' && (
            <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
              {/* Document Preview */}
              <div className="flex-1 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] flex flex-col overflow-hidden min-h-[300px]">
                <div className="px-4 py-2.5 bg-[#EFF6FF] dark:bg-[#161E19] border-b border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                    <span className="text-xs font-bold truncate">{selectedFile.name}</span>
                    <span className="text-[11px] text-[#475569] dark:text-[#94A3B8] shrink-0">
                      · {pageCount || 1}p
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {previewUrl && (
                      <div className="flex bg-[#E2E8F0] dark:bg-[#1E293B] p-0.5 rounded-lg text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setPreviewKind('text')}
                          className={`px-2.5 py-1 rounded-md cursor-pointer ${
                            previewKind === 'text'
                              ? 'bg-white dark:bg-[#1D4ED8] text-[#0F172A] dark:text-white'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          Text
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewKind('file')}
                          className={`px-2.5 py-1 rounded-md cursor-pointer ${
                            previewKind === 'file'
                              ? 'bg-white dark:bg-[#1D4ED8] text-[#0F172A] dark:text-white'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          Original
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setExtractedDoc(null);
                        setPreviewUrl(null);
                        setExtractedText('');
                        setViewMode('upload');
                      }}
                      className="min-h-[36px] px-2.5 text-xs text-[#9A3412] dark:text-[#FDBA74] font-semibold cursor-pointer hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-auto p-4 bg-[#F8FAFC] dark:bg-[#0B1120]">
                  {previewKind === 'file' && previewUrl ? (
                    extractedDoc?.fileType === 'image' ? (
                      <div className="flex items-center justify-center h-full">
                        <img
                          src={previewUrl}
                          alt={selectedFile.name}
                          className="max-w-full max-h-[60vh] rounded-xl object-contain"
                        />
                      </div>
                    ) : (
                      <div className="space-y-3 h-full flex flex-col">
                        <object
                          data={previewUrl}
                          type={extractedDoc?.mimeType || 'application/pdf'}
                          className="w-full flex-1 min-h-[320px] rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white"
                        >
                          <div className="p-6 text-center space-y-3">
                            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                              Your mobile browser cannot preview this PDF inline, but AI can read every page directly.
                            </p>
                            <button
                              type="button"
                              onClick={() => setPreviewKind('text')}
                              className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                            >
                              Switch to Extracted Text View
                            </button>
                          </div>
                        </object>
                      </div>
                    )
                  ) : (
                    <div className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E7ECE8] whitespace-pre-wrap leading-relaxed font-serif">
                      {extractedText || (
                        <div className="py-10 text-center space-y-2 text-[#475569] dark:text-[#94A3B8]">
                          <p className="font-sans font-semibold text-sm text-[#0F172A] dark:text-[#F1F5F9]">
                            Scanned Document or Image Ready
                          </p>
                          <p className="font-sans text-xs max-w-md mx-auto">
                            Tap &ldquo;Generate Study Module + Quizzes&rdquo; so Gemini visually reads every page and transcribes your notes automatically.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Synthesis Controls */}
              <div className="w-full lg:w-80 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 flex flex-col justify-between shrink-0 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#1D4ED8] dark:text-[#60A5FA]">
                    <Brain className="w-5 h-5" />
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-[#F1F5F9]">
                      AI File Reading &amp; Extraction
                    </h4>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {processingStatus || 'Gemini reads your PDF directly to build textbook-grade notes & quizzes.'}
                  </p>
                  <ul className="text-xs text-[#3C4840] dark:text-[#CBD5CE] space-y-1.5">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                      <span>Direct Gemini PDF &amp; slide reading</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                      <span>USMLE Step 1/2 CK textbook depth</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                      <span>Nigerian / MDCN MBBS viva &amp; MCQ style</span>
                    </li>
                  </ul>

                  <div className="pt-2">
                    <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                      Save Into Subject
                    </label>
                    <select
                      value={selectedSubjectId}
                      onChange={e => setSelectedSubjectId(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] dark:border-[#394A40] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                      {INITIAL_SUBJECTS.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
                  <button
                    type="button"
                    onClick={handleGenerateStudyGuide}
                    disabled={isProcessing}
                    className="w-full min-h-[48px] py-3 px-4 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Reading &amp; Synthesizing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Study Module + Quizzes</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-[#475569] dark:text-[#94A3B8]">
                    Awards +50 XP upon completion
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW MODE 3: GENERATED NOTES */}
          {generatedResult && viewMode === 'notes' && (
            <div className="max-w-3xl mx-auto w-full space-y-5 animate-fadeIn">
              <div className="bg-[#1D4ED8] text-white p-6 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-[#DBEAFE] text-xs font-semibold">
                  <CheckCircle className="w-4 h-4" />
                  <span>Study Guide Ready · +50 XP Awarded</span>
                </div>
                <h3 className="text-xl font-bold">{generatedResult.topic.title}</h3>
                <p className="text-xs sm:text-sm text-[#E9F5EC] leading-relaxed">
                  {generatedResult.topic.summary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center">
                  <div className="text-xl font-bold tabular-nums text-[#1D4ED8] dark:text-[#60A5FA]">
                    {generatedResult.topic.keyConcepts?.length || 0}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5">
                    Key Concepts
                  </div>
                </div>
                <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center">
                  <div className="text-xl font-bold tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                    {generatedResult.questionsAdded}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5">
                    Questions Created
                  </div>
                </div>
                <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center">
                  <div className="text-xl font-bold tabular-nums text-[#8C4A27] dark:text-[#FDBA74]">
                    {generatedResult.topic.mnemonics?.length || 0}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5">
                    Mnemonics
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGeneratedTopic?.(generatedResult.topic.id);
                  }}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#0F172A] dark:bg-[#EFF6FF] text-white dark:text-[#0F172A] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Notes in Curriculum</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchQuizOnPdf?.(generatedResult.subject.id, generatedResult.topic.id);
                  }}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Launch Practice Quiz ({generatedResult.questionsAdded} Qs)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
