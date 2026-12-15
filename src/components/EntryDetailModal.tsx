import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { MedicalEntry } from '../data/medicalSearch';

interface EntryDetailModalProps {
  entry: MedicalEntry | null;
  onClose: () => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  entry,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!entry) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [entry, onClose]);

  if (!entry) return null;

  const handleCopy = async () => {
    const content = `${entry.title} (${entry.englishTitle})\nالتخصص: ${entry.specialty} — ${entry.subSpecialty}\n\n${entry.fullExcerpt}\n\nملاحظة سريرية هامة:\n${entry.clinicalNotes}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const paragraphs = entry.fullExcerpt.split('\n\n');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] sm:max-h-[86vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
              <span>{entry.specialty}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.subSpecialty}</span>
            </div>
            <h2
              id="entry-modal-title"
              className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug"
            >
              {entry.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400" dir="ltr">
              {entry.englishTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المقتطف"
            className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 rounded-xl p-4">
            {entry.summary}
          </p>

          <div className="space-y-4">
            {paragraphs.map((block, idx) => {
              const lines = block.split('\n');
              const firstLine = lines[0] ?? '';
              const hasHeading =
                firstLine.endsWith(':') && lines.length > 1;

              return (
                <div key={idx} className="space-y-1.5">
                  {hasHeading ? (
                    <>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        {firstLine}
                      </h3>
                      <div className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-7 whitespace-pre-line">
                        {lines.slice(1).join('\n')}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-7 whitespace-pre-line">
                      {block}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-teal-50/70 dark:bg-teal-950/35 border border-teal-200/80 dark:border-teal-800/60 p-4 space-y-1">
            <h3 className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
              ملاحظة سريرية هامة
            </h3>
            <p className="text-sm text-teal-950 dark:text-teal-100 leading-relaxed">
              {entry.clinicalNotes}
            </p>
          </div>

          <div className="pt-1 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              الكلمات المفتاحية:{' '}
            </span>
            {entry.keywords.join(' · ')}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم نسخ المقتطف</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ المقتطف الطبي</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
