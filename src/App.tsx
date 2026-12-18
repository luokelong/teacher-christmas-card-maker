import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { THEME_OPTIONS } from './components/cardThemes';
import { TeacherCardCanvas, type TeacherCardData } from './components/TeacherCardCanvas';
import type { HostContext, HostTier, PaperSize, ThemeId, ToastNotice } from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface CardFormState extends TeacherCardData, Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'teacher-christmas-card-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const FIELD_LIMITS = {
  headerTop: 20,
  ribbonText: 28,
  highlightWord: 16,
  recipientLine: 20,
  greetingLine: 26,
  studentName: 36,
  box1Prompt: 56,
  box1Note: 110,
  box2Prompt: 48,
  box2Note: 100,
  box3Prompt: 40,
  box3Note: 60,
  box4Prompt: 52,
  box4Note: 100,
} as const;

const DEFAULT_FORM_STATE: CardFormState = {
  headerTop: 'THANK YOU',
  ribbonText: 'FOR BEING AN',
  highlightWord: 'AWESOME',
  recipientLine: 'TEACHER',
  greetingLine: 'MERRY CHRISTMAS!',
  studentName: '',
  box1Prompt: 'YOU ARE THE BEST TEACHER BECAUSE...',
  box1Note: '',
  box2Prompt: 'YOU HELPED ME LEARN...',
  box2Note: '',
  box3Prompt: 'MY PICTURE FOR YOU:',
  box3Note: '',
  box4Prompt: 'MY FAVORITE THING ABOUT YOU IS...',
  box4Note: '',
  showWritingLines: false,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const SAMPLE_FILL_NOTES: Pick<
  CardFormState,
  'box1Note' | 'box2Note' | 'box3Note' | 'box4Note' | 'studentName'
> = {
  box1Note: 'You always make our classroom fun and help everyone feel welcome.',
  box2Note: 'Multiplication, fractions, and how to write creative stories!',
  box3Note: 'Us decorating the classroom tree!',
  box4Note: 'Your funny character voices during afternoon story time.',
  studentName: 'Maya L.',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeString(raw: unknown, fallback: string, maxLength: number): string {
  return typeof raw === 'string' ? raw.slice(0, maxLength) : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: CardFormState
): CardFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    headerTop: sanitizeString(raw.headerTop, defaults.headerTop, FIELD_LIMITS.headerTop),
    ribbonText: sanitizeString(raw.ribbonText, defaults.ribbonText, FIELD_LIMITS.ribbonText),
    highlightWord: sanitizeString(
      raw.highlightWord,
      defaults.highlightWord,
      FIELD_LIMITS.highlightWord
    ),
    recipientLine: sanitizeString(
      raw.recipientLine,
      defaults.recipientLine,
      FIELD_LIMITS.recipientLine
    ),
    greetingLine: sanitizeString(
      raw.greetingLine,
      defaults.greetingLine,
      FIELD_LIMITS.greetingLine
    ),
    studentName: sanitizeString(
      raw.studentName,
      defaults.studentName,
      FIELD_LIMITS.studentName
    ),
    box1Prompt: sanitizeString(raw.box1Prompt, defaults.box1Prompt, FIELD_LIMITS.box1Prompt),
    box1Note: sanitizeString(raw.box1Note, defaults.box1Note, FIELD_LIMITS.box1Note),
    box2Prompt: sanitizeString(raw.box2Prompt, defaults.box2Prompt, FIELD_LIMITS.box2Prompt),
    box2Note: sanitizeString(raw.box2Note, defaults.box2Note, FIELD_LIMITS.box2Note),
    box3Prompt: sanitizeString(raw.box3Prompt, defaults.box3Prompt, FIELD_LIMITS.box3Prompt),
    box3Note: sanitizeString(raw.box3Note, defaults.box3Note, FIELD_LIMITS.box3Note),
    box4Prompt: sanitizeString(raw.box4Prompt, defaults.box4Prompt, FIELD_LIMITS.box4Prompt),
    box4Note: sanitizeString(raw.box4Note, defaults.box4Note, FIELD_LIMITS.box4Note),
    showWritingLines:
      typeof raw.showWritingLines === 'boolean'
        ? raw.showWritingLines
        : defaults.showWritingLines,
    paperSize,
    themeId,
  };
}

