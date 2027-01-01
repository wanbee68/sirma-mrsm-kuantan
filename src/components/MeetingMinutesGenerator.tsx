import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Send,
  Users,
  CheckCircle2,
  ClipboardList,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import {
  AbsenteeEntry,
  AttendeeEntry,
  MeetingMinute,
  Member,
  MinuteAgendaSection,
} from '../types';
import { formatMalayDate } from '../data/calendar2027';
import { generateMeetingMinutePdf } from '../utils/pdfGenerators';
import { SignaturePad } from './SignaturePad';

interface MeetingMinutesGeneratorProps {
  minutes: MeetingMinute[];
  members: Member[];
  secretaryNames: string[];
  canAuthor: boolean;
  isSuperAdmin: boolean;
  onAddMinute: (minute: MeetingMinute) => void;
  onDeleteMinute: (id: string) => void;
  onVerifyMinute: (id: string) => void;
  onAddSecretaryName: (name: string) => void;
}

const DEFAULT_SECTIONS: MinuteAgendaSection[] = [
  {
    code: '1.0',
    title: 'Alu-aluan Pengerusi',
    tableHeading: 'Kata alu-aluan.',
    items: ['', ''], // 1.1 catatan alu-aluan, 1.2 perkara berkait (hilangkan jika tiada)
    action: 'Makluman',
  },
  {
    code: '2.0',
    title: 'Pembentangan perkara lepas',
    tableHeading: 'Pembentangan perkara lepas',
    items: [''],
    action: '',
  },
  {
    code: '3.0',
    title: 'Perbincangan',
    tableHeading: 'Perbincangan',
    items: [''],
    action: '-',
  },
  {
    code: '4.0',
    title: 'Hal-hal lain',
    tableHeading: 'Hal-hal lain',
    items: [''],
    action: '',
  },
  {
    code: '5.0',
    title: 'Penutup',
    tableHeading: 'Penutup',
    items: [''],
    action: '',
  },
];

const PLACEHOLDERS_BY_CODE: Record<string, string[]> = {
  '1.0': [
    'Masukkan catatan alu-aluan Pengerusi...',
    'Perkara berkait (biarkan kosong — akan hilang secara automatik jika tiada)...',
  ],
  '2.0': ['Masukkan catatan perkara lepas yang dibentangkan...'],
  '3.0': ['Masukkan perkara yang dibincangkan...'],
  '4.0': ['Masukkan hal-hal lain...'],
  '5.0': [
    'Masukkan penutup, masa mesyuarat ditangguhkan serta tarikh & masa mesyuarat akan datang...',
  ],
};

