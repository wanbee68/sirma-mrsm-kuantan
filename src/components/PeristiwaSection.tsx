import React, { useState } from 'react';
import {
  Newspaper,
  Plus,
  Camera,
  Video,
  MapPin,
  CheckCircle2,
  Trash2,
  X,
  Save,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { Member, PeristiwaItem } from '../types';
import { formatMalayDate } from '../data/calendar2027';
import { canVerifyOrDeleteAll } from '../utils/permissions';
import { compressImageFile } from '../utils/imageUtils';

interface PeristiwaSectionProps {
  items: PeristiwaItem[];
  currentUser: Member;
  onAddPeristiwa: (item: PeristiwaItem) => void;
  onVerifyPeristiwa: (id: string) => void;
  onDeletePeristiwa: (id: string) => void;
}

export const PeristiwaSection: React.FC<PeristiwaSectionProps> = ({
  items,
  currentUser,
  onAddPeristiwa,
  onVerifyPeristiwa,
  onDeletePeristiwa,
}) => {
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);
  const [modalOpen, setModalOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2027-02-22');
  const [category, setCategory] =
    useState<PeristiwaItem['category']>('Liputan Rasmi');
  const [location, setLocation] = useState('Dewan Besar MRSM Kuantan');
  const [summary, setSummary] = useState('');
  const [reporters, setReporters] = useState(currentUser.fullName);
  const [photoCount, setPhotoCount] = useState(25);
  const [videoClipCount, setVideoClipCount] = useState(3);
  // 3 manual uploaded photo slots
  const [photos, setPhotos] = useState<[string, string, string]>(['', '', '']);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);

  const handleSlotUpload = async (
    slotIdx: 0 | 1 | 2,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(slotIdx);
    try {
      const compressed = await compressImageFile(file, 900, 700, 0.72);
      setPhotos((prev) => {
        const next: [string, string, string] = [...prev] as [
          string,
          string,
          string
        ];
        next[slotIdx] = compressed;
        return next;
      });
    } catch {
      alert('Gagal memuat naik gambar. Sila pilih fail imej JPG/PNG/WEBP.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const clearSlot = (slotIdx: 0 | 1 | 2) => {
    setPhotos((prev) => {
      const next: [string, string, string] = [...prev] as [
        string,
        string,
        string
      ];
      next[slotIdx] = '';
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    const validPhotos = photos.filter((p) => Boolean(p));
    onAddPeristiwa({
      id: `per-${Date.now()}`,
      title: title.trim(),
      date,
      category,
      location: location.trim(),
      summary: summary.trim(),
      reporters: reporters.trim() || currentUser.fullName,
      photoCount: Math.max(Number(photoCount) || 0, validPhotos.length),
      videoClipCount: Number(videoClipCount) || 0,
      photos: validPhotos,
      status: isSuperAdmin ? 'Disahkan' : 'Sedia Untuk Sintesis',
      createdBy: currentUser.id,
      verifiedBySuperAdmin: isSuperAdmin,
    });
    setTitle('');
    setSummary('');
    setPhotos(['', '', '']);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <Newspaper className="w-6 h-6" />
            Peristiwa Sana Sini — MRSM Kuantan
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Buletin liputan lapangan dengan muat naik sehingga <strong>3 keping gambar manual</strong> bagi setiap peristiwa yang dilaporkan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          Rekod Peristiwa (3 Gambar)
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-1.5">
          <p className="text-sm font-bold text-slate-700">
            Belum ada laporan Peristiwa Sana Sini direkodkan.
          </p>
          <p className="text-xs text-slate-500">
            Klik butang <strong>Rekod Peristiwa (3 Gambar)</strong> di atas untuk memasukkan laporan liputan pertama.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-purple-300 shadow-sm overflow-hidden flex flex-col justify-between transition-all"
          >
            <div>
              <div className="bg-gradient-to-r from-[#431259] to-[#6B2A85] px-4 py-3 text-white flex items-center justify-between">
                <span className="text-[11px] font-bold bg-amber-400 text-[#2C0A3B] px-2.5 py-0.5 rounded-full">
                  {item.category}
                </span>
                <span className="text-[11px] text-purple-100 font-semibold">
                  {formatMalayDate(item.date)}
                </span>
              </div>

              {/* 3-Photo Strip */}
              {item.photos && item.photos.length > 0 && (
                <div
                  className={`grid gap-1 p-2 bg-slate-50 border-b border-slate-100 ${
                    item.photos.length === 1
                      ? 'grid-cols-1'
                      : item.photos.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                  }`}
                >
                  {item.photos.slice(0, 3).map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setLightboxImg(src)}
                      className="relative group rounded-lg overflow-hidden aspect-[4/3] bg-slate-200"
                    >
                      <img
                        src={src}
                        alt={`${item.title} - Gambar ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 flex items-center justify-center transition-colors">
                        <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 space-y-2.5">
                <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                  {item.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-[#431259]" />
                  {item.location}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {item.summary}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 bg-purple-50 text-[#431259] px-2.5 py-1 rounded-lg">
                    <Camera className="w-3.5 h-3.5" /> {item.photoCount} Foto
                  </span>
                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-lg">
                    <Video className="w-3.5 h-3.5" /> {item.videoClipCount} Klip
                    Video
                  </span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <div className="text-slate-600 truncate">
                Liputan: <strong>{item.reporters}</strong>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {item.verifiedBySuperAdmin ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Disahkan
                  </span>
                ) : (
                  isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => onVerifyPeristiwa(item.id)}
                      className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                    >
                      Sahkan
                    </button>
                  )
                )}
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Padam peristiwa "${item.title}"?`)) {
                        onDeletePeristiwa(item.id);
                      }
                    }}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      )}

      {/* Add Peristiwa Modal with 3 Manual Photo Slots */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-6">
            <div className="bg-[#431259] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                Rekod Peristiwa Sana Sini (Muat Naik 3 Gambar)
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSubmit}
              className="p-5 space-y-3.5 text-sm max-h-[82vh] overflow-y-auto"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tajuk Peristiwa *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Majlis Pelancaran Minggu Aktiviti Sem 1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as PeristiwaItem['category'])
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="Liputan Rasmi">Liputan Rasmi</option>
                    <option value="Aktiviti Pelajar">Aktiviti Pelajar</option>
                    <option value="Sukan & Kokurikulum">
                      Sukan & Kokurikulum
                    </option>
                    <option value="Akademik">Akademik</option>
                    <option value="Di Sebalik Tabir">Di Sebalik Tabir</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Petugas Liputan
                  </label>
                  <input
                    type="text"
                    value={reporters}
                    onChange={(e) => setReporters(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* 3 Dedicated Manual Photo Upload Slots */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-extrabold text-[#431259]">
                  Muat Naik 3 Keping Gambar Peristiwa (Manual)
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {([0, 1, 2] as const).map((slotIdx) => (
                    <div
                      key={slotIdx}
                      className="rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/40 p-2 flex flex-col items-center justify-center gap-1.5 relative aspect-[4/3] overflow-hidden"
                    >
                      {photos[slotIdx] ? (
                        <>
                          <img
                            src={photos[slotIdx]}
                            alt={`Gambar ${slotIdx + 1}`}
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => clearSlot(slotIdx)}
                            title="Buang gambar"
                            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-600 text-white shadow"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center text-center cursor-pointer text-purple-800 hover:text-[#431259]">
                          <Upload className="w-5 h-5 mb-1" />
                          <span className="text-[11px] font-bold">
                            {uploadingSlot === slotIdx
                              ? 'Memuat...'
                              : `Gambar ${slotIdx + 1}`}
                          </span>
                          <span className="text-[9px] text-slate-500">
                            Klik muat naik
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSlotUpload(slotIdx, e)}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jumlah Koleksi Foto
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={photoCount}
                    onChange={(e) => setPhotoCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bilangan Klip Video
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={videoClipCount}
                    onChange={(e) => setVideoClipCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ringkasan Laporan Peristiwa *
                </label>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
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
                  className="px-4 py-2 rounded-xl bg-[#431259] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Simpan Peristiwa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/30 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Paparan penuh peristiwa"
            className="max-w-full max-h-[88vh] rounded-xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
