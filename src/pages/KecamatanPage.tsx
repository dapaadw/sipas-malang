import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpDown, Scale, TrendingUp, Users } from 'lucide-react';
import { DistrictDetailPanel } from '../components/DistrictDetailPanel';
import { InfoPopover } from '../components/InfoPopover';
import { KpiCard } from '../components/KpiCard';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { StatusBadge } from '../components/StatusBadge';
import { useSipasData } from '../context/DataContext';
import { formatInt, formatNumber, formatPercent } from '../utils/format';

type ChartMetric = 'tonHari' | 'tonTahun' | 'kontribusiPersen' | 'perKapitaKgHari';
type SortKey = 'tonHari' | 'penduduk' | 'perKapitaKgHari' | 'nama';

const METRIC_META: Record<
  ChartMetric,
  { label: string; shortLabel: string; unit: string; decimals: number }
> = {
  tonHari: {
    label: 'Data Timbulan Harian',
    shortLabel: 'Ton/hari',
    unit: 'ton/hari',
    decimals: 2,
  },
  tonTahun: {
    label: 'Data Timbulan Tahunan',
    shortLabel: 'Ton/tahun',
    unit: 'ton/tahun',
    decimals: 2,
  },
  kontribusiPersen: {
    label: 'Kontribusi Terhadap Total Kota',
    shortLabel: 'Kontribusi %',
    unit: '%',
    decimals: 2,
  },
  perKapitaKgHari: {
    label: 'Intensitas Per Kapita',
    shortLabel: 'Per Kapita',
    unit: 'kg/jiwa/hari',
    decimals: 2,
  },
};

