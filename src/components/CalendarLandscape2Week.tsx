import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Calendar as CalendarIcon,
  Maximize2,
  Minimize2,
  X,
  Clock,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { Member, TaskItem } from '../types';
import {
  formatMalayDate,
  getEventsForDate,
  MALAY_DAYS_FULL,
  MALAY_DAYS_SHORT,
  MALAY_MONTHS,
  MRSM_DAY_META_2027,
} from '../data/calendar2027';
import { generateLandscapeTwoWeekCalendarPdf } from '../utils/pdfGenerators';

export type CalendarPeriodView = 'two_week' | 'day' | 'week' | 'month' | 'year';

interface CalendarLandscape2WeekProps {
  tasks: TaskItem[];
  members: Member[];
  canAddTask: boolean;
  onAddTaskForDate: (dateStr: string, suggestedProgram?: string) => void;
  onSelectTask?: (task: TaskItem) => void;
  selectedMemberId?: string | null;
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return toISODate(dt);
}

function getMondayOfWeek(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toISODate(dt);
}

function getCategoryStyle(category: string): string {
  switch (category) {
    case 'cuti':
      return 'bg-purple-200/85 text-purple-950 border-purple-300';
    case 'peperiksaan':
      return 'bg-rose-200/85 text-rose-950 border-rose-300';
    case 'aktiviti':
      return 'bg-emerald-100 text-emerald-950 border-emerald-300';
    case 'mesyuarat':
      return 'bg-sky-100 text-sky-950 border-sky-300';
    default:
      return 'bg-amber-50 text-amber-950 border-amber-200';
  }
}