export const MeetingMinutesGenerator: React.FC<MeetingMinutesGeneratorProps> = ({
  minutes,
  members,
  secretaryNames,
  canAuthor,
  isSuperAdmin,
  onAddMinute,
  onDeleteMinute,
  onVerifyMinute,
  onAddSecretaryName,
}) => {
  const [session, setSession] = useState('26/27');
  const [bilNumber, setBilNumber] = useState(String(minutes.length + 1));
  const [year, setYear] = useState('2027');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');

  // 6 clean active manual rows (use "Isi Semua Ahli SIRMA" button to populate automatically)
  const [presentMembers, setPresentMembers] = useState<AttendeeEntry[]>([
    { name: '', position: '' },
    { name: '', position: '' },
    { name: '', position: '' },
    { name: '', position: '' },
    { name: '', position: '' },
    { name: '', position: '' },
  ]);

  // Absent rows ("Tidak hadir: Nama Ahli | Sebab Tidak Hadir")
  const [absentMembers, setAbsentMembers] = useState<AbsenteeEntry[]>([
    { name: '', reason: '' },
    { name: '', reason: '' },
  ]);

  const [sections, setSections] = useState<MinuteAgendaSection[]>(
    DEFAULT_SECTIONS.map((s) => ({ ...s, items: [...s.items] }))
  );

  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [preparedByName, setPreparedByName] = useState(
    secretaryNames[0] || 'Suci'
  );
  const [preparedByTitle, setPreparedByTitle] = useState<
    'Setiausaha' | 'Penolong Setiausaha'
  >('Setiausaha');
  const [addingSecName, setAddingSecName] = useState(false);
  const [newSecName, setNewSecName] = useState('');
  const [toast, setToast] = useState('');

  // Helpers for present members
  const updatePresent = (
    idx: number,
    field: keyof AttendeeEntry,
    value: string
  ) => {
    setPresentMembers((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addPresentRow = () => {
    setPresentMembers((prev) => [...prev, { name: '', position: '' }]);
  };

  const removePresentRow = (idx: number) => {
    setPresentMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const fillAllFromRoster = () => {
    setPresentMembers(
      members
        .filter((m) => m.active)
        .map((m) => ({ name: m.fullName, position: m.position }))
    );
  };

  // Helpers for absent members
  const updateAbsent = (
    idx: number,
    field: keyof AbsenteeEntry,
    value: string
  ) => {
    setAbsentMembers((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addAbsentRow = () => {
    setAbsentMembers((prev) => [...prev, { name: '', reason: '' }]);
  };

  const removeAbsentRow = (idx: number) => {
    setAbsentMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  // Helpers for Agenda sections & Tindakan
  const updateSectionItem = (secIdx: number, itemIdx: number, val: string) => {
    setSections((prev) =>
      prev.map((sec, i) =>
        i === secIdx
          ? {
              ...sec,
              items: sec.items.map((it, j) => (j === itemIdx ? val : it)),
            }
          : sec
      )
    );
  };

  const addSectionItem = (secIdx: number) => {
    setSections((prev) =>
      prev.map((sec, i) =>
        i === secIdx ? { ...sec, items: [...sec.items, ''] } : sec
      )
    );
  };

  const removeSectionItem = (secIdx: number, itemIdx: number) => {
    setSections((prev) =>
      prev.map((sec, i) =>
        i === secIdx && sec.items.length > 1
          ? { ...sec, items: sec.items.filter((_, j) => j !== itemIdx) }
          : sec
      )
    );
  };

  const updateSectionAction = (secIdx: number, action: string) => {
    setSections((prev) =>
      prev.map((sec, i) => (i === secIdx ? { ...sec, action } : sec))
    );
  };

  const buildCurrentMinute = (): MeetingMinute => ({
    id: `min-${Date.now()}`,
    session: session.trim() || '26/27',
    bilNumber: bilNumber.trim() || '1',
    year: year.trim() || '2027',
    title: `MINIT MESYUARAT (BKP SIRMA) ${session.trim() || '26/27'} — BIL. ${
      bilNumber.trim() || '1'
    }/${year.trim() || '2027'}`,
    meetingNumber: `BIL. ${bilNumber.trim() || '1'}/${year.trim() || '2027'}`,
    date,
    time,
    venue: venue.trim(),
    presentMembers: presentMembers.filter(
      (p) => p.name.trim() || p.position.trim()
    ),
    absentMembers: absentMembers.filter(
      (a) => a.name.trim() || a.reason.trim()
    ),
    sections: sections.map((sec) => ({
      ...sec,
      items: sec.items.map((it) => it.trim()).filter(Boolean),
    })),
    signatureDataUrl,
    preparedByName,
    preparedByTitle,
    recipients: ['Guru Penasihat', 'Admin', 'Ahli SIRMA'],
    createdAt: new Date().toISOString().slice(0, 10),
    verifiedBySuperAdmin: isSuperAdmin,
  });

  const handleDownloadPdf = async () => {
    await generateMeetingMinutePdf(buildCurrentMinute());
  };

  const handleSaveMinute = () => {
    const built = buildCurrentMinute();
    onAddMinute(built);
    setBilNumber(String(minutes.length + 2));
    setToast(
      `${built.title} berjaya disimpan, diedarkan kepada Guru Penasihat, Admin & Ahli SIRMA serta direkodkan ke Arkib!`
    );
    setTimeout(() => setToast(''), 5000);
  };

  const activePresentPreview = presentMembers.filter(
    (p) => p.name.trim() || p.position.trim()
  );
  const activeAbsentPreview = absentMembers.filter(
    (a) => a.name.trim() || a.reason.trim()
  );

  return (
    <div className="space-y-6">
      {toast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          {toast}
        </div>
      )}

      {/* GENERATOR: MANUAL EDITOR + LIVE 2-PAGE PREVIEW */}
      {canAuthor && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: MANUAL INTERACTIVE FORM */}
          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-[#431259] text-base">
                  Penjana Minit Mesyuarat (BKP SIRMA)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Ruang aktif untuk Setiausaha menaip maklumat mesyuarat secara manual mengikut format rasmi 2 halaman.
                </p>
              </div>
            </div>

            {/* Header Info: Sesi, Bil, Tahun, Tarikh, Masa, Tempat */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#431259]">
                1. Maklumat Asas Mesyuarat
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Sesi BKP SIRMA
                  </label>
                  <input
                    type="text"
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    placeholder="26/27"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bil. Mesyuarat
                  </label>
                  <input
                    type="text"
                    value={bilNumber}
                    onChange={(e) => setBilNumber(e.target.value)}
                    placeholder="1"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tahun
                  </label>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2027"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tarikh
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Masa
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tempat
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Masukkan tempat mesyuarat..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Kehadiran: Hadir */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#431259] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  2. Kehadiran Ahli Mesyuarat — Hadir
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={fillAllFromRoster}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#431259] text-[11px] font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Isi Semua Ahli SIRMA
                  </button>
                  <button
                    type="button"
                    onClick={addPresentRow}
                    className="px-2.5 py-1 rounded-lg bg-[#431259] text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-amber-300" /> Tambah Ahli
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {presentMembers.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1.5 items-center"
                  >
                    <span className="col-span-1 text-xs font-bold text-slate-500 text-center">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        updatePresent(idx, 'name', e.target.value)
                      }
                      placeholder="Nama Ahli Hadir..."
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      value={row.position}
                      onChange={(e) =>
                        updatePresent(idx, 'position', e.target.value)
                      }
                      placeholder="Jawatan..."
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removePresentRow(idx)}
                      title="Buang baris"
                      className="col-span-1 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Kehadiran: Tidak Hadir */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  3. Tidak Hadir & Sebab Tidak Hadir
                </div>
                <button
                  type="button"
                  onClick={addAbsentRow}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Tambah Tidak Hadir
                </button>
              </div>

              <div className="space-y-2">
                {absentMembers.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1.5 items-center"
                  >
                    <span className="col-span-1 text-xs font-bold text-slate-400 text-center">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        updateAbsent(idx, 'name', e.target.value)
                      }
                      placeholder="Nama Ahli Tidak Hadir..."
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      value={row.reason}
                      onChange={(e) =>
                        updateAbsent(idx, 'reason', e.target.value)
                      }
                      placeholder="Sebab tidak hadir..."
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeAbsentRow(idx)}
                      title="Buang baris"
                      className="col-span-1 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Agenda 1.0 - 5.0 + Kolum Tindakan */}
            <div className="space-y-3.5 pt-2 border-t border-slate-100">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#431259]">
                4. Agenda Mesyuarat (1.0 – 5.0) & Kolum Tindakan
              </div>
              <p className="text-[11px] text-slate-500">
                Sub-perkara yang dibiarkan kosong (seperti <strong>1.2</strong> jika tiada perkara berkait) akan{' '}
                <strong>hilang secara automatik</strong> pada pratonton & PDF.
              </p>

              {sections.map((sec, secIdx) => {
                const mainNum = sec.code.split('.')[0];
                return (
                  <div
                    key={sec.code}
                    className="rounded-xl border border-purple-200/80 bg-purple-50/35 p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#431259]">
                        {sec.code} &nbsp;{sec.title}
                      </div>
                      <button
                        type="button"
                        onClick={() => addSectionItem(secIdx)}
                        className="text-[11px] font-bold text-[#431259] hover:underline flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" /> Tambah {mainNum}.
                        {sec.items.length + 1}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {sec.items.map((itemText, itemIdx) => {
                        const phList = PLACEHOLDERS_BY_CODE[sec.code] || [];
                        const placeholder =
                          phList[itemIdx] ||
                          `Masukkan catatan ${mainNum}.${itemIdx + 1}...`;
                        return (
                          <div
                            key={itemIdx}
                            className="flex items-start gap-2"
                          >
                            <span className="text-xs font-bold text-slate-600 pt-2 w-8 shrink-0">
                              {mainNum}.{itemIdx + 1}
                            </span>
                            <textarea
                              rows={2}
                              value={itemText}
                              onChange={(e) =>
                                updateSectionItem(
                                  secIdx,
                                  itemIdx,
                                  e.target.value
                                )
                              }
                              placeholder={placeholder}
                              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs outline-none focus:border-[#431259]"
                            />
                            {sec.items.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeSectionItem(secIdx, itemIdx)
                                }
                                title="Padam sub-perkara"
                                className="p-1.5 mt-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Active Manual Input for TINDAKAN column */}
                    <div className="flex items-center gap-2 pt-1">
                      <label className="text-[11px] font-bold text-slate-600 shrink-0">
                        Kolum TINDAKAN ({sec.code}):
                      </label>
                      <input
                        type="text"
                        value={sec.action}
                        onChange={(e) =>
                          updateSectionAction(secIdx, e.target.value)
                        }
                        placeholder="Contoh: Makluman / Tindakan Semua Ahli / -"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs font-medium"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Signature & Prepared By */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#431259]">
                5. Disediakan Oleh (Tandatangan Digital & Setiausaha)
              </div>
              <SignaturePad
                value={signatureDataUrl}
                onChange={setSignatureDataUrl}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Nama Setiausaha / Penolong
                    </label>
                    <button
                      type="button"
                      onClick={() => setAddingSecName((v) => !v)}
                      className="text-[11px] font-bold text-[#431259] hover:underline flex items-center gap-0.5"
                    >
                      <UserPlus className="w-3 h-3" /> Tambah Nama
                    </button>
                  </div>
                  <select
                    value={preparedByName}
                    onChange={(e) => setPreparedByName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  >
                    {secretaryNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  {addingSecName && (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newSecName}
                        onChange={(e) => setNewSecName(e.target.value)}
                        placeholder="Nama Penolong Setiausaha..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-purple-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newSecName.trim()) return;
                          onAddSecretaryName(newSecName.trim());
                          setPreparedByName(newSecName.trim());
                          setNewSecName('');
                          setAddingSecName(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#431259] text-white text-xs font-bold"
                      >
                        Tambah
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Jawatan
                  </label>
                  <select
                    value={preparedByTitle}
                    onChange={(e) =>
                      setPreparedByTitle(
                        e.target.value as 'Setiausaha' | 'Penolong Setiausaha'
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  >
                    <option value="Setiausaha">Setiausaha</option>
                    <option value="Penolong Setiausaha">
                      Penolong Setiausaha
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Jana & Muat Turun PDF Minit
              </button>
              <button
                type="button"
                onClick={handleSaveMinute}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <Send className="w-4 h-4 text-amber-300" />
                Simpan & Edar Minit ke Pelantar
              </button>
            </div>
          </div>

          {/* RIGHT: LIVE OFFICIAL 2-PAGE PREVIEW */}
          <div className="xl:col-span-6 space-y-5">
            {/* PAGE 1 PREVIEW */}
            <div className="bg-white rounded-2xl border-2 border-[#431259]/25 shadow-lg p-6 sm:p-8 space-y-5 text-slate-900">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
                <span>Pratonton Rasmi — Muka Surat 1</span>
                <span>Format BKP SIRMA</span>
              </div>

              {/* Centered Logo & Official Title */}
              <div className="flex flex-col items-center text-center space-y-1.5">
                <img
                  src="./logo-mrsm.webp"
                  alt="Logo MRSM"
                  className="h-16 w-auto"
                />
                <div className="text-sm sm:text-base font-extrabold tracking-wide text-slate-950 uppercase">
                  MINIT MESYUARAT (BKP SIRMA) {session || '26/27'}
                </div>
                <div className="text-sm font-extrabold text-slate-950 uppercase">
                  BIL. {bilNumber || '[  ]'}/{year || '2027'}
                </div>
              </div>

              {/* Tarikh / Masa / Tempat */}
              <div className="space-y-1 text-xs pt-2">
                <div>
                  <span className="font-semibold">Tarikh :</span>{' '}
                  {formatMalayDate(date)}
                </div>
                <div>
                  <span className="font-semibold">Masa :</span> {time || '-'}
                </div>
                <div>
                  <span className="font-semibold">Tempat :</span> {venue || '-'}
                </div>
              </div>

              {/* Kehadiran Ahli Mesyuarat */}
              <div className="space-y-4 pt-2 text-xs">
                <div className="font-extrabold text-sm">
                  Kehadiran Ahli Mesyuarat
                </div>

                {/* Hadir */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-12 font-bold border-b border-slate-200 pb-1">
                    <span className="col-span-6">Hadir: Nama Ahli</span>
                    <span className="col-span-6">Jawatan</span>
                  </div>
                  {activePresentPreview.length === 0 ? (
                    <div className="italic text-slate-400 py-1">
                      Belum ada ahli hadir dimasukkan.
                    </div>
                  ) : (
                    activePresentPreview.map((p, idx) => (
                      <div key={idx} className="grid grid-cols-12 py-0.5">
                        <span className="col-span-6">
                          {idx + 1}. {p.name}
                        </span>
                        <span className="col-span-6 text-slate-700">
                          {p.position}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Tidak hadir */}
                <div className="space-y-1.5 pt-2">
                  <div className="grid grid-cols-12 font-bold border-b border-slate-200 pb-1">
                    <span className="col-span-6">Tidak hadir: Nama Ahli</span>
                    <span className="col-span-6">Sebab Tidak Hadir</span>
                  </div>
                  {activeAbsentPreview.length === 0 ? (
                    <div className="italic text-slate-400 py-1">
                      Tiada (Semua ahli hadir).
                    </div>
                  ) : (
                    activeAbsentPreview.map((a, idx) => (
                      <div key={idx} className="grid grid-cols-12 py-0.5">
                        <span className="col-span-6">
                          {idx + 1}. {a.name}
                        </span>
                        <span className="col-span-6 text-slate-700">
                          {a.reason || '-'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* PAGE 2 PREVIEW */}
            <div className="bg-white rounded-2xl border-2 border-[#431259]/25 shadow-lg p-6 sm:p-8 space-y-5 text-slate-900">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
                <span>Pratonton Rasmi — Muka Surat 2</span>
                <span>Agenda, Jadual Tindakan & Tandatangan</span>
              </div>

              {/* Agenda List */}
              <div className="space-y-2.5 text-xs">
                <div className="font-extrabold text-sm">Agenda:</div>
                {sections.map((sec) => {
                  const mainNum = sec.code.split('.')[0];
                  const filledItems = sec.items.filter((it) => it.trim());
                  return (
                    <div key={sec.code} className="space-y-1">
                      <div className="font-bold flex gap-3">
                        <span className="w-7 shrink-0">{sec.code}</span>
                        <span>{sec.title}</span>
                      </div>
                      {filledItems.map((it, idx) => (
                        <div key={idx} className="flex gap-3 pl-10 text-slate-700">
                          <span className="w-7 shrink-0 font-medium">
                            {mainNum}.{idx + 1}
                          </span>
                          <span className="whitespace-pre-line">{it}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Bordered 3-Column Table: BIL | PERKARA | TINDAKAN */}
              <div className="overflow-x-auto pt-2">
                <table className="w-full border-collapse border border-slate-800 text-xs">
                  <thead>
                    <tr className="bg-slate-50 font-extrabold text-center">
                      <th className="border border-slate-800 py-2 px-2 w-12">
                        BIL
                      </th>
                      <th className="border border-slate-800 py-2 px-3">
                        PERKARA
                      </th>
                      <th className="border border-slate-800 py-2 px-2 w-32">
                        TINDAKAN
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sections.map((sec) => {
                      const mainNum = sec.code.split('.')[0];
                      const filledItems = sec.items.filter((it) => it.trim());
                      return (
                        <tr key={sec.code} className="align-top">
                          <td className="border border-slate-800 py-2.5 px-2 text-center font-semibold">
                            {sec.code}
                          </td>
                          <td className="border border-slate-800 py-2.5 px-3 space-y-1">
                            <div className="font-bold">{sec.tableHeading}</div>
                            {filledItems.map((it, idx) => (
                              <div
                                key={idx}
                                className="text-[11px] text-slate-700 leading-relaxed"
                              >
                                <span className="font-semibold">
                                  {mainNum}.{idx + 1}
                                </span>{' '}
                                {it}
                              </div>
                            ))}
                          </td>
                          <td className="border border-slate-800 py-2.5 px-2 text-center text-[11px] font-medium">
                            {sec.action.trim() || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Disediakan oleh */}
              <div className="pt-4 space-y-2 text-xs">
                <div>Disediakan oleh:</div>
                <div className="pt-1">
                  {signatureDataUrl ? (
                    <img
                      src={signatureDataUrl}
                      alt="Tandatangan Digital"
                      className="h-14 w-auto object-contain"
                    />
                  ) : (
                    <div className="pt-6 text-slate-500">
                      ........................................................
                    </div>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="font-bold">
                    ({preparedByName || 'Nama Setiausaha / Penolong Setiausaha'})
                  </div>
                  <div>{preparedByTitle}</div>
                  <div>Sidang Redaksi Maktab (SIRMA) {session || '26/27'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SAVED MINUTES LIST */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-[#431259] uppercase tracking-wider">
          Senarai Minit Mesyuarat Diedarkan ({minutes.length})
        </h3>
        {minutes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
            Belum ada Minit Mesyuarat BKP SIRMA direkodkan.
          </div>
        ) : (
          minutes.map((min) => {
            const presentCount =
              min.presentMembers?.length ?? min.attendees?.length ?? 0;
            const absentCount = min.absentMembers?.length ?? 0;
            return (
              <div
                key={min.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold bg-indigo-100 text-indigo-900 px-2.5 py-0.5 rounded-full">
                        {min.meetingNumber}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatMalayDate(min.date)} • {min.time} • {min.venue}
                      </span>
                      {min.verifiedBySuperAdmin && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Disahkan
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-[#431259]" />
                      {min.title}
                    </h4>
                    <div className="text-xs text-slate-600 mt-1">
                      <strong>Hadir:</strong> {presentCount} orang •{' '}
                      <strong>Tidak Hadir:</strong> {absentCount} orang •{' '}
                      <strong>Disediakan oleh:</strong>{' '}
                      {min.preparedByName || min.preparedBy} (
                      {min.preparedByTitle || 'Setiausaha'})
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => generateMeetingMinutePdf(min)}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                    {isSuperAdmin && !min.verifiedBySuperAdmin && (
                      <button
                        type="button"
                        onClick={() => onVerifyMinute(min.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Sahkan
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Padam "${min.title}"?`)) {
                            onDeleteMinute(min.id);
                          }
                        }}
                        className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {min.sections && min.sections.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    {min.sections
                      .filter((s) => s.items.length > 0)
                      .map((s) => (
                        <div key={s.code}>
                          <div className="font-bold text-[#431259]">
                            {s.code} {s.title}{' '}
                            {s.action && s.action !== '-' && (
                              <span className="text-[10px] font-semibold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded ml-1">
                                {s.action}
                              </span>
                            )}
                          </div>
                          <ul className="text-slate-700 mt-0.5 space-y-0.5">
                            {s.items.map((it, i) => (
                              <li key={i}>• {it}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