export const KecamatanPage: React.FC = () => {
  const { dataset, kpis, setActiveTab } = useSipasData();
  const [metric, setMetric] = useState<ChartMetric>('tonHari');
  const [sortBy, setSortBy] = useState<SortKey>('tonHari');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('kedungkandang');

  const chartData = useMemo(() => {
    return dataset.districts.map((d) => {
      const dk = kpis.districtKpis.find((item) => item.id === d.id);
      const rawVal =
        metric === 'tonHari'
          ? d.tonHari
          : metric === 'tonTahun'
            ? d.tonTahun
            : metric === 'kontribusiPersen'
              ? dk?.kontribusiPersen ?? null
              : dk?.perKapitaKgHari ?? null;

      return {
        id: d.id,
        nama: d.nama,
        value: rawVal,
        isNA: rawVal === null,
      };
    });
  }, [dataset.districts, kpis.districtKpis, metric]);

  const sortedRows = useMemo(() => {
    const merged = dataset.districts.map((d) => {
      const dk = kpis.districtKpis.find((item) => item.id === d.id);
      return {
        ...d,
        kontribusiPersen: dk?.kontribusiPersen ?? null,
        perKapitaKgHari: dk?.perKapitaKgHari ?? null,
      };
    });

    return merged.sort((a, b) => {
      if (sortBy === 'nama') return a.nama.localeCompare(b.nama);
      const va = a[sortBy] ?? -Infinity;
      const vb = b[sortBy] ?? -Infinity;
      return vb - va;
    });
  }, [dataset.districts, kpis.districtKpis, sortBy]);

  const meta = METRIC_META[metric];
  const selectedDistrict =
    dataset.districts.find((d) => d.id === selectedDistrictId) ?? dataset.districts[0];
  const selectedKpi = kpis.districtKpis.find((d) => d.id === selectedDistrict.id);

  return (
    <div className="fade-panel space-y-6">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Perbandingan 5 Kecamatan
          </h1>
          <p className="text-xs text-slate-500">
            Klik batang grafik atau baris tabel untuk membandingkan profil tiap kecamatan.
          </p>
        </div>
        <InfoPopover label="Catatan Data & Sukun" title="Sumber DLH 2024 & Wilayah Sukun" tone="amber">
          <p>{dataset.tpaProfile.penegasanSukun}</p>
          <p className="mt-2">
            Data sampah masuk TPA per kecamatan asal berstatus <strong>NA</strong> karena rincian WIS belum terbuka publik.
          </p>
        </InfoPopover>
      </div>

      {/* 3 Concise Highlight Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Timbulan Tertinggi"
          value={kpis.tertinggiTimbulan ? formatNumber(kpis.tertinggiTimbulan.tonHari) : 'NA'}
          unit="ton/hari"
          subtitle={
            kpis.tertinggiTimbulan
              ? `Kec. ${kpis.tertinggiTimbulan.nama} (${formatPercent(kpis.tertinggiTimbulan.kontribusiPersen)})`
              : 'Data tidak tersedia'
          }
          icon={TrendingUp}
          tone="emerald"
        />
        <KpiCard
          label="Per Kapita Tertinggi"
          value={
            kpis.tertinggiPerKapita ? formatNumber(kpis.tertinggiPerKapita.perKapitaKgHari) : 'NA'
          }
          unit="kg/jiwa/hr"
          subtitle={
            kpis.tertinggiPerKapita
              ? `Kec. ${kpis.tertinggiPerKapita.nama} · pusat komersial`
              : 'Data tidak tersedia'
          }
          icon={Users}
          tone="blue"
        />
        <KpiCard
          label="Rata-Rata Kota Malang"
          value={kpis.rataPerKapitaKgHari !== null ? formatNumber(kpis.rataPerKapitaKgHari) : 'NA'}
          unit="kg/jiwa/hr"
          subtitle={`Total ${formatNumber(kpis.totalTimbulanHari)} ton/hari (${formatInt(kpis.totalPenduduk)} jiwa)`}
          icon={Scale}
          tone="slate"
        />
      </div>

      {/* Interactive Chart + Live District Spotlight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {meta.label} per Kecamatan
              </h2>
              <p className="text-xs text-slate-500">
                Klik batang grafik untuk memilih kecamatan ({meta.unit})
              </p>
            </div>
            <SegmentedTabs
              value={metric}
              onChange={setMetric}
              ariaLabel="Pilih metrik grafik kecamatan"
              items={(Object.keys(METRIC_META) as ChartMetric[]).map((k) => ({
                id: k,
                label: METRIC_META[k].shortLabel,
              }))}
            />
          </div>

          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="nama"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v: number) =>
                    metric === 'tonTahun'
                      ? `${Math.round(v / 1000)}k`
                      : `${v}${metric === 'kontribusiPersen' ? '%' : ''}`
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(14, 90, 67, 0.06)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as {
                      nama: string;
                      value: number | null;
                      isNA: boolean;
                    };
                    return (
                      <div className="rounded-xl border border-[#E6ECE8] bg-white px-3.5 py-2.5 shadow-lg">
                        <p className="text-xs font-bold text-slate-900">{item.nama}</p>
                        <p className="mt-1 text-xs text-slate-600">
                          {meta.shortLabel}:{' '}
                          <strong className="tabular-nums text-[#0E5A43]">
                            {item.isNA
                              ? 'NA'
                              : `${formatNumber(item.value, meta.decimals)} ${meta.unit}`}
                          </strong>
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={72}
                  className="cursor-pointer"
                  onClick={(barData) => {
                    const id = (barData as { id?: string } | undefined)?.id;
                    if (id) setSelectedDistrictId(id);
                  }}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.isNA
                          ? '#CBD5E1'
                          : entry.id === selectedDistrictId
                            ? '#0E5A43'
                            : '#6EE7B7'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4">
          <DistrictDetailPanel
            district={selectedDistrict}
            kpi={selectedKpi}
            cityAvgPerKapita={kpis.rataPerKapitaKgHari}
            highestTonId={kpis.tertinggiTimbulan?.id}
            highestPerKapitaId={kpis.tertinggiPerKapita?.id}
            onNavigateToTpa={() => setActiveTab('tpa')}
          />
        </div>
      </div>

      {/* Clean Sortable Table */}
      <div className="print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-bold text-slate-900">
            Tabel Ringkas Lima Kecamatan (DLH {dataset.metadata.tahunDasar})
          </h3>
          <div className="no-print flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Urutkan kecamatan"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-xl border border-[#E6ECE8] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#0E5A43]"
            >
              <option value="tonHari">Urutkan: Timbulan Tertinggi</option>
              <option value="penduduk">Urutkan: Penduduk Terbanyak</option>
              <option value="perKapitaKgHari">Urutkan: Per Kapita Tertinggi</option>
              <option value="nama">Urutkan: Nama (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFBF9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Kecamatan</th>
                <th className="px-4 py-3 text-right">Penduduk</th>
                <th className="px-4 py-3 text-right">Ton/hari</th>
                <th className="px-4 py-3 text-right">Ton/tahun</th>
                <th className="px-4 py-3 text-right">Kontribusi</th>
                <th className="px-4 py-3 text-right">Per Kapita</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedRows.map((row) => {
                const isSelected = row.id === selectedDistrictId;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedDistrictId(row.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-[#0E5A43]" />
                        )}
                        {row.nama}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                      {formatInt(row.penduduk)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-slate-900">
                      {formatNumber(row.tonHari)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                      {formatNumber(row.tonTahun)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#0E5A43]">
                      {formatPercent(row.kontribusiPersen)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                      {row.perKapitaKgHari !== null
                        ? `${formatNumber(row.perKapitaKgHari)} kg/hr`
                        : 'NA'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={row.statusData} compact />
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-emerald-50/50 font-bold text-slate-900">
                <td className="px-5 py-3">Total Kota Malang</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatInt(kpis.totalPenduduk)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatNumber(kpis.totalTimbulanHari)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatNumber(kpis.totalTimbulanTahun)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">100,00%</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {kpis.rataPerKapitaKgHari !== null
                    ? `${formatNumber(kpis.rataPerKapitaKgHari)} kg/hr`
                    : 'NA'}
                </td>
                <td className="px-4 py-3 text-center">
                  <StatusBadge status="A" compact />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-[#FAFBF9] px-5 py-2.5 text-[11px] text-slate-500">
          Pembulatan DLH: jumlah 5 kecamatan = {formatNumber(kpis.sumDistrictHari)} t/hr (total resmi{' '}
          {formatNumber(kpis.totalTimbulanHari)} t/hr).
        </div>
      </div>
    </div>
  );
};
