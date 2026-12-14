import React, { useEffect, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';

interface InfoPopoverProps {
  label?: string;
  title: string;
  children: React.ReactNode;
  tone?: 'neutral' | 'amber' | 'emerald';
}

export const InfoPopover: React.FC<InfoPopoverProps> = ({
  label = 'Info Data',
  title,
  children,
  tone = 'neutral',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const btnStyle =
    tone === 'amber'
      ? 'border-amber-200 bg-amber-50/80 text-amber-900 hover:bg-amber-100/80'
      : tone === 'emerald'
        ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100/80'
        : 'border-[#E6ECE8] bg-white text-slate-700 hover:bg-slate-50';

  return (
    <div ref={containerRef} className="no-print relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs transition ${btnStyle}`}
      >
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={title}
          className="fade-panel absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E6ECE8] bg-white p-4 text-left shadow-xl sm:w-96"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <p className="text-xs font-bold text-slate-900">{title}</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup info"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2.5 text-xs leading-relaxed text-slate-600">{children}</div>
        </div>
      )}
    </div>
  );
};
