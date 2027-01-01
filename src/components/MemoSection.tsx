import React, { useState } from 'react';
import {
  FileText,
  Download,
  Send,
  CheckCircle2,
  Trash2,
  Lock,
  UserPlus,
} from 'lucide-react';
import { MeetingMinute, Member, MemoRecord } from '../types';
import { formatMalayDate } from '../data/calendar2027';
import { canCreateMemoAndMinutes, canVerifyOrDeleteAll } from '../utils/permissions';
import { generateMemoPdf } from '../utils/pdfGenerators';
import { SignaturePad } from './SignaturePad';
import { MeetingMinutesGenerator } from './MeetingMinutesGenerator';

const RECIPIENT_OPTIONS = [
  'Pengetua',
  'Guru Penasihat',
  'Pengerusi',
  'Presiden',
  'Ahli SIRMA',
];

interface MemoSectionProps {
  memos: MemoRecord[];
  minutes: MeetingMinute[];
  members: Member[];
  secretaryNames: string[];
  currentUser: Member;
  onAddMemo: (memo: MemoRecord) => void;
  onDeleteMemo: (id: string) => void;
  onVerifyMemo: (id: string) => void;
  onAddMinute: (minute: MeetingMinute) => void;
  onDeleteMinute: (id: string) => void;
  onVerifyMinute: (id: string) => void;
  onAddSecretaryName: (name: string) => void;
}

