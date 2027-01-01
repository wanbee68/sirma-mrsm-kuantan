import React, { useState } from 'react';
import { StickyNote, Plus, Pin, Trash2, Download, Send } from 'lucide-react';
import { Member, NoteItem } from '../types';
import { formatMalayDate } from '../data/calendar2027';
import { canVerifyOrDeleteAll } from '../utils/permissions';
import { generateNotesReportPdf } from '../utils/pdfGenerators';

const TARGET_AUDIENCE_OPTIONS = [
  'Guru Penasihat (Super Admin)',
  'Pengerusi',
  'Presiden / Ketua Editor',
  'Timbalan Ketua Pengarang',
  'Setiausaha',
  'Unit Jurugambar',
  'Unit Juruvideografi',
  'Unit Pereka Bentuk',
  'Unit Jualan dan Pengedaran',
  'Semua Ahli SIRMA',
];

interface NotesSectionProps {
  notes: NoteItem[];
  currentUser: Member;
  onAddNote: (note: NoteItem) => void;
  onDeleteNote: (id: string) => void;
  onTogglePinNote: (id: string) => void;
  onLogNotesPdfArchive?: (count: number) => void;
}

export const NotesSection: React.FC<NotesSectionProps> = ({
  notes,
  currentUser,
  onAddNote,
  onDeleteNote,
  onTogglePinNote,
  onLogNotesPdfArchive,
}) => {
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetAudience, setTargetAudience] = useState(
    'Guru Penasihat (Super Admin)'
  );
  const [category, setCategory] = useState<NoteItem['category']>('Umum');
  const [filterCat, setFilterCat] = useState<string>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddNote({
      id: `note-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      targetAudience,
      category,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      createdAt: new Date().toISOString().slice(0, 10),
      pinned: false,
    });
    setTitle('');
    setContent('');
  };

  const sorted = [...notes]
    .filter((n) => (filterCat === 'ALL' ? true : n.category === filterCat))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const handleDownloadNotesPdf = async () => {
    await generateNotesReportPdf(
      sorted,
      `${currentUser.fullName} (${currentUser.position})`
    );
    onLogNotesPdfArchive?.(sorted.length);
  };

  const badgeStyle = (cat: NoteItem['category']) => {
    switch (cat) {
      case 'Masalah Tugasan':
      case 'Tindakan Segera':
        return 'bg-red-100 text-red-800';
      case 'Idea Majalah':
        return 'bg-purple-100 text-[#431259]';
      case 'Peringatan':
        return 'bg-amber-100 text-amber-900';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <StickyNote className="w-6 h-6" />
            Ruang Catatan & Nota Tindakan SIRMA
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Nota ditulis oleh semua ahli sebagai rujukan atau tindakan pihak lain (Penasihat, Presiden/Ketua Editor atau ahli lain).
          </p>
        </div>

        {isSuperAdmin && (
          <button
            type="button"
            onClick={handleDownloadNotesPdf}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-2 shadow-sm shrink-0"
          >
            <Download className="w-4 h-4" />
            Jana Rekod PDF Laporan Catatan
          </button>
        )}
      </div>

      {/* Add Note Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tajuk nota / rujukan tindakan..."
            className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold outline-none focus:border-[#431259]"
          />
          <select
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            className="px-3 py-2 rounded-xl border border-purple-200 bg-purple-50/40 text-xs font-bold text-[#431259]"
          >
            {TARGET_AUDIENCE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                Untuk: {t}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as NoteItem['category'])}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
          >
            <option value="Umum">Umum</option>
            <option value="Tindakan Segera">Tindakan Segera</option>
            <option value="Masalah Tugasan">Masalah Tugasan</option>
            <option value="Idea Majalah">Idea Majalah</option>
            <option value="Peringatan">Peringatan</option>
          </select>
        </div>

        <textarea
          rows={2}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis nota untuk tindakan Penasihat, Presiden/Ketua Editor atau ahli-ahli lain sebagai rujukan..."
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:border-[#431259]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              'ALL',
              'Umum',
              'Tindakan Segera',
              'Masalah Tugasan',
              'Idea Majalah',
              'Peringatan',
            ].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCat(c)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  filterCat === c
                    ? 'bg-[#431259] text-amber-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {c === 'ALL' ? 'Semua' : c}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            Hantar Nota Catatan
          </button>
        </div>
      </form>

      {/* Notes Grid */}
      {sorted.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-1.5">
          <p className="text-sm font-bold text-slate-700">
            Belum ada catatan direkodkan.
          </p>
          <p className="text-xs text-slate-500">
            Gunakan borang di atas untuk menulis nota tindakan kepada Penasihat, Presiden/Ketua Editor atau ahli SIRMA lain.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((note) => (
          <div
            key={note.id}
            className={`rounded-2xl border p-4 shadow-sm flex flex-col justify-between gap-3 ${
              note.pinned
                ? 'bg-amber-50/70 border-amber-300'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${badgeStyle(
                    note.category
                  )}`}
                >
                  {note.category}
                </span>
                <div className="flex items-center gap-1">
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => onTogglePinNote(note.id)}
                      title={note.pinned ? 'Nyahsemat' : 'Semat catatan'}
                      className={`p-1 rounded-lg ${
                        note.pinned
                          ? 'text-amber-700 bg-amber-200/70'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {(isSuperAdmin || note.authorId === currentUser.id) && (
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      title="Padam catatan"
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#431259] bg-purple-100/80 px-2 py-0.5 rounded-md">
                <Send className="w-3 h-3" />
                Untuk Tindakan: {note.targetAudience || 'Semua Ahli SIRMA'}
              </div>

              <h4 className="font-extrabold text-sm text-slate-900">
                {note.title}
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {note.content}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2 text-[10px] text-slate-500">
              <span className="truncate">
                Oleh:{' '}
                <strong className="text-slate-700">{note.authorName}</strong>
              </span>
              <span className="shrink-0">{formatMalayDate(note.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