export const CalendarLandscape2Week: React.FC<CalendarLandscape2WeekProps> = ({
  tasks,
  members,
  canAddTask,
  onAddTaskForDate,
  onSelectTask,
  selectedMemberId,
}) => {
  // Start at first Monday of Jan 2027 (2027-01-04) or Dec 28 2026 so Jan 1 2027 is visible
  const [periodView, setPeriodView] = useState<CalendarPeriodView>('two_week');
  const [anchorDate, setAnchorDate] = useState<string>('2027-01-04');
  const [selectedDate, setSelectedDate] = useState<string | null>('2027-01-06');
  const [fitScreen, setFitScreen] = useState<boolean>(true);
  const [exportingPdf, setExportingPdf] = useState(false);

  const filteredTasks = useMemo(() => {
    if (!selectedMemberId) return tasks;
    return tasks.filter((t) => t.assigneeIds.includes(selectedMemberId));
  }, [tasks, selectedMemberId]);

  const twoWeekStart = useMemo(() => getMondayOfWeek(anchorDate), [anchorDate]);
  const twoWeekDates = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDays(twoWeekStart, i)),
    [twoWeekStart]
  );

  const weekDates = useMemo(() => twoWeekDates.slice(0, 7), [twoWeekDates]);

  const [anchorYear, anchorMonth] = anchorDate.split('-').map(Number);

  const monthCells = useMemo(() => {
    const firstOfMonth = `${anchorYear}-${String(anchorMonth).padStart(2, '0')}-01`;
    const gridStart = getMondayOfWeek(firstOfMonth);
    return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  }, [anchorYear, anchorMonth]);

  const handleNavigate = (dir: -1 | 1) => {
    if (periodView === 'two_week') {
      setAnchorDate(addDays(twoWeekStart, dir * 14));
    } else if (periodView === 'week') {
      setAnchorDate(addDays(twoWeekStart, dir * 7));
    } else if (periodView === 'day') {
      setAnchorDate(addDays(anchorDate, dir));
      setSelectedDate(addDays(anchorDate, dir));
    } else if (periodView === 'month') {
      const next = new Date(anchorYear, anchorMonth - 1 + dir, 1);
      setAnchorDate(toISODate(next));
    } else {
      setAnchorDate(`${anchorYear + dir}-01-04`);
    }
  };

  const jumpToMonth = (monthIndex: number) => {
    const d = `2027-${String(monthIndex + 1).padStart(2, '0')}-01`;
    setAnchorDate(d);
    if (periodView === 'year') {
      setPeriodView('two_week');
    }
  };

  const rangeLabel = useMemo(() => {
    if (periodView === 'two_week') {
      return `${formatMalayDate(twoWeekDates[0])} – ${formatMalayDate(twoWeekDates[13])}`;
    }
    if (periodView === 'week') {
      return `${formatMalayDate(weekDates[0])} – ${formatMalayDate(weekDates[6])}`;
    }
    if (periodView === 'day') {
      return formatMalayDate(anchorDate);
    }
    if (periodView === 'month') {
      return `${MALAY_MONTHS[anchorMonth - 1]} ${anchorYear}`;
    }
    return `Takwim Penuh Tahun ${anchorYear}`;
  }, [periodView, twoWeekDates, weekDates, anchorDate, anchorMonth, anchorYear]);

  const handleDownloadLandscapePdf = async () => {
    setExportingPdf(true);
    try {
      await generateLandscapeTwoWeekCalendarPdf(
        twoWeekDates,
        `${formatMalayDate(twoWeekDates[0])} – ${formatMalayDate(twoWeekDates[13])}`,
        filteredTasks,
        members
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const getTasksForDate = (dateStr: string) =>
    filteredTasks.filter((t) =>
      t.endDate ? dateStr >= t.date && dateStr <= t.endDate : t.date === dateStr
    );

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];
  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  const renderDayCell = (dateStr: string, compact = false, isOtherMonth = false) => {
    const events = getEventsForDate(dateStr);
    const dayTasks = getTasksForDate(dateStr);
    const meta = MRSM_DAY_META_2027[dateStr];
    const [y, m, d] = dateStr.split('-').map(Number);
    const jsDay = new Date(y, m - 1, d).getDay();
    const isWeekend = jsDay === 0 || jsDay === 6;
    const isCuti = events.some((e) => e.category === 'cuti');
    const isExam = events.some((e) => e.category === 'peperiksaan');
    const isSelected = selectedDate === dateStr;

    let bgClass = 'bg-white';
    if (isCuti) bgClass = 'bg-purple-50/95';
    else if (isExam) bgClass = 'bg-rose-50/90';
    else if (isWeekend) bgClass = 'bg-slate-100/80';

    return (
      <div
        key={dateStr}
        onClick={() => setSelectedDate(dateStr)}
        className={`group relative border-r border-b border-slate-200 p-1 sm:p-1.5 cursor-pointer transition-all flex flex-col justify-between overflow-hidden ${bgClass} ${
          isOtherMonth ? 'opacity-45' : ''
        } ${
          isSelected
            ? 'ring-2 ring-inset ring-[#431259] z-10'
            : 'hover:bg-purple-50/60'
        } ${compact ? 'min-h-[76px] sm:min-h-[96px]' : 'h-full min-h-[120px] sm:min-h-[155px]'}`}
      >
        {/* Top bar: date number + month + α/β & SP/KP/BU tags */}
        <div className="flex items-start justify-between gap-0.5 mb-1">
          <div className="flex items-baseline gap-1">
            <span
              className={`text-xs sm:text-sm font-extrabold leading-none ${
                isSelected
                  ? 'bg-[#431259] text-white px-1.5 py-0.5 rounded-md'
                  : isCuti
                  ? 'text-purple-900'
                  : isExam
                  ? 'text-rose-800'
                  : 'text-slate-800'
              }`}
            >
              {d}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-slate-400">
              {MALAY_MONTHS[m - 1]?.slice(0, 3)}
            </span>
          </div>

          <div className="flex items-center gap-0.5 flex-wrap justify-end">
            {meta?.weekCycle && (
              <span className="text-[9px] sm:text-[10px] font-extrabold text-[#431259] bg-purple-100 px-1 rounded">
                {meta.weekCycle}
              </span>
            )}
            {meta?.tags?.map((tg) => (
              <span
                key={tg}
                className="text-[8px] sm:text-[9px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 px-1 rounded"
              >
                {tg}
              </span>
            ))}
            {canAddTask && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddTaskForDate(dateStr, events[0]?.title);
                }}
                title="Tambah tugasan pada tarikh ini"
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded bg-[#431259] text-white transition-opacity"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Events & SIRMA Tasks */}
        <div className="flex-1 space-y-0.5 overflow-y-auto pr-0.5">
          {events.slice(0, compact ? 2 : 3).map((ev) => (
            <div
              key={ev.id}
              title={ev.title}
              className={`text-[9px] sm:text-[10px] leading-tight px-1 py-0.5 rounded border truncate font-medium ${getCategoryStyle(
                ev.category
              )}`}
            >
              {ev.title}
            </div>
          ))}
          {events.length > (compact ? 2 : 3) && (
            <div className="text-[9px] text-slate-500 font-semibold pl-0.5">
              +{events.length - (compact ? 2 : 3)} acara maktab
            </div>
          )}

          {dayTasks.slice(0, compact ? 1 : 3).map((t) => {
            const isProblem = t.status === 'Bermasalah';
            const isDone = t.status === 'Selesai';
            return (
              <div
                key={t.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDate(dateStr);
                  onSelectTask?.(t);
                }}
                title={`[SIRMA] ${t.programName} (${t.status})`}
                className={`text-[9px] sm:text-[10px] leading-tight px-1 py-0.5 rounded font-bold truncate border ${
                  isProblem
                    ? 'bg-red-600 text-white border-red-700'
                    : isDone
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-[#431259] text-amber-300 border-purple-900'
                }`}
              >
                ★ {t.programName}
              </div>
            );
          })}
          {dayTasks.length > (compact ? 1 : 3) && (
            <div className="text-[9px] text-[#431259] font-bold pl-0.5">
              +{dayTasks.length - (compact ? 1 : 3)} tugasan SIRMA
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Control Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Title & Date Range */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 text-[#431259] shrink-0">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#431259] leading-tight">
                Kalendar Takwim MRSM Kuantan 2027 & Tugasan SIRMA
              </h3>
              <p className="text-xs text-slate-600 font-medium">{rangeLabel}</p>
            </div>
          </div>

          {/* View Switcher: 2 Minggu Landskap / Hari / Minggu / Bulan / Tahun */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['two_week', '2 Minggu (Landskap)'],
                ['day', 'Hari'],
                ['week', 'Minggu'],
                ['month', 'Bulan'],
                ['year', 'Tahun'],
              ] as [CalendarPeriodView, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriodView(key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  periodView === key
                    ? 'bg-[#431259] text-amber-300 shadow-sm'
                    : 'bg-slate-100 hover:bg-purple-50 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation + Month Jumper + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-purple-50 text-xs font-bold flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Sebelum</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAnchorDate('2027-01-04');
                setSelectedDate('2027-01-06');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold"
            >
              Awal 2027
            </button>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-purple-50 text-xs font-bold flex items-center gap-1"
            >
              <span className="hidden sm:inline">Seterusnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Month Selector (Jan - Dis 2027) */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
            {MALAY_MONTHS.map((mName, idx) => (
              <button
                key={mName}
                type="button"
                onClick={() => jumpToMonth(idx)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold shrink-0 transition-colors ${
                  anchorMonth === idx + 1
                    ? 'bg-[#431259] text-white'
                    : 'bg-slate-100 hover:bg-purple-100 text-slate-600'
                }`}
              >
                {mName.slice(0, 3)}
              </button>
            ))}
          </div>

          {/* Landscape fit toggle + PDF download */}
          <div className="flex items-center gap-1.5">
            {periodView === 'two_week' && (
              <>
                <button
                  type="button"
                  onClick={() => setFitScreen((f) => !f)}
                  className="px-2.5 py-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#431259] text-xs font-bold flex items-center gap-1"
                  title="Tukar mod muat skrin peranti"
                >
                  {fitScreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {fitScreen ? 'Muat Skrin' : 'Laras Lebar'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={handleDownloadLandscapePdf}
                  className="px-3 py-1.5 rounded-lg bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  {exportingPdf ? 'Menjana...' : 'PDF Landskap'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-semibold text-slate-600 pt-1">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-purple-200 border border-purple-300" /> Cuti / Perayaan
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-rose-200 border border-rose-300" /> Peperiksaan
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300" /> Minggu Aktiviti / Kem
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-sky-100 border border-sky-300" /> Mesyuarat
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#431259]" /> ★ Tugasan SIRMA
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-red-600" /> ★ Tugasan Bermasalah
          </span>
        </div>
      </div>

      {/* VIEW 1: LANDSCAPE 2-WEEKS-PER-PAGE (Fits Desktop, Tablet, Phone) */}
      {periodView === 'two_week' && (
        <div className="bg-white rounded-2xl border-2 border-[#431259]/25 shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-[#431259] to-[#6B2A85] text-white px-4 py-2 flex items-center justify-between text-xs">
            <span className="font-bold tracking-wide uppercase">
              Paparan Landskap 2 Minggu Satu Muka Surat • MRSM Kuantan 2027
            </span>
            <span className="text-amber-300 font-semibold hidden sm:inline">
              &quot;Excellence By Design&quot;
            </span>
          </div>

          <div className={fitScreen ? 'w-full overflow-hidden' : 'w-full overflow-x-auto'}>
            <div
              className={
                fitScreen
                  ? 'w-full min-w-0'
                  : 'min-w-[980px]'
              }
            >
              {/* 7-day header */}
              <div className="grid grid-cols-7 bg-purple-950 text-white text-center border-b border-purple-800">
                {MALAY_DAYS_SHORT.map((dShort, idx) => (
                  <div
                    key={dShort}
                    className={`py-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider border-r border-purple-800/60 last:border-r-0 ${
                      idx >= 5 ? 'text-amber-300 bg-purple-900/60' : ''
                    }`}
                  >
                    <span className="sm:hidden">{dShort}</span>
                    <span className="hidden sm:inline">{MALAY_DAYS_FULL[idx]}</span>
                  </div>
                ))}
              </div>

              {/* 2 Rows x 7 Cols = 14 Days */}
              <div
                className={`grid grid-cols-7 border-l border-slate-200 ${
                  fitScreen
                    ? 'grid-rows-2 min-h-[340px] md:h-[calc(100vh-360px)] md:min-h-[380px] max-h-[640px]'
                    : 'grid-rows-2 min-h-[420px]'
                }`}
              >
                {twoWeekDates.map((dateStr) => renderDayCell(dateStr, false, false))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: WEEK (1 MINGGU) */}
      {periodView === 'week' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="min-w-[640px] md:min-w-0">
            <div className="grid grid-cols-7 bg-[#431259] text-white text-center">
              {MALAY_DAYS_FULL.map((d, idx) => (
                <div
                  key={d}
                  className={`py-2 text-xs font-bold border-r border-purple-800 last:border-r-0 ${
                    idx >= 5 ? 'text-amber-300' : ''
                  }`}
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 min-h-[260px] border-l border-slate-200">
              {weekDates.map((dateStr) => renderDayCell(dateStr, false, false))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: DAY (HARI) */}
      {periodView === 'day' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs font-bold uppercase text-purple-700">
                Paparan Harian
              </div>
              <h4 className="text-xl font-extrabold text-slate-900">
                {formatMalayDate(anchorDate)}
              </h4>
            </div>
            {canAddTask && (
              <button
                type="button"
                onClick={() =>
                  onAddTaskForDate(anchorDate, getEventsForDate(anchorDate)[0]?.title)
                }
                className="px-3.5 py-2 rounded-xl bg-[#431259] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Tambah Tugasan Hari Ini
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Acara Takwim MRSM Kuantan
              </h5>
              {getEventsForDate(anchorDate).length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Tiada acara rasmi maktab direkodkan pada tarikh ini.
                </p>
              ) : (
                getEventsForDate(anchorDate).map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-xl border text-xs font-semibold ${getCategoryStyle(
                      ev.category
                    )}`}
                  >
                    {ev.title}
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Tugasan SIRMA ({getTasksForDate(anchorDate).length})
              </h5>
              {getTasksForDate(anchorDate).length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Tiada tugasan SIRMA dijadualkan pada tarikh ini.
                </p>
              ) : (
                getTasksForDate(anchorDate).map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl border border-purple-200 bg-purple-50/50 space-y-1"
                  >
                    <div className="font-bold text-sm text-[#431259]">
                      {t.programName}
                    </div>
                    <div className="text-xs text-slate-600">
                      Masa: {t.time} • Peranan: {t.assigneeRole} • Pemberat: {t.weight}
                    </div>
                    <div className="text-xs font-semibold text-slate-700">
                      Status: {t.status}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: MONTH (BULAN) */}
      {periodView === 'month' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="min-w-[640px] md:min-w-0">
            <div className="grid grid-cols-7 bg-[#431259] text-white text-center">
              {MALAY_DAYS_SHORT.map((d, idx) => (
                <div
                  key={d}
                  className={`py-2 text-xs font-bold border-r border-purple-800 last:border-r-0 ${
                    idx >= 5 ? 'text-amber-300' : ''
                  }`}
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 border-l border-slate-200">
              {monthCells.map((dateStr) => {
                const m = Number(dateStr.split('-')[1]);
                return renderDayCell(dateStr, true, m !== anchorMonth);
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: YEAR (TAHUN 2027) */}
      {periodView === 'year' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {MALAY_MONTHS.map((mName, mIdx) => {
            const monthPrefix = `2027-${String(mIdx + 1).padStart(2, '0')}`;
            const monthTasks = filteredTasks.filter((t) =>
              t.date.startsWith(monthPrefix)
            );
            const totalWeight = monthTasks.reduce((s, t) => s + t.weight, 0);
            const sampleEvents = Array.from(
              new Set(
                Array.from({ length: 28 }, (_, i) =>
                  `${monthPrefix}-${String(i + 1).padStart(2, '0')}`
                ).flatMap((d) => getEventsForDate(d).map((e) => e.title))
              )
            ).slice(0, 4);

            return (
              <div
                key={mName}
                onClick={() => jumpToMonth(mIdx)}
                className="bg-white rounded-2xl border border-slate-200 hover:border-[#431259] p-4 shadow-sm cursor-pointer transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <h4 className="font-extrabold text-[#431259]">
                      {mName} 2027
                    </h4>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-[#431259]">
                      {monthTasks.length} tugas
                    </span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-600">
                    {sampleEvents.map((ev, i) => (
                      <li key={i} className="truncate">
                        • {ev}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    Pemberat: <strong className="text-amber-700">{totalWeight}</strong>
                  </span>
                  <span className="text-[#431259] font-bold">
                    Buka 2 Minggu →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Date Detail Drawer Bar */}
      {selectedDate && periodView !== 'day' && periodView !== 'year' && (
        <div className="bg-white rounded-2xl border-2 border-[#431259]/30 p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Perincian Tarikh Dipilih
              </span>
              <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                {formatMalayDate(selectedDate)}
              </h4>
            </div>
            <div className="flex items-center gap-2">
              {canAddTask && (
                <button
                  type="button"
                  onClick={() =>
                    onAddTaskForDate(selectedDate, selectedDateEvents[0]?.title)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  Tambah Tugasan pada Tarikh Ini
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase">
                Takwim MRSM Kuantan ({selectedDateEvents.length})
              </div>
              {selectedDateEvents.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Tiada acara rasmi direkodkan.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selectedDateEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold ${getCategoryStyle(
                        ev.category
                      )}`}
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase">
                Tugasan SIRMA ({selectedDateTasks.length})
              </div>
              {selectedDateTasks.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Tiada tugasan SIRMA pada tarikh ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDateTasks.map((t) => {
                    const assignees = t.assigneeIds
                      .map((id) => members.find((m) => m.id === id)?.name)
                      .filter(Boolean)
                      .join(', ');
                    return (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl border border-purple-200 bg-purple-50/40 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#431259]">
                            {t.programName}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#431259] text-amber-300 text-[10px] font-bold">
                            {t.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" /> {assignees}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {t.time}
                          </span>
                          <span className="font-bold text-amber-700">
                            Pemberat: {t.weight}
                          </span>
                        </div>
                        {t.problemNote && (
                          <div className="text-red-700 bg-red-50 border border-red-200 rounded-lg px-2 py-1 flex items-start gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{t.problemNote}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
