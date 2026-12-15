import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Download,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  getSpecialtyCounts,
  MedicalEntry,
  MedicalSpecialty,
  searchMedicalEntries,
  SPECIALTIES,
} from './data/medicalSearch';
import { EntryDetailModal } from './components/EntryDetailModal';
import { AndroidExportModal } from './components/AndroidExportModal';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const [query, setQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] =
    useState<MedicalSpecialty>('الكل');
  const [activeEntry, setActiveEntry] = useState<MedicalEntry | null>(null);
  const [showAndroidModal, setShowAndroidModal] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('medical_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('medical_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('medical_theme', 'light');
    }
  }, [isDark]);

  const specialtyCounts = useMemo(() => getSpecialtyCounts(), []);

  const results = useMemo(
    () => searchMedicalEntries(query, selectedSpecialty),
    [query, selectedSpecialty]
  );

  const handleClearSearch = () => {
    setQuery('');
    searchInputRef.current?.focus();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchInputRef.current?.blur();
  };

  const quickNavSpecialties: MedicalSpecialty[] = [
    'الأمراض',
    'التشخيص',
    'الأدوية',
    'طب الفم والأسنان',
  ];

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-150"
    >
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedSpecialty('الكل');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right"
          >
            الموسوعة الطبية الشاملة
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="الأقسام الطبية الرئيسية"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {quickNavSpecialties.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  selectedSpecialty === spec
                    ? 'border-teal-700 text-teal-800 dark:border-teal-400 dark:text-teal-300'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {spec}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowAndroidModal(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              مشروع Android 15
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: Centered Two-Box Medical Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* المربع الأول (في الأعلى): مربع بحث ذكي وسريع مع زر مسح وتصفية */}
        <section
          aria-label="البحث والتصفية الطبية"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                البحث العلمي الفوري في المقتطفات الطبية
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                قاعدة معرفية محلية تعمل دون إنترنت · مصنفة حسب العنوان والتخصص والكلمات المفتاحية
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isInstalled && isInstallable && (
                <button
                  type="button"
                  onClick={install}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-teal-700/30 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-900/50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>تثبيت على الهاتف</span>
                </button>
              )}

              {!isInstalled && !isInstallable && isIOS && (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(true)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>تثبيت التطبيق</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {isDark ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>الوضع النهاري</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-600" />
                    <span>الوضع الليلي</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن مرض، عرض، دواء، فحص مخبري، تشريح، أو طب الأسنان..."
                aria-label="مربع البحث الطبي"
                className="w-full min-h-[48px] pr-11 pl-11 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400 focus:border-transparent transition-shadow"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="مسح البحث"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute left-1.5 top-1/2 -translate-y-1/2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none min-h-[48px] px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                بحث
              </button>
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  مسح
                </button>
              )}
            </div>
          </form>

          {/* Interactive Specialty Filter Tabs */}
          <div
            role="tablist"
            aria-label="تصفية حسب التخصص الطبي"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {SPECIALTIES.map((spec) => {
              const active = selectedSpecialty === spec;
              return (
                <button
                  key={spec}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{spec}</span>
                  <span
                    className={`tabular-nums text-xs ${
                      active
                        ? 'text-slate-300 dark:text-slate-900/80'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {specialtyCounts[spec]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* المربع الثاني (الأكبر أسفل مربع البحث): مساحة عرض نتائج البحث */}
        <section
          aria-label="نتائج البحث والمقتطفات الطبية"
          className="flex-1 min-h-[460px] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-slate-100">
                نتائج البحث
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium">
                {results.length} مقتطف طبي
              </span>
              {selectedSpecialty !== 'الكل' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-teal-700 dark:text-teal-400 font-medium">
                    {selectedSpecialty}
                  </span>
                </>
              )}
            </div>

            {(query.trim() !== '' || selectedSpecialty !== 'الكل') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSpecialty('الكل');
                }}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                عرض جميع المقتطفات
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                لم يتم العثور على مقتطفات طبية مطابقة لـ «{query}»
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                جرّب البحث بكلمة مفتاحية أخرى مثل: الضغط، السكري، أموكسيسيلين،
                العصب مثلث التوائم، أو اختر تخصص «الكل».
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSpecialty('الكل');
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm font-medium transition-colors"
              >
                إعادة ضبط البحث
              </button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {results.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActiveEntry(entry)}
                    className="group text-right w-full rounded-xl p-4 sm:p-5 bg-slate-50/70 hover:bg-slate-100/80 dark:bg-slate-950/60 dark:hover:bg-slate-800/70 border border-slate-200/90 dark:border-slate-800 hover:border-teal-600/50 dark:hover:border-teal-400/50 transition-all duration-150 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-teal-700 dark:text-teal-400 font-medium">
                        <span className="truncate">
                          {entry.specialty} · {entry.subSpecialty}
                        </span>
                        <ChevronLeft className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-transform group-hover:-translate-x-0.5" />
                      </div>

                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {entry.title}
                      </h2>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {entry.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate font-mono text-[11px]" dir="ltr">
                        {entry.englishTitle}
                      </span>
                      <span className="shrink-0 font-semibold text-teal-700 dark:text-teal-400">
                        قراءة المقتطف الكامل
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Verbatim Required Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 text-center">
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            تصميم وبرمجة الدكتور مالك الرميمة، رقم هاتف 771134103
          </p>
        </div>
      </footer>

      <EntryDetailModal
        entry={activeEntry}
        onClose={() => setActiveEntry(null)}
      />

      <AndroidExportModal
        isOpen={showAndroidModal}
        onClose={() => setShowAndroidModal(false)}
      />

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              تثبيت الموسوعة على iPhone / iPad
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              1. اضغط على زر <strong>المشاركة</strong> في متصفح Safari.
              <br />
              2. اختر <strong>إضافة إلى الشاشة الرئيسية</strong> للعمل دون
              إنترنت.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm font-medium"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
