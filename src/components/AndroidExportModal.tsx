import React, { useState } from 'react';
import { Check, Copy, Download, FileText, Smartphone, X } from 'lucide-react';
import {
  downloadAndroid15ProjectZip,
  downloadReadmeFile,
} from '../utils/exportAndroidProject';

interface AndroidExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidExportModal: React.FC<AndroidExportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const gitPushCommand =
    'git add . && git commit -m "Build Android 15 signed APK" && git push origin main';

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadAndroid15ProjectZip();
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyCmd = async () => {
    try {
      await navigator.clipboard.writeText(gitPushCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-export-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h2
              id="android-export-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              بناء APK موقّع تلقائياً عبر GitHub Actions
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            تم تجهيز مشروع Android 15 (SDK 35) وملف الأتمتة{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono">
              .github/workflows/build-apk.yml
            </code>{' '}
            بحيث يعمل تلقائياً في مستودع{' '}
            <span className="font-mono text-xs font-semibold" dir="ltr">
              aboanasanam42-cpu/mowsooooo
            </span>{' '}
            سواء أضفت مفاتيح التوقيع في Secrets أو تركت المستودع بدون مفاتيح
            (حيث ينشئ مفتاح توقيع تلقائياً لتوليد{' '}
            <span className="font-mono text-xs" dir="ltr">
              app-release.apk
            </span>{' '}
            جاهز للتثبيت).
          </p>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              ارفع الملفات إلى فرع main ليبدأ بناء الـ APK تلقائياً:
            </p>
            <div
              className="flex items-center justify-between gap-2 bg-slate-900 text-slate-100 rounded-lg px-3 py-2.5 font-mono text-xs"
              dir="ltr"
            >
              <span className="truncate">{gitPushCommand}</span>
              <button
                type="button"
                onClick={handleCopyCmd}
                className="shrink-0 p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                aria-label="نسخ أمر Git"
              >
                {copiedCmd ? (
                  <Check className="w-4 h-4 text-teal-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              بعد انتهاء البناء في تبويب <strong>Actions</strong> أو{' '}
              <strong>Releases</strong>، ستجد ملف{' '}
              <span className="font-mono" dir="ltr">
                app-release.apk
              </span>{' '}
              الموقّع جاهزاً للتحميل والتثبيت مباشرة على Android 15.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>
                {downloading
                  ? 'جاري تجهيز الحزمة...'
                  : 'تحميل حزمة Android 15 + Workflow'}
              </span>
            </button>

            <button
              type="button"
              onClick={downloadReadmeFile}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-teal-700/30 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-900/50 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4" />
              <span>تحميل README.md</span>
            </button>
          </div>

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
