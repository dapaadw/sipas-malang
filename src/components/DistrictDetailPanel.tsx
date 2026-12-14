import React from 'react';
import { ArrowRight, MapPin, Truck, Users } from 'lucide-react';
import type { DistrictKpi, DistrictWasteRecord } from '../types/sipas';
import { formatInt, formatNumber, formatPercent } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface DistrictDetailPanelProps {
  district: DistrictWasteRecord;
  kpi?: DistrictKpi;
  cityAvgPerKapita: number | null;
  highestTonId?: string;
  highestPerKapitaId?: string;
  onNavigateToTpa?: () => void;
}

export const DistrictDetailPanel: React.FC<DistrictDetailPanelProps> = ({
  district,
  kpi,
  cityAvgPerKapita,
  highestTonId,
  highestPerKapitaId,
  onNavigateToTpa,
}) => {
  const perKapita = kpi?.perKapitaKgHari ?? null;
  const diffPct =
    perKapita !== null && cityAvgPerKapita !== null && cityAvgPerKapita > 0
      ? ((perKapita - cityAvgPerKapita) / cityAvgPerKapita) * 100
      : null;

  const truckCount =
    district.tonHari !== null ? Math.max(1, Math.round(district.tonHari / 6)) : null;

  const roleBadge =
    district.id === 'sukun'
      ? { text: 'Lokasi TPA Supit Urang', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
      : district.id === highestTonId
        ? { text: 'Kontributor Tertinggi', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
        : district.id === highestPerKapitaId
          ? { text: 'Per Kapita Tertinggi', cls: 'bg-sky-50 text-sky-800 border-sky-200' }
          : null;

  return (
    <div className="fade-panel rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Sorotan Wilayah
            </span>
            {roleBadge && (
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${roleBadge.cls}`}
              >
                {roleBadge.text}
              </span>
            )}
          </div>
          <h4 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">
            Kecamatan {district.nama}
          </h4>
        </div>
        <StatusBadge status={district.statusData} showCode />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl bg-[#FAFBF9] p-3 ring-1 ring-[#E6ECE8]">
          <span className="block text-[11px] font-medium text-slate-500">Timbulan</span>
          <strong className="mt-0.5 block tabular-nums text-base font-extrabold text-slate-900">
            {formatNumber(district.tonHari)}
          </strong>
          <span className="text-[10px] text-slate-500">ton/hari</span>
        </div>
        <div className="rounded-xl bg-[#FAFBF9] p-3 ring-1 ring-[#E6ECE8]">
          <span className="block text-[11px] font-medium text-slate-500">Kontribusi</span>
          <strong className="mt-0.5 block tabular-nums text-base font-extrabold text-emerald-800">
            {formatPercent(kpi?.kontribusiPersen ?? null)}
          </strong>
          <span className="text-[10px] text-slate-500">porsi kota</span>
        </div>
        <div className="rounded-xl bg-[#FAFBF9] p-3 ring-1 ring-[#E6ECE8]">
          <span className="block text-[11px] font-medium text-slate-500">Per Kapita</span>
          <strong className="mt-0.5 block tabular-nums text-base font-extrabold text-slate-900">
            {perKapita !== null ? formatNumber(perKapita) : 'NA'}
          </strong>
          <span className="text-[10px] text-slate-500">kg/jiwa/hr</span>
        </div>
      </div>

      <div className="mt-3.5 space-y-2 text-xs text-slate-600">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            Penduduk ({formatInt(district.penduduk)} jiwa)
          </span>
          {diffPct !== null && (
            <span
              className={`font-bold tabular-nums ${
                diffPct >= 10
                  ? 'text-amber-700'
                  : diffPct <= -5
                    ? 'text-emerald-700'
                    : 'text-slate-700'
              }`}
            >
              {diffPct >= 0 ? `+${Math.round(diffPct)}%` : `${Math.round(diffPct)}%`} vs rata-rata kota
            </span>
          )}
        </div>

        {truckCount !== null && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-emerald-950">
            <Truck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
            <span>
              Setara <strong>&plusmn;{truckCount} truk sampah</strong> (kapasitas 6 ton) per hari.
            </span>
          </div>
        )}

        {district.id === 'sukun' && (
          <div className="flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-amber-950">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Timbulan Sukun <strong>bukan</strong> tonase masuk TPA Supit Urang (TPA melayani 5 kecamatan).
              </span>
            </div>
            {onNavigateToTpa && (
              <button
                type="button"
                onClick={onNavigateToTpa}
                className="inline-flex shrink-0 items-center gap-0.5 font-bold text-amber-900 hover:underline"
              >
                TPA <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