function toSafeFilename(recipientLine: string, studentName: string): string {
  const customRecipient = recipientLine.trim().toLowerCase();
  const customStudent = studentName.trim().toLowerCase();
  const parts: string[] = [];

  if (customRecipient && customRecipient !== 'teacher') {
    parts.push(customRecipient);
  }
  if (customStudent) {
    parts.push(`from-${customStudent}`);
  }

  if (parts.length === 0) {
    return `${TOOL_SLUG}.pdf`;
  }

  const suffix = parts
    .join('-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

  return suffix ? `teacher-christmas-card-${suffix}.pdf` : `${TOOL_SLUG}.pdf`;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

const TEXTAREA_CLASS =
  'w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-none leading-snug';

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { paperSize, themeId } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof CardFormState>(field: K, value: CardFormState[K]) => {
      setFormState((prev) => (prev[field] === value ? prev : { ...prev, [field]: value }));
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Card reset to defaults',
      detail: 'Restored classic teacher prompts, US Letter size, and Ink Saver Coloring theme.',
    });
  }, [setFormState, showToast]);

  const handleFillSampleNotes = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      ...SAMPLE_FILL_NOTES,
    }));
    showToast({
      tone: 'info',
      title: 'Sample answers filled',
      detail: 'Edit any response or click Clear Notes to print a blank handwriting card.',
    });
  }, [setFormState, showToast]);

  const handleClearNotes = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      box1Note: '',
      box2Note: '',
      box3Note: '',
      box4Note: '',
      studentName: '',
    }));
    showToast({
      tone: 'info',
      title: 'Fill-in boxes cleared',
      detail: 'All answer spaces and signature bar are now blank and ready for handwriting.',
    });
  }, [setFormState, showToast]);

  const hasAnyNotes = Boolean(
    formState.box1Note.trim() ||
      formState.box2Note.trim() ||
      formState.box3Note.trim() ||
      formState.box4Note.trim() ||
      formState.studentName.trim()
  );

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(formState.recipientLine, formState.studentName);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Card Header & Footer */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Card Header &amp; Footer
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="header-top" className="text-xs font-medium text-slate-700">
                Top Headline
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.headerTop.length}/{FIELD_LIMITS.headerTop}
              </span>
            </div>
            <input
              id="header-top"
              type="text"
              value={formState.headerTop}
              maxLength={FIELD_LIMITS.headerTop}
              onChange={(e) => updateFormField('headerTop', e.target.value)}
              placeholder="THANK YOU"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ribbon-text" className="text-xs font-medium text-slate-700">
                Ribbon Banner
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.ribbonText.length}/{FIELD_LIMITS.ribbonText}
              </span>
            </div>
            <input
              id="ribbon-text"
              type="text"
              value={formState.ribbonText}
              maxLength={FIELD_LIMITS.ribbonText}
              onChange={(e) => updateFormField('ribbonText', e.target.value)}
              placeholder="FOR BEING AN"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="highlight-word" className="text-xs font-medium text-slate-700">
                Highlight Word
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.highlightWord.length}/{FIELD_LIMITS.highlightWord}
              </span>
            </div>
            <input
              id="highlight-word"
              type="text"
              value={formState.highlightWord}
              maxLength={FIELD_LIMITS.highlightWord}
              onChange={(e) => updateFormField('highlightWord', e.target.value)}
              placeholder="AWESOME"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="recipient-line" className="text-xs font-medium text-slate-700">
                Teacher Title / Name
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.recipientLine.length}/{FIELD_LIMITS.recipientLine}
              </span>
            </div>
            <input
              id="recipient-line"
              type="text"
              value={formState.recipientLine}
              maxLength={FIELD_LIMITS.recipientLine}
              onChange={(e) => updateFormField('recipientLine', e.target.value)}
              placeholder="TEACHER"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="greeting-line" className="text-xs font-medium text-slate-700">
                Holiday Greeting
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.greetingLine.length}/{FIELD_LIMITS.greetingLine}
              </span>
            </div>
            <input
              id="greeting-line"
              type="text"
              value={formState.greetingLine}
              maxLength={FIELD_LIMITS.greetingLine}
              onChange={(e) => updateFormField('greetingLine', e.target.value)}
              placeholder="MERRY CHRISTMAS!"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="student-name" className="text-xs font-medium text-slate-700">
                From (Optional)
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.studentName.length}/{FIELD_LIMITS.studentName}
              </span>
            </div>
            <input
              id="student-name"
              type="text"
              value={formState.studentName}
              maxLength={FIELD_LIMITS.studentName}
              onChange={(e) => updateFormField('studentName', e.target.value)}
              placeholder="Blank to sign by hand"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Prompts & Fill-In Notes */}
      <section aria-labelledby="section-prompts" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-prompts" className="text-xs font-semibold text-slate-900">
            2. Prompts &amp; Fill-In Notes
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleFillSampleNotes}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Fill Sample
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={handleClearNotes}
              disabled={!hasAnyNotes}
              className="font-medium text-slate-500 hover:text-slate-900 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Clear Notes
            </button>
          </div>
        </div>

        {/* Handwriting Guide Lines Toggle */}
        <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200/90 cursor-pointer select-none">
          <span className="min-w-0">
            <span className="block text-xs font-medium text-slate-800 leading-snug">
              Handwriting guide lines
            </span>
            <span className="block text-[11px] text-slate-500 leading-snug">
              Add light dashed lines inside blank writing boxes
            </span>
          </span>
          <input
            type="checkbox"
            checked={formState.showWritingLines}
            onChange={(e) => updateFormField('showWritingLines', e.target.checked)}
            className="w-4 h-4 rounded accent-slate-900 shrink-0 cursor-pointer"
          />
        </label>

        {/* Box 1 */}
        <div className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="box1-prompt" className="text-xs font-medium text-slate-700">
              Box 1 Prompt (Santa Hat)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.box1Prompt.length}/{FIELD_LIMITS.box1Prompt}
            </span>
          </div>
          <input
            id="box1-prompt"
            type="text"
            value={formState.box1Prompt}
            maxLength={FIELD_LIMITS.box1Prompt}
            onChange={(e) => updateFormField('box1Prompt', e.target.value)}
            placeholder="YOU ARE THE BEST TEACHER BECAUSE..."
            className={INPUT_CLASS}
          />
          <textarea
            id="box1-note"
            aria-label="Box 1 optional typed answer"
            rows={2}
            value={formState.box1Note}
            maxLength={FIELD_LIMITS.box1Note}
            onChange={(e) => updateFormField('box1Note', e.target.value)}
            placeholder="Optional typed answer (leave blank for handwriting)"
            className={TEXTAREA_CLASS}
          />
        </div>

        {/* Box 2 */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="box2-prompt" className="text-xs font-medium text-slate-700">
              Box 2 Prompt (Holiday Elf)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.box2Prompt.length}/{FIELD_LIMITS.box2Prompt}
            </span>
          </div>
          <input
            id="box2-prompt"
            type="text"
            value={formState.box2Prompt}
            maxLength={FIELD_LIMITS.box2Prompt}
            onChange={(e) => updateFormField('box2Prompt', e.target.value)}
            placeholder="YOU HELPED ME LEARN..."
            className={INPUT_CLASS}
          />
          <textarea
            id="box2-note"
            aria-label="Box 2 optional typed answer"
            rows={2}
            value={formState.box2Note}
            maxLength={FIELD_LIMITS.box2Note}
            onChange={(e) => updateFormField('box2Note', e.target.value)}
            placeholder="Optional typed answer (leave blank for handwriting)"
            className={TEXTAREA_CLASS}
          />
        </div>

        {/* Box 3 */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="box3-prompt" className="text-xs font-medium text-slate-700">
              Box 3 Prompt (Drawing Space)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.box3Prompt.length}/{FIELD_LIMITS.box3Prompt}
            </span>
          </div>
          <input
            id="box3-prompt"
            type="text"
            value={formState.box3Prompt}
            maxLength={FIELD_LIMITS.box3Prompt}
            onChange={(e) => updateFormField('box3Prompt', e.target.value)}
            placeholder="MY PICTURE FOR YOU:"
            className={INPUT_CLASS}
          />
          <input
            id="box3-note"
            aria-label="Box 3 optional picture caption"
            type="text"
            value={formState.box3Note}
            maxLength={FIELD_LIMITS.box3Note}
            onChange={(e) => updateFormField('box3Note', e.target.value)}
            placeholder="Optional caption (leave blank for open drawing space)"
            className={INPUT_CLASS}
          />
        </div>

        {/* Box 4 */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="box4-prompt" className="text-xs font-medium text-slate-700">
              Box 4 Prompt (Rudolph Scallop)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.box4Prompt.length}/{FIELD_LIMITS.box4Prompt}
            </span>
          </div>
          <input
            id="box4-prompt"
            type="text"
            value={formState.box4Prompt}
            maxLength={FIELD_LIMITS.box4Prompt}
            onChange={(e) => updateFormField('box4Prompt', e.target.value)}
            placeholder="MY FAVORITE THING ABOUT YOU IS..."
            className={INPUT_CLASS}
          />
          <textarea
            id="box4-note"
            aria-label="Box 4 optional typed answer"
            rows={2}
            value={formState.box4Note}
            maxLength={FIELD_LIMITS.box4Note}
            onChange={(e) => updateFormField('box4Note', e.target.value)}
            placeholder="Optional typed answer (leave blank for handwriting)"
            className={TEXTAREA_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cardstock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–80 lb (176–216 gsm) matte white cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in your PDF viewer so
          all cartoon frames and 36 pt safe margins stay crisp and balanced.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Color-Your-Own or Ready-to-Gift
          </strong>
          Choose <strong>Ink Saver Coloring</strong> so kids can color every holiday doodle with
          crayons or markers, or pick a Pro color theme for instant vibrant cards.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Smooth Writing &amp; Drawing
          </strong>
          Matte uncoated cardstock prevents washable markers and gel pens from smudging while
          students fill in notes and sketch their teacher portrait.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Teacher Christmas Card Maker"
      toolSubtitle="Cartoon fill-in-the-blank holiday appreciation card"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <TeacherCardCanvas
          data={formState}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
