import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'emerald' | 'blue' | 'amber' | 'slate';
  badge?: string;
  highlight?: boolean;
}

const TONE_MAP = {
  emerald: {
    iconBg: 'bg-emerald-50 text-[#0E5A43] ring-1 ring-emerald-200/60',
    cardBg: 'border-[#E6ECE8] bg-white',
    badge: 'bg-emerald-50 text-emerald-800',
  },
  blue: {
    iconBg: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/60',
    cardBg: 'border-[#E6ECE8] bg-white',
    badge: 'bg-sky-50 text-sky-800',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
    cardBg: 'border-amber-200/80 bg-gradient-to-br from-amber-50/45 via-white to-white',
    badge: 'bg-amber-100/80 text-amber-900',
  },
  slate: {
    iconBg: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/70',
    cardBg: 'border-[#E6ECE8] bg-white',
    badge: 'bg-slate-100 text-slate-700',
  },
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  unit,
  subtitle,
  icon: Icon,
  tone = 'emerald',
  badge,
  highlight = false,
}) => {
  const styles = TONE_MAP[tone];
  const isNAValue = value === 'NA';

  return (
    <div
      className={`print-card rounded-2xl border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        highlight && tone === 'amber' ? styles.cardBg : 'border-[#E6ECE8] bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {label}
            </p>
            {badge && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${styles.badge}`}
              >
                {badge}
              </span>
            )}
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            {isNAValue ? (
              <span
                title="Data tidak tersedia (NA ≠ 0)"
                className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-0.5 text-2xl font-bold text-slate-600"
              >
                NA
              </span>
            ) : (
              <span className="tabular-nums text-[28px] font-extrabold leading-none tracking-tight text-slate-900 sm:text-[30px]">
                {value}
              </span>
            )}
            {unit && !isNAValue && (
              <span className="text-xs font-semibold text-slate-500">{unit}</span>
            )}
          </div>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {subtitle && (
        <p className="mt-3 truncate border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          {subtitle}
        </p>
      )}
    </div>
  );
};
