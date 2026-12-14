import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Factory, PieChart as PieIcon, Recycle, Scale, Table2 } from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { useSipasData } from '../context/DataContext';
import { OFFICIAL_KPIS_SPEC } from '../data/baseline2024';
import { formatInt, formatNumber, formatPercent } from '../utils/format';

type NeracaView = 'visual' | 'tabel' | 'kpi';

export const NeracaPage: React.FC = () => {
  const { dataset, kpis } = useSipasData();
  const [view, setView] = useState<NeracaView>('visual');
  const b = dataset.balance;

  const pieData = [
    {
      name: 'Pengurangan sampah',
      value: b.penguranganTahun ?? 0,
      isNA: b.penguranganTahun === null,
      color: '#0E5A43',
    },
    {
      name: 'Pengolahan bahan baku',
      value: b.pengolahanBahanBakuTahun ?? 0,
      isNA: b.pengolahanBahanBakuTahun === null,
      color: '#0284C7',
    },
    {
      name: 'Pemrosesan akhir (TPA)',
      value: b.pemrosesanAkhirTahun ?? 0,
      isNA: b.pemrosesanAkhirTahun === null,
      color: '#D97706',
    },
    {
      name: 'Belum terkelola',
      value: kpis.belumTerkelolaTahun ?? 0,
      isNA: kpis.belumTerkelolaTahun === null,
      color: '#94A3B8',
    },
  ];

  const barData = [
    { name: 'Total Timbulan', value: b.timbulanTahun, color: '#0F172A' },
    { name: 'Total Dikelola', value: b.totalDikelolaTahun, color: '#0284C7' },
    { name: 'Penanganan', value: b.penangananTahun, color: '#3B82F6' },
    { name: 'Pemrosesan Akhir', value: b.pemrosesanAkhirTahun, color: '#D97706' },
    { name: 'Pengurangan', value: b.penguranganTahun, color: '#0E5A43' },
    { name: 'Olah Bahan Baku', value: b.pengolahanBahanBakuTahun, color: '#6366F1' },
  ];

  const computedKpiValues: Record<number, string> = {
    1: `${formatNumber(kpis.totalTimbulanHari)} ton/hari`,
    2: `${formatNumber(kpis.totalTimbulanTahun)} ton/tahun`,
    3: kpis.tertinggiTimbulan
      ? `Maks ${kpis.tertinggiTimbulan.nama}: ${formatPercent(kpis.tertinggiTimbulan.kontribusiPersen)}`
      : 'NA',
    4: formatPercent(kpis.tingkatPenguranganPersen),
    5: formatPercent(kpis.tingkatPenangananPersen),
    6: formatPercent(kpis.tingkatTerkelolaPersen),
    7: kpis.totalFasilitas !== null ? `${formatInt(kpis.totalFasilitas)} unit` : 'NA',
  };

  return (
    <div className="fade-panel space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Neraca Pengelolaan Sampah ({b.tahun})
          </h1>
          <p className="text-xs text-slate-500">
            Proporsi pengurangan di hulu vs pemrosesan akhir di TPA Supit Urang.
          </p>
        </div>
        <SegmentedTabs
          value={view}
          onChange={setView}
          ariaLabel="Tampilan neraca sampah"
          items={[
            { id: 'visual', label: 'Visualisasi Aliran', icon: PieIcon },
            { id: 'tabel', label: 'Tabel Neraca', icon: Table2 },
            { id: 'kpi', label: '7 KPI & Rumus', icon: Scale },
          ]}
        />
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Timbulan Kota"
          value={formatNumber(b.timbulanTahun)}
          unit="ton/thn"
          subtitle={`Cakupan: ${b.cakupan}`}
          icon={Scale}
          tone="blue"
        />
        <KpiCard
          label="Pengurangan"
          value={formatPercent(kpis.tingkatPenguranganPersen)}
          subtitle={`${formatNumber(b.penguranganTahun)} ton/tahun`}
          icon={Recycle}
          tone="emerald"
        />
        <KpiCard
          label="Penanganan"
          value={formatPercent(kpis.tingkatPenangananPersen)}
          subtitle={`${formatNumber(b.penangananTahun)} ton/tahun`}
          icon={Factory}
          tone="amber"
          highlight
        />
        <KpiCard
          label="Total Terkelola"
          value={formatPercent(kpis.tingkatTerkelolaPersen)}
          subtitle={`${formatNumber(b.totalDikelolaTahun)} ton/tahun`}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Concise 1-Line Amber Insight */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          Meski <strong>{formatPercent(kpis.tingkatTerkelolaPersen)}</strong> tercatat terkelola,{' '}
          <strong>{formatPercent(kpis.proporsiPemrosesanAkhirPersen)}</strong> ({formatNumber(b.pemrosesanAkhirTahun)} ton/thn) masih berakhir di TPA Supit Urang.
        </span>
      </div>

      {view === 'visual' && (
        <div className="fade-panel grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
            <h2 className="text-sm font-bold text-slate-900">Komposisi Aliran Akhir</h2>
            <p className="text-xs text-slate-500">
              Basis {formatNumber(b.timbulanTahun)} ton/tahun
            </p>
            <div className="mt-2 h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData.filter((p) => !p.isNA)}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={92}
                    paddingAngle={2}
                  >
                    {pieData
                      .filter((p) => !p.isNA)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) =>
                      typeof value === 'number' ? `${formatNumber(value)} ton/tahun` : 'NA'
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 text-xs">
              {pieData.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between rounded-xl bg-[#FAFBF9] px-3 py-2"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.name}
                  </span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {p.isNA ? 'NA' : `${formatNumber(p.value)} t`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
            <h2 className="text-sm font-bold text-slate-900">Volume Komponen Neraca (ton/tahun)</h2>
            <p className="text-xs text-slate-500">{b.sumber}</p>
            <div className="mt-4 h-[335px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 12, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#E2E8F0" />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={126}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                  />
                  <Tooltip
                    formatter={(value) =>
                      typeof value === 'number' ? `${formatNumber(value)} ton/tahun` : 'NA'
                    }
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={26}>
                    {barData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.value === null ? '#CBD5E1' : entry.color}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {view === 'tabel' && (
        <div className="fade-panel print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              Tabel Resmi Neraca Pengelolaan Sampah Kota Malang ({b.tahun})
            </h3>
            <p className="text-xs text-slate-500">{b.sumber}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFBF9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Komponen</th>
                  <th className="px-4 py-3 text-right">Volume (ton/thn)</th>
                  <th className="px-4 py-3 text-right">Proporsi</th>
                  <th className="px-4 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-5 py-3 font-semibold text-slate-900">Timbulan sampah</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold">
                    {formatNumber(b.timbulanTahun)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">100,00%</td>
                  <td className="px-4 py-3 text-xs text-slate-500">Basis total kota</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-semibold text-[#0E5A43]">Pengurangan sampah</td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">
                    {formatNumber(b.penguranganTahun)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#0E5A43]">
                    {formatPercent(kpis.tingkatPenguranganPersen)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">Pembatasan &amp; daur ulang</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-semibold text-slate-900">Penanganan sampah</td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">
                    {formatNumber(b.penangananTahun)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-sky-700">
                    {formatPercent(kpis.tingkatPenangananPersen)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">Bahan baku + pemrosesan akhir</td>
                </tr>
                <tr className="bg-slate-50/60">
                  <td className="px-5 py-2.5 pl-9 text-slate-700">&crarr; Pengolahan bahan baku</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatNumber(b.pengolahanBahanBakuTahun)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatPercent(kpis.proporsiPengolahanBahanBakuPersen)}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">Bagian dari penanganan</td>
                </tr>
                <tr className="bg-amber-50/45">
                  <td className="px-5 py-2.5 pl-9 font-medium text-amber-950">
                    &crarr; Pemrosesan akhir (TPA)
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-amber-950">
                    {formatNumber(b.pemrosesanAkhirTahun)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-amber-800">
                    {formatPercent(kpis.proporsiPemrosesanAkhirPersen)}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-amber-800">
                    {formatPercent(kpis.proporsiPemrosesanAkhirDariPenangananPersen)} porsi penanganan
                  </td>
                </tr>
                <tr className="bg-emerald-50/60 font-bold text-slate-900">
                  <td className="px-5 py-3">Total sampah dikelola</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatNumber(b.totalDikelolaTahun)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#0E5A43]">
                    {formatPercent(kpis.tingkatTerkelolaPersen)}
                  </td>
                  <td className="px-4 py-3 text-xs font-normal text-slate-600">
                    Pengurangan + Penanganan
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-600">Belum tercatat terkelola</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatNumber(kpis.belumTerkelolaTahun)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatPercent(kpis.belumTerkelolaPersen)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">Timbulan &minus; Total dikelola</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'kpi' && (
        <div className="fade-panel print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              7 Indikator Kinerja Utama (KPI) &amp; Rumus
            </h3>
            <p className="text-xs text-slate-500">
              Dihitung otomatis dari data mentah tervalidasi
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFBF9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">No.</th>
                  <th className="px-4 py-3">Indikator (KPI)</th>
                  <th className="px-4 py-3">Rumus</th>
                  <th className="px-4 py-3">Cakupan</th>
                  <th className="px-5 py-3 text-right">Hasil Aktif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {OFFICIAL_KPIS_SPEC.map((spec) => (
                  <tr key={spec.no} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 text-slate-500 tabular-nums">{spec.no}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{spec.kpi}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{spec.rumus}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{spec.cakupan}</td>
                    <td className="px-5 py-3 text-right tabular-nums font-bold text-[#0E5A43]">
                      {computedKpiValues[spec.no]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
