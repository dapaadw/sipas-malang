import React from 'react';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  badge?: string | number;
  icon?: React.FC<{ className?: string }>;
}

interface SegmentedTabsProps<T extends string> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Navigasi sub-halaman',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="no-print inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#E6ECE8] bg-[#F1F5F2] p-1"
    >
      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
              active
                ? 'bg-white text-[#0E5A43] shadow-xs ring-1 ring-black/5'
                : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
            }`}
          >
            {Icon && (
              <Icon
                className={`h-3.5 w-3.5 ${active ? 'text-emerald-700' : 'text-slate-500'}`}
              />
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