export const MemoSection: React.FC<MemoSectionProps> = ({
  memos,
  minutes,
  members,
  secretaryNames,
  currentUser,
  onAddMemo,
  onDeleteMemo,
  onVerifyMemo,
  onAddMinute,
  onDeleteMinute,
  onVerifyMinute,
  onAddSecretaryName,
}) => {
  const canAuthor = canCreateMemoAndMinutes(currentUser);
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);

  const [tab, setTab] = useState<'generator' | 'list' | 'minutes'>(
    canAuthor ? 'generator' : 'list'
  );

  // Memo Generator Form State (clean — no demo prefill)
  const [memoNumber, setMemoNumber] = useState(
    `MRSMK/SIRMA/2027/0${memos.length + 1}`
  );
  const [recipients, setRecipients] = useState<string[]>([
    'Guru Penasihat',
    'Pengerusi',
    'Presiden',
    'Ahli SIRMA',
  ]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('08:00');
  const [subject, setSubject] = useState('');
  const [paragraph1, setParagraph1] = useState('');
  const [paragraph2, setParagraph2] = useState('');
  const [includeEventDetails, setIncludeEventDetails] = useState(false);
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [paragraph3, setParagraph3] = useState('');
  const [paragraph4, setParagraph4] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [signerName, setSignerName] = useState(
    secretaryNames[0] || 'SUCI SYAHIRAH BINTI HASRULAMRY'
  );
  const [signerTitle, setSignerTitle] = useState<
    'Setiausaha' | 'Penolong Setiausaha'
  >('Setiausaha');

  // Add new assistant secretary name inline
  const [addingSecName, setAddingSecName] = useState(false);
  const [newSecName, setNewSecName] = useState('');
  const [toast, setToast] = useState('');

  const toggleRecipient = (r: string) => {
    setRecipients((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    );
  };

  const buildCurrentMemoObject = (): MemoRecord => ({
    id: `memo-${Date.now()}`,
    memoNumber: memoNumber.trim() || `MRSMK/SIRMA/2027/0${memos.length + 1}`,
    recipients: recipients.length > 0 ? recipients : ['Ahli SIRMA'],
    date,
    time,
    subject: subject.trim() || 'MAKLUMAN RASMI SIRMA',
    paragraph1: paragraph1.trim(),
    paragraph2: paragraph2.trim(),
    includeEventDetails,
    eventDate: includeEventDetails ? eventDate.trim() : '',
    eventTime: includeEventDetails ? eventTime.trim() : '',
    eventVenue: includeEventDetails ? eventVenue.trim() : '',
    paragraph3: paragraph3.trim(),
    paragraph4: paragraph4.trim(),
    signatureDataUrl,
    signerName,
    signerTitle,
    createdBy: currentUser.id,
    createdAt: new Date().toISOString().slice(0, 10),
    verifiedBySuperAdmin: isSuperAdmin,
  });

  const handleSaveMemo = () => {
    const newMemo = buildCurrentMemoObject();
    onAddMemo(newMemo);
    setMemoNumber(`MRSMK/SIRMA/2027/0${memos.length + 2}`);
    setToast(
      `Memo BKP SIRMA "${newMemo.subject}" berjaya dihantar kepada ${newMemo.recipients.join(', ')} dan direkodkan ke Arkib!`
    );
    setTimeout(() => setToast(''), 5000);
  };

  const handleGenerateMemoPdf = async () => {
    const m = buildCurrentMemoObject();
    await generateMemoPdf(m);
  };

  const showEventBoxInPreview =
    includeEventDetails &&
    Boolean(eventDate.trim() || eventTime.trim() || eventVenue.trim());

  return (
    <div className="space-y-5">
      {/* Header & Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Memo BKP SIRMA & Minit Mesyuarat
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Penjana Memo rasmi berlogo MRSM dengan tandatangan digital serta pengedaran Minit Mesyuarat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {canAuthor && (
            <button
              type="button"
              onClick={() => setTab('generator')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === 'generator'
                  ? 'bg-[#431259] text-amber-300 shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Jana Memo BKP SIRMA
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'list'
                ? 'bg-[#431259] text-amber-300 shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Senarai Memo ({memos.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('minutes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'minutes'
                ? 'bg-[#431259] text-amber-300 shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {canAuthor ? `Jana Minit Mesyuarat (${minutes.length})` : `Minit Mesyuarat (${minutes.length})`}
          </button>
        </div>
      </div>

      {!canAuthor && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-xs text-amber-950 flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Mod bacaan sahaja: Penyediaan Memo BKP SIRMA dan Minit Mesyuarat
            dikhususkan kepada <strong>Setiausaha</strong> (serta pantauan Guru Penasihat).
          </span>
        </div>
      )}

      {toast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          {toast}
        </div>
      )}

      {/* TAB 1: MEMO BKP SIRMA GENERATOR (FORM + LIVE OFFICIAL PREVIEW) */}
      {tab === 'generator' && canAuthor && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Form */}
          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-sm">
            <h3 className="font-extrabold text-[#431259] text-base border-b border-slate-100 pb-2">
              Borang Penjanaan Memo Standard BKP SIRMA
            </h3>

            {/* Kepada (Recipients) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kepada (Pilih Penerima Memo) *
              </label>
              <div className="flex flex-wrap gap-2">
                {RECIPIENT_OPTIONS.map((r) => {
                  const selected = recipients.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => toggleRecipient(r)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        selected
                          ? 'bg-[#431259] text-amber-300 border-[#431259]'
                          : 'bg-slate-50 hover:bg-purple-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  No. Rujukan Memo
                </label>
                <input
                  type="text"
                  value={memoNumber}
                  onChange={(e) => setMemoNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tarikh (Date Picker)
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Masa (Time Picker)
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tajuk / Perkara *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Masukkan tajuk perkara memo..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-xs uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Perenggan 1 (Makluman Umum)
              </label>
              <textarea
                rows={2}
                value={paragraph1}
                onChange={(e) => setParagraph1(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Perenggan 2 (Tujuan Memo)
              </label>
              <textarea
                rows={2}
                value={paragraph2}
                onChange={(e) => setParagraph2(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {/* Optional Event Details Box */}
            <div className="rounded-xl bg-purple-50/70 border border-purple-200 p-3.5 space-y-3">
              <label className="flex items-center gap-2 text-xs font-extrabold text-[#431259] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeEventDetails}
                  onChange={(e) => setIncludeEventDetails(e.target.checked)}
                  className="w-4 h-4 accent-[#431259]"
                />
                Sertakan Maklumat Tarikh, Masa & Tempat (Jika Berkaitan)
              </label>
              <p className="text-[11px] text-slate-600">
                Jika tidak ditanda atau dibiarkan kosong, ruang ini akan{' '}
                <strong>hilang secara automatik</strong> pada memo & PDF yang dijana.
              </p>

              {includeEventDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tarikh Aktiviti
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Masa Aktiviti
                    </label>
                    <input
                      type="time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tempat
                    </label>
                    <input
                      type="text"
                      value={eventVenue}
                      onChange={(e) => setEventVenue(e.target.value)}
                      placeholder="Contoh: Bilik Mesyuarat"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Perenggan 3 (Makluman Lain)
              </label>
              <textarea
                rows={2}
                value={paragraph3}
                onChange={(e) => setParagraph3(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Perenggan 4 (Penutup)
              </label>
              <textarea
                rows={2}
                value={paragraph4}
                onChange={(e) => setParagraph4(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {/* Digital Signature Pad */}
            <SignaturePad value={signatureDataUrl} onChange={setSignatureDataUrl} />

            {/* Signer Full Name (dropdown + add Penolong Setiausaha) & Position dropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Nama Penuh Setiausaha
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
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                >
                  {secretaryNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                {addingSecName && (
                  <div className="flex gap-1.5 pt-1">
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
                        setSignerName(newSecName.trim());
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
                  Jawatan Penandatangan
                </label>
                <select
                  value={signerTitle}
                  onChange={(e) =>
                    setSignerTitle(
                      e.target.value as 'Setiausaha' | 'Penolong Setiausaha'
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                >
                  <option value="Setiausaha">Setiausaha</option>
                  <option value="Penolong Setiausaha">Penolong Setiausaha</option>
                </select>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleGenerateMemoPdf}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Jana & Muat Turun Memo PDF
              </button>
              <button
                type="button"
                onClick={handleSaveMemo}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <Send className="w-4 h-4 text-amber-300" />
                Hantar & Simpan ke Pelantar
              </button>
            </div>
          </div>

          {/* Right: LIVE OFFICIAL MEMO BKP SIRMA PREVIEW */}
          <div className="xl:col-span-6 bg-white rounded-2xl border-2 border-[#431259]/25 shadow-lg p-6 sm:p-8 space-y-5 font-serif text-slate-900">
            {/* Official Letterhead */}
            <div className="flex items-center gap-4 border-b-2 border-[#431259] pb-4">
              <img
                src="./logo-mrsm.webp"
                alt="Logo MRSM"
                className="h-16 w-auto shrink-0"
              />
              <div className="flex-1 text-center">
                <div className="text-sm sm:text-base font-extrabold text-[#431259] tracking-wide font-display">
                  MAKTAB RENDAH SAINS MARA KUANTAN
                </div>
                <div className="text-[11px] text-slate-600 font-sans">
                  Jalan Tok Sira, Alor Akar, 25250 Kuantan, Pahang • Tel: 09-5674439
                </div>
                <div className="text-[11px] font-semibold text-purple-900 font-sans">
                  Jawatankuasa Penerbitan Majalah Sintesis (SIRMA)
                </div>
              </div>
            </div>

            {/* Banner Title */}
            <div className="bg-[#431259] text-white text-center py-2 rounded-lg font-display font-extrabold tracking-widest text-base">
              MEMO BKP SIRMA
            </div>

            {/* Metadata */}
            <div className="space-y-1 text-xs font-sans border-b border-slate-200 pb-3">
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-bold">No. Rujukan</span>
                <span className="col-span-9">: {memoNumber}</span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-bold">Kepada</span>
                <span className="col-span-9 font-semibold">
                  : {recipients.length > 0 ? recipients.join(', ') : '-'}
                </span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-bold">Tarikh</span>
                <span className="col-span-9">: {formatMalayDate(date)}</span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-3 font-bold">Masa</span>
                <span className="col-span-9">: {time || '-'}</span>
              </div>
            </div>

            {/* Subject */}
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-900 font-sans">
              PERKARA: {subject || '(TIADA TAJUK)'}
            </div>

            {/* Paragraphs */}
            <div className="space-y-3 text-xs sm:text-[13px] leading-relaxed text-justify">
              {paragraph1.trim() && <p>{paragraph1}</p>}
              {paragraph2.trim() && <p>{paragraph2}</p>}

              {/* Conditional Event Box — disappears completely if unchecked or all empty */}
              {showEventBoxInPreview && (
                <div className="my-2 ml-4 mr-2 p-3.5 rounded-xl bg-purple-50 border border-purple-200 font-sans text-xs space-y-1">
                  {eventDate.trim() && (
                    <div className="grid grid-cols-12">
                      <span className="col-span-3 font-bold text-[#431259]">
                        Tarikh
                      </span>
                      <span className="col-span-9">
                        : {formatMalayDate(eventDate)}
                      </span>
                    </div>
                  )}
                  {eventTime.trim() && (
                    <div className="grid grid-cols-12">
                      <span className="col-span-3 font-bold text-[#431259]">
                        Masa
                      </span>
                      <span className="col-span-9">: {eventTime}</span>
                    </div>
                  )}
                  {eventVenue.trim() && (
                    <div className="grid grid-cols-12">
                      <span className="col-span-3 font-bold text-[#431259]">
                        Tempat
                      </span>
                      <span className="col-span-9">: {eventVenue}</span>
                    </div>
                  )}
                </div>
              )}

              {paragraph3.trim() && <p>{paragraph3}</p>}
              {paragraph4.trim() && <p>{paragraph4}</p>}
            </div>

            {/* Closing & Signature */}
            <div className="pt-2 space-y-3 text-xs sm:text-[13px]">
              <p>Sekian, terima kasih.</p>
              <p className="font-bold">Yang menjalankan tugas,</p>

              <div className="pt-1">
                {signatureDataUrl ? (
                  <img
                    src={signatureDataUrl}
                    alt="Tandatangan Digital Setiausaha"
                    className="h-16 w-auto object-contain"
                  />
                ) : (
                  <div className="h-12 w-48 border-b border-dashed border-slate-400 flex items-end pb-1 text-[10px] italic text-slate-400 font-sans">
                    (Ruang tandatangan digital)
                  </div>
                )}
              </div>

              <div className="font-sans text-xs space-y-0.5">
                <div className="font-extrabold uppercase">
                  ({signerName || 'SETIAUSAHA'})
                </div>
                <div className="font-semibold text-slate-700">{signerTitle}</div>
                <div className="text-slate-600">
                  Jawatankuasa Penerbitan Majalah Sintesis (SIRMA)
                </div>
                <div className="text-slate-600">
                  Maktab Rendah Sains MARA Kuantan
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIST OF SENT MEMOS */}
      {tab === 'list' && (
        <div className="space-y-3">
          {memos.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
              Belum ada Memo BKP SIRMA direkodkan.
            </div>
          ) : (
            memos.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold bg-purple-100 text-[#431259] px-2.5 py-0.5 rounded-full">
                        {m.memoNumber}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatMalayDate(m.date)} • {m.time}
                      </span>
                      {m.verifiedBySuperAdmin && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Disahkan
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900">
                      {m.subject}
                    </h4>
                    <div className="text-xs text-slate-600">
                      <strong>Kepada:</strong> {m.recipients.join(', ')} •{' '}
                      <strong>Penandatangan:</strong> {m.signerName} ({m.signerTitle})
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => generateMemoPdf(m)}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                    {isSuperAdmin && !m.verifiedBySuperAdmin && (
                      <button
                        type="button"
                        onClick={() => onVerifyMemo(m.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Sahkan
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Padam memo "${m.subject}"?`)) {
                            onDeleteMemo(m.id);
                          }
                        }}
                        className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700"
                        title="Padam Memo (Super Admin)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {m.paragraph1} {m.paragraph2}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: PENJANA MINIT MESYUARAT (BKP SIRMA) */}
      {tab === 'minutes' && (
        <MeetingMinutesGenerator
          minutes={minutes}
          members={members}
          secretaryNames={secretaryNames}
          canAuthor={canAuthor}
          isSuperAdmin={isSuperAdmin}
          onAddMinute={onAddMinute}
          onDeleteMinute={onDeleteMinute}
          onVerifyMinute={onVerifyMinute}
          onAddSecretaryName={onAddSecretaryName}
        />
      )}
    </div>
  );
};
