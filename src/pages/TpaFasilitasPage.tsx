import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Factory,
  MapPin,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { InfoPopover } from '../components/InfoPopover';
import { MalangMap } from '../components/MalangMap';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { StatusBadge } from '../components/StatusBadge';
import { useSipasData } from '../context/DataContext';
import { formatInt, formatNumber } from '../utils/format';

type TpaView = 'lokasi' | 'fasilitas' | 'risiko';

export const TpaFasilitasPage: React.FC = () => {
  const { dataset, kpis } = useSipasData();
  const [view, setView] = useState<TpaView>('lokasi');
  const tpa = dataset.tpaProfile;

  const facilityChartData = dataset.facilities.map((f) => ({
    name: f.jenisFasilitas,
    unit: f.jumlahUnit ?? 0,
  }));

  return (
    <div className="fade-panel space-y-6">
      {/* Compact TPA Hero Card */}
      <div className="print-card rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 via-white to-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-[11px] font-bold text-amber-900">
                <MapPin className="h-3.5 w-3.5" />
                Fasilitas Pemrosesan Akhir Kota Malang
              </span>
              <InfoPopover label="Sukun ≠ Tonase TPA" title="Pemisahan Wilayah" tone="amber">
                {tpa.penegasanSukun}
              </InfoPopover>
            </div>
            <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {tpa.nama}
            </h1>
            <p className="mt-1 text-xs text-slate-600">{tpa.alamat}</p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-right">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Beban Pemrosesan Akhir ({dataset.balance.tahun})
            </span>
            <span className="mt-0.5 block tabular-nums text-xl font-extrabold text-amber-800">
              {formatNumber(dataset.balance.pemrosesanAkhirTahun)} ton/thn
            </span>
            <span className="block text-[11px] text-slate-500">
              Melayani seluruh 5 kecamatan
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={view}
          onChange={setView}
          ariaLabel="Sub-halaman TPA & Fasilitas"
          items={[
            { id: 'lokasi', label: 'Lokasi & Peran WIS', icon: MapPin },
            {
              id: 'fasilitas',
              label: 'Fasilitas Kota',
              badge: `${formatInt(kpis.totalFasilitas)}`,
              icon: Factory,
            },
            { id: 'risiko', label: 'Tantangan & Risiko', icon: ShieldAlert },
          ]}
        />
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Data Masuk per Kecamatan (WIS):</span>
          <StatusBadge status={tpa.statusIntegrasiWis} showCode />
        </div>
      </div>

      {view === 'lokasi' && (
        <div className="fade-panel grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-6">
            <h2 className="text-sm font-bold text-slate-900">
              Peta Lokasi TPA Supit Urang
            </h2>
            <p className="text-xs text-slate-500">
              Koordinat {tpa.lat}, {tpa.lng} · {tpa.cakupanLayanan}
            </p>
            <MalangMap
              districts={dataset.districts}
              districtKpis={kpis.districtKpis}
              tpaProfile={tpa}
              focusMode="tpa"
              heightClass="h-[340px]"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#0E5A43]" />
                <h3 className="text-sm font-bold text-slate-900">
                  Perbandingan Peran: WIS vs SIPAS-Malang
                </h3>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-sky-50/70 p-4 ring-1 ring-sky-200/70">
                  <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
                    WIS (Operasional TPA)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{tpa.peranWis}</p>
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200/70">
                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-[#0E5A43]">
                    SIPAS-Malang (Analitik)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{tpa.peranSipas}</p>
                </div>
              </div>
            </div>

            <div className="print-card rounded-2xl border border-dashed border-slate-300 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cable className="h-4 w-4 text-slate-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Integrasi Lanjutan Jembatan Timbang (Tahap 2)
                  </h4>
                </div>
                <StatusBadge status={tpa.statusIntegrasiWis} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {tpa.syaratIntegrasiWis}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-700">
                <span className="rounded-lg bg-[#FAFBF9] px-2.5 py-1 ring-1 ring-[#E6ECE8]">
                  1. Izin Akses DLH
                </span>
                <span className="rounded-lg bg-[#FAFBF9] px-2.5 py-1 ring-1 ring-[#E6ECE8]">
                  2. Asal Kecamatan per Ritase
                </span>
                <span className="rounded-lg bg-[#FAFBF9] px-2.5 py-1 ring-1 ring-[#E6ECE8]">
                  3. Ekspor ke Google Sheets
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'fasilitas' && (
        <div className="fade-panel print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Inventaris Fasilitas Pengolahan Kota ({formatInt(kpis.totalFasilitas)} Unit)
              </h2>
              <p className="text-xs text-slate-500">
                Data tingkat Kota Malang DLH {dataset.balance.tahun} (belum dibagi per kecamatan).
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-[250px] lg:col-span-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={facilityChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={175}
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }}
                  />
                  <Tooltip
                    formatter={(v) => (typeof v === 'number' ? `${v} unit` : 'NA')}
                  />
                  <Bar dataKey="unit" fill="#0E5A43" radius={[0, 8, 8, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E6ECE8] lg:col-span-6">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFBF9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Jenis Fasilitas</th>
                    <th className="px-4 py-2.5 text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dataset.facilities.map((f) => (
                    <tr key={f.id}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        {f.jenisFasilitas}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-bold text-slate-900">
                        {f.jumlahUnit !== null ? `${formatInt(f.jumlahUnit)} unit` : 'NA'}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-50/60 font-bold text-slate-900">
                    <td className="px-4 py-2.5">Total Tingkat Kota</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-[#0E5A43]">
                      {kpis.totalFasilitas !== null ? `${formatInt(kpis.totalFasilitas)} unit` : 'NA'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'risiko' && (
        <div className="fade-panel grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Tantangan RPJMD Kota Malang 2025–2029
              </h3>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-slate-700">
              {tpa.tantanganRpjmd.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Risiko Lingkungan Sekitar TPA
              </h3>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-slate-700">
              {tpa.risikoLingkungan.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl bg-[#FAFBF9] px-3 py-2 text-[11px] text-slate-500">
              Variabel kualitas lingkungan saat ini berstatus <strong>Parsial (P)</strong> dan menjadi sasaran Program Prioritas 4.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
