import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudDownload,
  Database,
  Download,
  FileSpreadsheet,
  Layers,
  PencilLine,
  RotateCcw,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react';
import { InfoPopover } from '../components/InfoPopover';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { StatusBadge } from '../components/StatusBadge';
import { WorkflowStepper } from '../components/WorkflowStepper';
import { useSipasData } from '../context/DataContext';
import type { DataStatus } from '../types/sipas';

type QualityView = 'sync' | 'validasi' | 'variabel';
type IngestionTab = 'sheets' | 'upload' | 'manual';
type VarFilter = 'ALL' | DataStatus;

export const KualitasDataPage: React.FC = () => {
  const {
    dataset,
    kpis,
    validation,
    syncing,
    syncError,
    lastSyncSummary,
    defaultSheetUrl,
    syncFromGoogleSheet,
    importFromFile,
    updateDistrictManual,
    resetToBaseline,
    downloadXlsxTemplate,
  } = useSipasData();

  const [view, setView] = useState<QualityView>('sync');
  const [ingestionTab, setIngestionTab] = useState<IngestionTab>('sheets');
  const [sheetUrl, setSheetUrl] = useState(
    dataset.metadata.sheetUrl ?? defaultSheetUrl
  );
  const [sheetTarget, setSheetTarget] = useState<'timbulan' | 'neraca'>('timbulan');
  const [varFilter, setVarFilter] = useState<VarFilter>('ALL');

  const [editDistrictId, setEditDistrictId] = useState(dataset.districts[0]?.id ?? 'blimbing');
  const selectedEditDistrict =
    dataset.districts.find((d) => d.id === editDistrictId) ?? dataset.districts[0];

  const [pendudukInput, setPendudukInput] = useState('');
  const [tonHariInput, setTonHariInput] = useState('');
  const [tonTahunInput, setTonTahunInput] = useState('');

  useEffect(() => {
    if (!selectedEditDistrict) return;
    setPendudukInput(
      selectedEditDistrict.penduduk !== null ? String(selectedEditDistrict.penduduk) : 'NA'
    );
    setTonHariInput(
      selectedEditDistrict.tonHari !== null ? String(selectedEditDistrict.tonHari) : 'NA'
    );
    setTonTahunInput(
      selectedEditDistrict.tonTahun !== null ? String(selectedEditDistrict.tonTahun) : 'NA'
    );
  }, [selectedEditDistrict]);

  const filteredVariables =
    varFilter === 'ALL'
      ? dataset.variables
      : dataset.variables.filter((v) => v.status === varFilter);

  const handleSheetSync = async (e: React.FormEvent) => {
    e.preventDefault();
    await syncFromGoogleSheet(sheetUrl, sheetTarget);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await importFromFile(file);
    e.target.value = '';
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditDistrict) return;
    updateDistrictManual(selectedEditDistrict.id, {
      pendudukRaw: pendudukInput,
      tonHariRaw: tonHariInput,
      tonTahunRaw: tonTahunInput,
    });
  };

  return (
    <div className="fade-panel space-y-6">
      {/* Header & Compact Validation Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Pusat Data, Sinkronisasi &amp; Validasi
          </h1>
          <p className="text-xs text-slate-500">
            Tarik data Google Sheets, unggah template, atau audit kelengkapan variabel Kota Malang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
            {validation.passCount}/6 Aturan Lolos
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {validation.naCount} NA Terlindungi
          </span>
          {!dataset.metadata.isOfficialBaseline && (
            <button
              type="button"
              onClick={resetToBaseline}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3 w-3" />
              Reset DLH 2024
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs */}
      <SegmentedTabs
        value={view}
        onChange={setView}
        ariaLabel="Sub-halaman data dan validasi"
        items={[
          { id: 'sync', label: 'Sinkronisasi & Uji Data', icon: CloudDownload },
          {
            id: 'validasi',
            label: 'Validasi & Alur Kerja',
            badge: `${validation.passCount}/6`,
            icon: ShieldCheck,
          },
          {
            id: 'variabel',
            label: '9 Variabel & 5 Pilar',
            badge: kpis.variableCounts.total,
            icon: Layers,
          },
        ]}
      />

      {view === 'sync' && (
        <div className="fade-panel space-y-5">
          <div className="rounded-2xl border border-[#E6ECE8] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIngestionTab('sheets')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    ingestionTab === 'sheets'
                      ? 'bg-[#0E5A43] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <CloudDownload className="h-3.5 w-3.5" />
                  Google Sheets (CSV)
                </button>
                <button
                  type="button"
                  onClick={() => setIngestionTab('upload')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    ingestionTab === 'upload'
                      ? 'bg-[#0E5A43] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Unggah (.xlsx / .csv)
                </button>
                <button
                  type="button"
                  onClick={() => setIngestionTab('manual')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    ingestionTab === 'manual'
                      ? 'bg-[#0E5A43] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <PencilLine className="h-3.5 w-3.5" />
                  Editor &amp; Uji NA &ne; 0
                </button>
              </div>

              <InfoPopover label="Cara Publish CSV" title="Format Tautan Google Sheets">
                Di Google Sheets pilih <strong>File &rarr; Bagikan &rarr; Publikasikan ke web &rarr; Comma-separated values (.csv)</strong>. Sel kosong atau <code>NA</code> selalu dijaga sebagai <code>NA</code>.
              </InfoPopover>
            </div>

            {syncError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
                <strong>Gagal Sinkron:</strong> {syncError}
              </div>
            )}

            {lastSyncSummary && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-950">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>Sinkronisasi Berhasil ({lastSyncSummary.rowsRead} baris)</strong>
                  <span className="font-mono text-[11px] text-emerald-800">
                    {new Date(lastSyncSummary.syncedAt).toLocaleString('id-ID')}
                  </span>
                </div>
                {lastSyncSummary.derivedColumnNotices.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-amber-900">
                    {lastSyncSummary.derivedColumnNotices[0]}
                  </p>
                )}
              </div>
            )}

            {ingestionTab === 'sheets' && (
              <form onSubmit={handleSheetSync} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      URL CSV Publik Google Sheets
                    </label>
                    <input
                      type="url"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0E5A43] focus:bg-white"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Target Tabel
                    </label>
                    <select
                      value={sheetTarget}
                      onChange={(e) => setSheetTarget(e.target.value as 'timbulan' | 'neraca')}
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0E5A43] focus:bg-white"
                    >
                      <option value="timbulan">timbulan_kecamatan</option>
                      <option value="neraca">neraca_sampah</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={downloadXlsxTemplate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE8] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Template .xlsx
                  </button>
                  <button
                    type="submit"
                    disabled={syncing}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E5A43] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B4936] disabled:opacity-60"
                  >
                    <CloudDownload className="h-3.5 w-3.5" />
                    {syncing ? 'Menarik Data...' : 'Tarik & Validasi Data'}
                  </button>
                </div>
              </form>
            )}

            {ingestionTab === 'upload' && (
              <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#FAFBF9] p-6 text-center">
                <FileSpreadsheet className="h-8 w-8 text-[#0E5A43]" />
                <p className="mt-2 text-sm font-bold text-slate-900">
                  Unggah Workbook Excel (.xlsx) atau CSV Terstandar
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Tab <code>timbulan_kecamatan</code> dan <code>neraca_sampah</code> langsung divalidasi otomatis.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <label className="cursor-pointer rounded-xl bg-[#0E5A43] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B4936]">
                    Pilih File (.xlsx / .csv)
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={downloadXlsxTemplate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE8] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Template .xlsx
                  </button>
                </div>
              </div>
            )}

            {ingestionTab === 'manual' && (
              <form onSubmit={handleManualSave} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Kecamatan
                    </label>
                    <select
                      value={editDistrictId}
                      onChange={(e) => setEditDistrictId(e.target.value)}
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0E5A43]"
                    >
                      {dataset.districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Penduduk (jiwa)
                    </label>
                    <input
                      type="text"
                      value={pendudukInput}
                      onChange={(e) => setPendudukInput(e.target.value)}
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-[#0E5A43] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Timbulan (ton/hari)
                    </label>
                    <input
                      type="text"
                      value={tonHariInput}
                      onChange={(e) => setTonHariInput(e.target.value)}
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-[#0E5A43] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Timbulan (ton/tahun)
                    </label>
                    <input
                      type="text"
                      value={tonTahunInput}
                      onChange={(e) => setTonTahunInput(e.target.value)}
                      className="w-full rounded-xl border border-[#E6ECE8] bg-[#FAFBF9] px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-[#0E5A43] focus:bg-white"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Ketik <code>NA</code> untuk menguji penjagaan <strong>NA &ne; 0</strong>.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetToBaseline}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0E5A43] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B4936]"
                    >
                      Simpan &amp; Validasi
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Compact 6-Rule Status Strip */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {validation.checks.map((c) => {
              const isPass = c.status === 'pass';
              const isWarn = c.status === 'warning';
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setView('validasi')}
                  className="flex items-center justify-between rounded-xl border border-[#E6ECE8] bg-white px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-300"
                >
                  <span className="truncate font-semibold text-slate-800">{c.title}</span>
                  {isPass ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : isWarn ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === 'validasi' && (
        <div className="fade-panel space-y-5">
          <WorkflowStepper metadata={dataset.metadata} validation={validation} />

          <div className="print-card rounded-2xl border border-[#E6ECE8] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Hasil Pemeriksaan 6 Aturan Validasi Otomatis
                </h2>
                <p className="text-xs text-slate-500">
                  Memeriksa tahun, satuan (&times;365), cakupan wilayah, sumber, NA &ne; 0, dan pembulatan.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {validation.checks.map((check) => {
                const isPass = check.status === 'pass';
                const isWarn = check.status === 'warning';
                return (
                  <div
                    key={check.id}
                    className={`rounded-xl border p-4 ${
                      isPass
                        ? 'border-emerald-200/70 bg-emerald-50/30'
                        : isWarn
                          ? 'border-amber-200 bg-amber-50/40'
                          : 'border-red-200 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{check.title}</p>
                      {isPass ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : isWarn ? (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{check.summary}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {view === 'variabel' && (
        <div className="fade-panel space-y-5">
          {/* 9 Variables */}
          <div className="print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#0E5A43]" />
                <h3 className="text-sm font-bold text-slate-900">
                  Audit {kpis.variableCounts.total} Variabel Data Sekunder
                </h3>
              </div>
              <div className="no-print flex flex-wrap gap-1.5">
                {(['ALL', 'A', 'P', 'NA'] as VarFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setVarFilter(f)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      varFilter === f
                        ? 'bg-[#0E5A43] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f === 'ALL' ? 'Semua' : f === 'A' ? 'Tersedia' : f === 'P' ? 'Parsial' : 'NA'}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFBF9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Variabel</th>
                    <th className="px-4 py-3">Indikator</th>
                    <th className="px-4 py-3">Cakupan</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-5 py-3">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVariables.map((v) => (
                    <tr key={v.no} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3 font-semibold text-slate-900">{v.variabel}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">{v.indikator}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{v.cakupan}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={v.status} showCode />
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">{v.catatan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5 Pillars + 5x5 Matrix */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
              <div className="border-b border-slate-100 px-5 py-3.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Kesiapan 5 Pilar Smart City
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBF9] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Pilar</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Arah Solusi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dataset.pillars.map((p) => (
                      <tr key={p.pilar}>
                        <td className="px-4 py-2.5 font-bold text-slate-900">{p.pilar}</td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={p.ketersediaanData} showCode />
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#0E5A43]">{p.arahSolusi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="print-card overflow-hidden rounded-2xl border border-[#E6ECE8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <h3 className="text-sm font-bold text-slate-900">Matriks Bukti 5 &times; 5</h3>
                <InfoPopover label="Bukan Peringkat" title="Catatan Matriks Bukti">
                  Matriks ini memetakan ketersediaan bukti sekunder publik (bukan skor kesiapan antarkecamatan).
                </InfoPopover>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBF9] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Pilar</th>
                      <th className="px-2 py-2.5 text-center">Blm</th>
                      <th className="px-2 py-2.5 text-center">Kdk</th>
                      <th className="px-2 py-2.5 text-center">Klj</th>
                      <th className="px-2 py-2.5 text-center">Lwk</th>
                      <th className="px-2 py-2.5 text-center">Skn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dataset.pillarMatrix.map((row) => (
                      <tr key={row.pilar}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{row.pilar}</td>
                        {(['Blimbing', 'Kedungkandang', 'Klojen', 'Lowokwaru', 'Sukun'] as const).map(
                          (kec) => (
                            <td key={kec} className="px-2 py-2.5 text-center">
                              <StatusBadge status={row[kec]} compact />
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
