import React, { useState } from 'react';
import {
  ArrowRight,
  Database,
  Factory,
  Recycle,
  Scale,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { DistrictDetailPanel } from '../components/DistrictDetailPanel';
import { InfoPopover } from '../components/InfoPopover';
import { KpiCard } from '../components/KpiCard';
import { MalangMap } from '../components/MalangMap';
import { StatusBadge } from '../components/StatusBadge';
import { useSipasData } from '../context/DataContext';
import { formatInt, formatNumber, formatPercent } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const { dataset, kpis, setActiveTab } = useSipasData();
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('kedungkandang');

  const sortedDistricts = [...kpis.districtKpis].sort(
    (a, b) => (b.tonHari ?? -1) - (a.tonHari ?? -1)
  );
  const maxTonHari = Math.max(
    ...sortedDistricts.map((d) => d.tonHari ?? 0),
    1
  );

  const selectedDistrict =
    dataset.districts.find((d) => d.id === selectedDistrictId) ?? dataset.districts[0];
  const selectedKpi = kpis.districtKpis.find((d) => d.id === selectedDistrict.id);

  return (
    <div className="fade-panel space-y-6">
      {/* Compact Civic Storytelling Hero */}
      <section className="rounded-3xl border border-[#E6ECE8] bg-gradient-to-br from-[#0E5A43] via-[#136B50] to-[#1A7D5E] p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-50">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              {dataset.metadata.isOfficialBaseline
                ? `Data Resmi DLH Kota Malang ${dataset.metadata.tahunDasar} · Laporan Tahunan`
                : `${dataset.metadata.sourceLabel} · ${dataset.metadata.tahunDasar}`}
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
              Ke Mana {formatNumber(kpis.totalTimbulanHari)} Ton Sampah Kota Malang Pergi Setiap Hari?
            </h1>
            <p className="mt-1.5 text-sm text-emerald-50/90">
              Pantau timbulan sampah 5 kecamatan dan aliran akhirnya menuju TPA Supit Urang secara ringkas, interaktif, dan transparan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('kecamatan')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0E5A43] shadow-xs transition hover:bg-emerald-50"
            >
              Jelajahi 5 Kecamatan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('neraca')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Lihat Aliran ke TPA
            </button>
          </div>
        </div>
      </section>

      {/* 4 Airy Civic KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Timbulan Harian"
          value={formatNumber(kpis.totalTimbulanHari)}
          unit="ton/hari"
          subtitle={`${formatNumber(kpis.totalTimbulanTahun)} ton/thn · ${formatInt(kpis.totalPenduduk)} jiwa`}
          icon={Scale}
          tone="blue"
        />
        <KpiCard
          label="Sampah Dikurangi"
          value={formatPercent(kpis.tingkatPenguranganPersen)}
          subtitle={`${formatNumber(dataset.balance.penguranganTahun)} ton/tahun di hulu`}
          icon={TrendingDown}
          tone="emerald"
        />
        <KpiCard
          label="Berakhir di TPA"
          value={formatPercent(kpis.proporsiPemrosesanAkhirPersen)}
          subtitle={`${formatNumber(dataset.balance.pemrosesanAkhirTahun)} ton/thn ke Supit Urang`}
          badge="Beban Tinggi"
          icon={Factory}
          tone="amber"
          highlight
        />
        <KpiCard
          label="Tercatat Terkelola"
          value={formatPercent(kpis.tingkatTerkelolaPersen)}
          subtitle={`${formatInt(kpis.totalFasilitas)} unit fasilitas tingkat kota`}
          icon={Recycle}
          tone="emerald"
        />
      </section>

      {/* Interactive Cross-Filtered Map + District Spotlight */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Peta Sebaran 5 Kecamatan &amp; TPA Supit Urang
              </h2>
              <p className="text-xs text-slate-500">
                Klik wilayah pada peta atau daftar di samping untuk melihat sorotan kecamatan.
              </p>
            </div>
            <InfoPopover label="Info Peta" title="Cakupan Wilayah & TPA">
              Lima lingkaran menunjukkan data timbulan masing-masing kecamatan. Pin oranye{' '}
              <strong>TPA Supit Urang</strong> melayani seluruh Kota Malang, bukan hanya Kecamatan Sukun.
            </InfoPopover>
          </div>
          <MalangMap
            districts={dataset.districts}
            districtKpis={kpis.districtKpis}
            tpaProfile={dataset.tpaProfile}
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={setSelectedDistrictId}
            heightClass="h-[385px]"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          {/* Compact Clickable Ranking List */}
          <div className="rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Urutan Timbulan (ton/hari)
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('kecamatan')}
                className="text-xs font-semibold text-[#0E5A43] hover:underline"
              >
                Detail &rarr;
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {sortedDistricts.map((d) => {
                const pct = d.tonHari !== null ? (d.tonHari / maxTonHari) * 100 : 0;
                const isSelected = d.id === selectedDistrictId;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDistrictId(d.id)}
                    className={`block w-full rounded-xl px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'bg-emerald-50/80 ring-1 ring-[#0E5A43]/30'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {d.nama}
                        {d.id === 'sukun' && (
                          <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            TPA
                          </span>
                        )}
                      </span>
                      <span className="tabular-nums font-bold text-slate-900">
                        {formatNumber(d.tonHari)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isSelected ? 'bg-[#0E5A43]' : 'bg-emerald-500/75'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <DistrictDetailPanel
            district={selectedDistrict}
            kpi={selectedKpi}
            cityAvgPerKapita={kpis.rataPerKapitaKgHari}
            highestTonId={kpis.tertinggiTimbulan?.id}
            highestPerKapitaId={kpis.tertinggiPerKapita?.id}
            onNavigateToTpa={() => setActiveTab('tpa')}
          />
        </div>
      </section>

      {/* Bottom Concise Bento: Waste Flow Bar + Data Transparency */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ke Mana Sampah Berakhir? (Neraca {dataset.balance.tahun})
              </h3>
              <p className="text-xs text-slate-500">
                Total {formatNumber(dataset.balance.timbulanTahun)} ton/tahun
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('neraca')}
              className="text-xs font-semibold text-[#0E5A43] hover:underline"
            >
              Neraca &rarr;
            </button>
          </div>

          <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-emerald-600"
              style={{ width: `${kpis.tingkatPenguranganPersen ?? 0}%` }}
              title={`Pengurangan: ${formatPercent(kpis.tingkatPenguranganPersen)}`}
            />
            <div
              className="bg-sky-500"
              style={{ width: `${kpis.proporsiPengolahanBahanBakuPersen ?? 0}%` }}
              title={`Olah bahan baku: ${formatPercent(kpis.proporsiPengolahanBahanBakuPersen)}`}
            />
            <div
              className="bg-amber-500"
              style={{ width: `${kpis.proporsiPemrosesanAkhirPersen ?? 0}%` }}
              title={`TPA Supit Urang: ${formatPercent(kpis.proporsiPemrosesanAkhirPersen)}`}
            />
            <div
              className="bg-slate-400"
              style={{ width: `${kpis.belumTerkelolaPersen ?? 0}%` }}
              title={`Belum terkelola: ${formatPercent(kpis.belumTerkelolaPersen)}`}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-3 py-2">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Pengurangan
              </span>
              <strong className="tabular-nums text-emerald-900">
                {formatPercent(kpis.tingkatPenguranganPersen)}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-sky-50/70 px-3 py-2">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                Bahan Baku
              </span>
              <strong className="tabular-nums text-sky-900">
                {formatPercent(kpis.proporsiPengolahanBahanBakuPersen)}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-amber-50/80 px-3 py-2">
              <span className="flex items-center gap-1.5 font-medium text-amber-950">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                TPA Akhir
              </span>
              <strong className="tabular-nums text-amber-950">
                {formatPercent(kpis.proporsiPemrosesanAkhirPersen)}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-100/80 px-3 py-2">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                Belum Terkelola
              </span>
              <strong className="tabular-nums text-slate-800">
                {formatPercent(kpis.belumTerkelolaPersen)}
              </strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Transparansi &amp; Kelengkapan Data (NA &ne; 0)
              </h3>
              <p className="text-xs text-slate-500">
                Audit {kpis.variableCounts.total} variabel data publik Kota Malang
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('kualitas')}
              className="text-xs font-semibold text-[#0E5A43] hover:underline"
            >
              Audit Data &rarr;
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-emerald-50/70 p-2.5">
              <span className="block text-lg font-extrabold text-[#0E5A43] tabular-nums">
                {kpis.variableCounts.tersedia}
              </span>
              <span className="text-[11px] font-semibold text-emerald-900">Tersedia</span>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-2.5">
              <span className="block text-lg font-extrabold text-amber-700 tabular-nums">
                {kpis.variableCounts.parsial}
              </span>
              <span className="text-[11px] font-semibold text-amber-900">Parsial</span>
            </div>
            <div className="rounded-xl bg-slate-100 p-2.5">
              <span className="block text-lg font-extrabold text-slate-700 tabular-nums">
                {kpis.variableCounts.na}
              </span>
              <span className="text-[11px] font-semibold text-slate-700">Status NA</span>
            </div>
          </div>

          <div className="mt-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="flex items-center gap-2 text-slate-700">
                <Database className="h-3.5 w-3.5 text-slate-400" />
                Sampah masuk TPA per kecamatan (WIS)
              </span>
              <StatusBadge status="NA" compact />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="flex items-center gap-2 text-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                Perilaku pemilahan rumah tangga
              </span>
              <StatusBadge status="NA" compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
