import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '../../context/AppContext';

const LANGUAGE_OPTIONS = [
  { code: 'en', shortLabel: 'EN', labelKey: 'settings.languages.en' },
  { code: 'gu', shortLabel: 'ગુજ', labelKey: 'settings.languages.gu' },
  { code: 'hi', shortLabel: 'हिं', labelKey: 'settings.languages.hi' },
];

export function LanguageSelector({ compact = false }) {
  const { t } = useTranslation();
  const { language, setLanguage } = useAppContext();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('settings.changeLanguage')}
        title={t(currentOption.labelKey)}
        className={
          compact
            ? 'inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#FFB900] text-secondary shadow-xs transition hover:brightness-95 lg:h-10 lg:w-10'
            : 'inline-flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-[#FFB900] bg-white px-3 py-2 text-[13px] font-semibold text-secondary shadow-[0_2px_10px_rgba(245,158,11,0.12)] transition-all duration-200 hover:border-[#FFB900]'
        }
      >
        {compact ? (
          <span className="inline-flex items-baseline text-[11px] font-bold leading-none tracking-tight text-secondary lg:text-xs">
            <span>A</span>
            <span className="mx-[1px] font-normal opacity-75">/</span>
            <span>अ</span>
          </span>
        ) : (
          <>
            <Globe size={15} className="shrink-0 text-primary" />
            <span>{currentOption.shortLabel}</span>
            <ChevronDown
              size={13}
              className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-border-light bg-white py-1.5 shadow-xl"
        >
          <div className="border-b border-border-light px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-muted">
            {t('settings.selectLanguageTitle')}
          </div>
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => {
                  setLanguage(opt.code);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between border-0 px-3.5 py-2.5 text-left text-[13px] transition ${
                  isActive
                    ? 'bg-amber-50 font-bold text-secondary'
                    : 'bg-white font-medium text-secondary hover:bg-gray-50'
                }`}
              >
                <span>{t(opt.labelKey)}</span>
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                    isActive ? 'border-primary' : 'border-gray-300'
                  }`}
                >
                  {isActive && <span className="h-2 w-2 rounded-full bg-primary" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
