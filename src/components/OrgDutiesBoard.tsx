import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  Lock,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { Member, OrgDutyEntry } from '../types';
import { canVerifyOrDeleteAll } from '../utils/permissions';

interface OrgDutiesBoardProps {
  orgDuties: OrgDutyEntry[];
  currentUser: Member;
  onAddOrgDuty: (entry: OrgDutyEntry) => void;
  onUpdateOrgDuty: (entry: OrgDutyEntry) => void;
  onDeleteOrgDuty: (id: string) => void;
}

export const OrgDutiesBoard: React.FC<OrgDutiesBoardProps> = ({
  orgDuties,
  currentUser,
  onAddOrgDuty,
  onUpdateOrgDuty,
  onDeleteOrgDuty,
}) => {
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<OrgDutyEntry | null>(null);

  const [roleTitle, setRoleTitle] = useState('');
  const [rankOrder, setRankOrder] = useState<number>(orgDuties.length + 1);
  const [dutiesText, setDutiesText] = useState('');
  const [manualNote, setManualNote] = useState('');

  const sorted = [...orgDuties]
    .sort((a, b) => a.rankOrder - b.rankOrder)
    .filter((d) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        d.roleTitle.toLowerCase().includes(q) ||
        d.duties.some((x) => x.toLowerCase().includes(q)) ||
        (d.manualNote || '').toLowerCase().includes(q)
      );
    });

  const openAddModal = () => {
    setEditingEntry(null);
    setRoleTitle('');
    setRankOrder(orgDuties.length + 1);
    setDutiesText('');
    setManualNote('');
    setModalOpen(true);
  };

  const openEditModal = (entry: OrgDutyEntry) => {
    setEditingEntry(entry);
    setRoleTitle(entry.roleTitle);
    setRankOrder(entry.rankOrder);
    setDutiesText(entry.duties.join('\n'));
    setManualNote(entry.manualNote || '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;
    const dutyLines = dutiesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const nowDate = new Date().toISOString().slice(0, 10);

    if (editingEntry) {
      onUpdateOrgDuty({
        ...editingEntry,
        roleTitle: roleTitle.trim(),
        rankOrder: Number(rankOrder) || 1,
        duties: dutyLines,
        manualNote: manualNote.trim(),
        updatedAt: nowDate,
        updatedBy: currentUser.fullName,
      });
    } else {
      onAddOrgDuty({
        id: `duty-${Date.now()}`,
        roleTitle: roleTitle.trim(),
        rankOrder: Number(rankOrder) || orgDuties.length + 1,
        duties: dutyLines,
        manualNote: manualNote.trim(),
        updatedAt: nowDate,
        updatedBy: currentUser.fullName,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Info + SA Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-extrabold text-[#431259] flex items-center gap-2">
            <Briefcase className="w-5 h-5" />
            Senarai Tugas Sebenar dalam Organisasi SIRMA
          </h3>
          <p className="text-xs text-slate-600">
            Bidang tugas rasmi bagi setiap jawatan dan unit dalam Jawatankuasa Penerbitan Majalah Sintesis (SIRMA) MRSM Kuantan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari jawatan atau tugas..."
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:border-[#431259] w-56"
            />
          </div>

          {isSuperAdmin ? (
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              Catat Tugas Organisasi (Manual SA)
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-semibold">
              <Lock className="w-3.5 h-3.5 text-[#431259]" />
              Suntingan & catatan manual hanya untuk Super Admin
            </span>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sorted.map((entry) => (
          <div
            key={entry.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-purple-300 shadow-sm p-5 flex flex-col justify-between gap-3 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-[#431259] text-amber-300 text-xs font-extrabold flex items-center justify-center shrink-0">
                    {entry.rankOrder}
                  </span>
                  <h4 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                    {entry.roleTitle}
                  </h4>
                </div>

                {isSuperAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(entry)}
                      title="Sunting & catat tugas secara manual (SA)"
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#431259] text-[11px] font-bold flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Sunting
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Padam senarai tugas "${entry.roleTitle}"?`
                          )
                        ) {
                          onDeleteOrgDuty(entry.id);
                        }
                      }}
                      title="Padam (SA)"
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {entry.duties.length > 0 ? (
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  {entry.duties.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs italic text-slate-400">
                  Belum ada perincian tugas dicatat.
                </p>
              )}

              {entry.manualNote && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
                  <div className="font-extrabold text-[11px] uppercase tracking-wide text-amber-800 flex items-center gap-1 mb-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Catatan Manual Super Admin
                  </div>
                  <p className="whitespace-pre-line">{entry.manualNote}</p>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
              <span>Dikemas kini oleh: {entry.updatedBy}</span>
              <span>{entry.updatedAt}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Super Admin Manual Entry / Edit Modal */}
      {modalOpen && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-6">
            <div className="bg-[#431259] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingEntry
                  ? 'Sunting Senarai Tugas Organisasi (Manual SA)'
                  : 'Catat Senarai Tugas Organisasi Baharu (Manual SA)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Jawatan / Unit dalam Organisasi *
                  </label>
                  <input
                    type="text"
                    required
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Contoh: Ketua Jurugambar / Penolong Editor"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold outline-none focus:border-[#431259]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Urutan Ranking
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={rankOrder}
                    onChange={(e) => setRankOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Senarai Tugas Sebenar (Taip secara manual — satu tugas setiap baris) *
                </label>
                <textarea
                  rows={6}
                  required
                  value={dutiesText}
                  onChange={(e) => setDutiesText(e.target.value)}
                  placeholder={
                    'Contoh:\nMerancang jadual rakaman foto semua program maktab.\nMenyusun fail gambar mengikut tarikh dan acara.\nMenyerahkan laporan bulanan kepada Guru Penasihat.'
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs leading-relaxed outline-none focus:border-[#431259]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ruang Catatan Manual Khas oleh Super Admin (Pilihan)
                </label>
                <textarea
                  rows={2}
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="Tambah arahan khas, penekanan tugas atau panduan tambahan daripada Guru Penasihat..."
                  className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-amber-50/40 text-xs outline-none focus:border-[#431259]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Simpan Tugas Organisasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
