import React, { useState } from 'react';
import {
  Archive,
  Download,
  CheckCircle2,
  Trash2,
  Search,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { ArchiveReport, Member } from '../types';
import { formatMalayDate } from '../data/calendar2027';
import { canDownloadAllArchives, canVerifyOrDeleteAll } from '../utils/permissions';
import { generateArchiveBundlePdf } from '../utils/pdfGenerators';

interface ArchiveSectionProps {
  archives: ArchiveReport[];
  currentUser: Member;
  onVerifyArchive: (id: string) => void;
  onDeleteArchive: (id: string) => void;
}

export const ArchiveSection: React.FC<ArchiveSectionProps> = ({
  archives,
  currentUser,
  onVerifyArchive,
  onDeleteArchive,
}) => {
  const canDownloadAll = canDownloadAllArchives(currentUser);
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');

  const filtered = archives.filter((a) => {
    if (catFilter !== 'ALL' && a.category !== catFilter) return false;
    if (
      search.trim() &&
      !`${a.title} ${a.summary} ${a.submittedBy}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <Archive className="w-6 h-6" />
            Arkib Aktiviti SIRMA 2027
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Pusat penyimpanan laporan tugasan, memo rasmi, minit mesyuarat dan rekod aktiviti Majalah Sintesis.
          </p>
        </div>

        {canDownloadAll ? (
          <button
            type="button"
            onClick={() => generateArchiveBundlePdf(filtered)}
            className="px-4 py-2.5 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-2 shadow-sm shrink-0"
          >
            <Download className="w-4 h-4 text-amber-300" />
            Muat Turun Semua Laporan Arkib (PDF)
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
            <Lock className="w-4 h-4 text-amber-700" />
            Muat turun kompilasi & pengesahan arkib hanya untuk Guru Penasihat (Super Admin)
          </div>
        )}
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tajuk laporan, kategori atau penghantar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:border-[#431259]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
        >
          <option value="ALL">Semua Kategori Arkib</option>
          <option value="Laporan Tugasan">Laporan Tugasan</option>
          <option value="Memo BKP SIRMA">Memo BKP SIRMA</option>
          <option value="Minit Mesyuarat">Minit Mesyuarat</option>
          <option value="Laporan Aktiviti">Laporan Aktiviti</option>
        </select>
      </div>

      {/* Archive Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Tiada rekod arkib ditemui.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold bg-purple-100 text-[#431259] px-2.5 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {formatMalayDate(item.date)} • Oleh: {item.submittedBy}
                    </span>
                    {item.verifiedBySuperAdmin ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3.5 h-3.5" /> Disahkan Penasihat
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                        Menunggu Pengesahan
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="text-xs font-medium text-slate-700">{item.summary}</p>
                  <p className="text-xs text-slate-500">{item.details}</p>
                </div>

                {isSuperAdmin && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => generateArchiveBundlePdf([item])}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                    {!item.verifiedBySuperAdmin && (
                      <button
                        type="button"
                        onClick={() => onVerifyArchive(item.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Sahkan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Padam rekod arkib "${item.title}"?`)) {
                          onDeleteArchive(item.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
