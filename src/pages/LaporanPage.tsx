import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Printer,
  Target,
} from 'lucide-react';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { useSipasData } from '../context/DataContext';
import {
  BIBLIOGRAPHY,
  IMPLEMENTATION_STAGES,
  PRIORITY_PROGRAMS,
  SWOT_ITEMS,
  TOWS_STRATEGIES,
} from '../data/baseline2024';
import { formatInt, formatNumber, formatPercent } from '../utils/format';

type LaporanView = 'ringkasan' | 'swot' | 'program';

export const LaporanPage: React.FC = () => {
  const {
    dataset,
    kpis,
    validation,
    downloadXlsxTemplate,
    downloadTimbulanCsv,
    downloadNeracaCsv,
  } = useSipasData();
  const [view, setView] = useState<LaporanView>('ringkasan');

  return (
    <div className="fade-panel space-y-6">
      {/* Export Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
            Laporan, Strategi &amp; Ekspor
          </h1>
          <p className="text-xs text-slate-500">
            Unduh data terstandar Google Sheets atau cetak ringkasan eksekutif PDF.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadXlsxTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E5A43] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B4936]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Workbook .xlsx
          </button>
          <button
            type="button"
            onClick={downloadTimbulanCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE8] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV Timbulan
          </button>
          <button
            type="button"
            onClick={downloadNeracaCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE8] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV Neraca
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak / PDF
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <SegmentedTabs
        value={view}
        onChange={setView}
        ariaLabel="Sub-halaman laporan dan strategi"
        items={[
          { id: 'ringkasan', label: 'Ringkasan Eksekutif', icon: FileText },
          { id: 'swot', label: 'SWOT & TOWS', icon: Layers },
          { id: 'program', label: 'Program & Pustaka', icon: Target },
        ]}
      />

      {view === 'ringkasan' && (
        <div className="fade-panel print-card rounded-2xl border border-[#E6ECE8] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E5A43]">
                Ringkasan Eksekutif SIPAS-Malang
              </span>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                Tata Kelola Data Persampahan Kota Malang ({dataset.metadata.tahunDasar})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {dataset.metadata.sourceLabel} · {validation.passCount}/6 aturan validasi lolos
              </p>
            </div>
            <div className="text-right text-xs text-slate-500">
              <div>Smart Environment</div>
              <div className="font-semibold text-slate-700">Kota Malang</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#FAFBF9] p-3.5 ring-1 ring-[#E6ECE8]">
              <span className="text-[11px] font-semibold text-slate-500">Penduduk (5 Kec.)</span>
              <p className="mt-1 tabular-nums text-base font-extrabold text-slate-900">
                {formatInt(kpis.totalPenduduk)} jiwa
              </p>
            </div>
            <div className="rounded-xl bg-[#FAFBF9] p-3.5 ring-1 ring-[#E6ECE8]">
              <span className="text-[11px] font-semibold text-slate-500">Data Timbulan</span>
              <p className="mt-1 tabular-nums text-base font-extrabold text-slate-900">
                {formatNumber(kpis.totalTimbulanHari)} ton/hr
              </p>
            </div>
            <div className="rounded-xl bg-[#FAFBF9] p-3.5 ring-1 ring-[#E6ECE8]">
              <span className="text-[11px] font-semibold text-slate-500">Sampah Terkelola</span>
              <p className="mt-1 tabular-nums text-base font-extrabold text-[#0E5A43]">
                {formatPercent(kpis.tingkatTerkelolaPersen)}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/75 p-3.5 ring-1 ring-amber-200/70">
              <span className="text-[11px] font-semibold text-amber-800">Pemrosesan Akhir TPA</span>
              <p className="mt-1 tabular-nums text-base font-extrabold text-amber-950">
                {formatNumber(dataset.balance.pemrosesanAkhirTahun)} t/thn
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            Berdasarkan data resmi DLH Kota Malang tahun {dataset.metadata.tahunDasar}, timbulan sampah kota mencapai{' '}
            <strong>{formatNumber(kpis.totalTimbulanHari)} ton/hari</strong> ({formatNumber(kpis.totalTimbulanTahun)} ton/tahun), dengan kontribusi tertinggi di{' '}
            <strong>{kpis.tertinggiTimbulan?.nama ?? 'NA'}</strong> ({formatPercent(kpis.tertinggiTimbulan?.kontribusiPersen ?? null)}) dan terendah di{' '}
            <strong>{kpis.terendahTimbulan?.nama ?? 'NA'}</strong> ({formatPercent(kpis.terendahTimbulan?.kontribusiPersen ?? null)}). Beban pemrosesan akhir di TPA Supit Urang masih sebesar{' '}
            <strong>{formatNumber(dataset.balance.pemrosesanAkhirTahun)} ton/tahun</strong> ({formatPercent(kpis.proporsiPemrosesanAkhirPersen)}), sedangkan data masuk TPA per kecamatan dan perilaku pemilahan rumah tangga ditandai <strong>NA</strong> (NA &ne; 0).
          </p>
        </div>
      )}

      {view === 'swot' && (
        <div className="fade-panel grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-bold text-slate-900">Matriks Analisis SWOT</h3>
            <div className="mt-3 space-y-2.5">
              {SWOT_ITEMS.map((item) => (
                <div key={item.komponen} className="rounded-xl bg-[#FAFBF9] p-3.5 ring-1 ring-[#E6ECE8]">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.komponen === 'Strengths'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.komponen === 'Weaknesses'
                          ? 'bg-amber-100 text-amber-800'
                          : item.komponen === 'Opportunities'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.komponen} ({item.labelId})
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {item.hasilIdentifikasi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-bold text-slate-900">Matriks Strategi TOWS</h3>
            <p className="text-xs text-slate-500">
              Prioritas utama: sistem pemantauan berbasis data terbuka.
            </p>
            <div className="mt-3 space-y-2.5">
              {TOWS_STRATEGIES.map((t) => (
                <div key={t.strategi} className="rounded-xl bg-[#FAFBF9] p-3.5 ring-1 ring-[#E6ECE8]">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#0E5A43] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      Strategi {t.strategi}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">{t.nama}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{t.rumusan}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'program' && (
        <div className="fade-panel space-y-5">
          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#0E5A43]" />
              <h3 className="text-sm font-bold text-slate-900">
                4 Program Prioritas Pemkot Malang
              </h3>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {PRIORITY_PROGRAMS.map((prog) => (
                <div
                  key={prog.no}
                  className="rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {prog.no}. {prog.program}
                    </span>
                    {prog.prioritasAwal && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#0E5A43]">
                        Prioritas Awal
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{prog.bentukImplementasi}</p>
                  <p className="mt-1 text-[11px] font-semibold text-[#0E5A43]">
                    Target: {prog.hasilDiharapkan}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <h3 className="text-sm font-bold text-slate-900">5 Tahap Implementasi</h3>
              <ol className="mt-3 space-y-2 text-xs text-slate-700">
                {IMPLEMENTATION_STAGES.map((s) => (
                  <li key={s.no} className="rounded-xl bg-[#FAFBF9] px-3 py-2 ring-1 ring-[#E6ECE8]">
                    <strong className="text-slate-900">
                      {s.no}. {s.kegiatan}:
                    </strong>{' '}
                    {s.hasil}
                  </li>
                ))}
              </ol>
            </div>

            <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#0E5A43]" />
                <h3 className="text-sm font-bold text-slate-900">Daftar Pustaka Resmi</h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                {BIBLIOGRAPHY.map((b) => (
                  <li key={b.id} className="rounded-xl bg-[#FAFBF9] px-3 py-2 ring-1 ring-[#E6ECE8]">
                    {b.sitasi}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
