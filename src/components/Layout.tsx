import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  Factory,
  FileText,
  LayoutDashboard,
  Menu,
  Recycle,
  Scale,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useSipasData, type NavTabId } from '../context/DataContext';

const NAV_ITEMS: {
  id: NavTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { id: 'kecamatan', label: 'Kecamatan', icon: BarChart3 },
  { id: 'neraca', label: 'Neraca', icon: Scale },
  { id: 'tpa', label: 'TPA & Fasilitas', icon: Factory },
  { id: 'kualitas', label: 'Data & Validasi', icon: ShieldCheck },
  { id: 'laporan', label: 'Laporan', icon: FileText },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    dataset,
    validation,
    toast,
    downloadXlsxTemplate,
  } = useSipasData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!statusOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStatusOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [statusOpen]);

  const handleSelectTab = (id: NavTabId) => {
    setActiveTab(id);
    setMobileOpen(false);
    setStatusOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const statusTone =
    validation.overallStatus === 'valid'
      ? {
          cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80',
          icon: CheckCircle2,
          text: `${validation.passCount}/6 Lolos`,
        }
      : validation.overallStatus === 'warning'
        ? {
            cls: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/80',
            icon: AlertTriangle,
            text: `${validation.warningCount} Peringatan`,
          }
        : {
            cls: 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100/80',
            icon: XCircle,
            text: `${validation.errorCount} Galat`,
          };

  const StatusIcon = statusTone.icon;

  return (
    <div className="min-h-screen bg-[#FAFBF9] text-slate-900">
      {/* Sticky Modern Civic Top Navbar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E6ECE8] bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#E6ECE8] p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E5A43] text-white shadow-xs">
                <Recycle className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tracking-tight text-slate-900">
                  SIPAS-Malang
                </span>
                <span className="block text-[11px] font-medium text-slate-500">
                  Portal Data Sampah Kota
                </span>
              </div>
            </button>
          </div>

          {/* Center Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 rounded-2xl border border-[#E6ECE8] bg-[#F5F8F6] p-1 lg:flex"
            aria-label="Navigasi SIPAS-Malang"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-[#0E5A43] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${active ? 'text-emerald-200' : 'text-slate-400'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Quick Status & Export */}
          <div className="flex items-center gap-2">
            <div ref={statusRef} className="relative">
              <button
                type="button"
                onClick={() => setStatusOpen((v) => !v)}
                aria-expanded={statusOpen}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${statusTone.cls}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                <span>{statusTone.text}</span>
              </button>

              {statusOpen && (
                <div className="fade-panel absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-[#E6ECE8] bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-slate-900">
                      Status Sumber &amp; Validasi
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-emerald-700">
                      {dataset.metadata.tahunDasar}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-slate-800">
                    {dataset.metadata.isOfficialBaseline
                      ? 'Baseline Resmi DLH 2024'
                      : 'Dataset Kustom Aktif'}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {dataset.metadata.sourceLabel}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {validation.naCount} item berstatus <strong>NA</strong> terjaga (NA &ne; 0).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('kualitas')}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E5A43] px-3 py-2 text-xs font-bold text-white hover:bg-[#0B4936]"
                  >
                    Buka Pusat Data &amp; Validasi
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={downloadXlsxTemplate}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6ECE8] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
              title="Unduh Workbook Google Sheets (.xlsx)"
            >
              <Download className="h-3.5 w-3.5 text-[#0E5A43]" />
              <span className="hidden sm:inline">.xlsx</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-white p-5 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0E5A43] text-white">
                    <Recycle className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">SIPAS-Malang</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                        active
                          ? 'bg-[#0E5A43] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <p className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              Smart Environment · Kota Malang
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="print-full mx-auto max-w-[1200px] px-4 py-7 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Clean 1-Line Civic Footer */}
      <footer className="no-print border-t border-[#E6ECE8] bg-white/60">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            <strong>SIPAS-Malang</strong> · Portal Data Persampahan Kota Malang (Bukan pengganti WIS TPA Supit Urang)
          </span>
          <span>Smart Environment · Kota Malang</span>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
            toast.tone === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : toast.tone === 'info'
                ? 'border-sky-200 bg-sky-50 text-sky-900'
                : 'border-emerald-200 bg-[#0E5A43] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};
