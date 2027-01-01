import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Download,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Calendar,
  ListFilter,
  User,
  Scale,
  Edit3,
  X,
  Save,
  Send,
  Briefcase,
} from 'lucide-react';
import { Member, OrgDutyEntry, TaskItem, TaskStatus } from '../types';
import {
  formatMalayDate,
  MALAY_MONTHS,
  MRSM_CALENDAR_EVENTS_2027,
} from '../data/calendar2027';
import {
  canCreateOrAssignTasks,
  canGenerateTaskPdfReport,
  canUpdateAnyTaskStatus,
  canVerifyOrDeleteAll,
} from '../utils/permissions';
import { generateTasksReportPdf } from '../utils/pdfGenerators';
import { CalendarLandscape2Week } from './CalendarLandscape2Week';
import { OrgDutiesBoard } from './OrgDutiesBoard';

const ALL_STATUSES: TaskStatus[] = [
  'Sedang Dilakukan',
  'Belum Ditugaskan',
  'Selesai',
  'Belum Selesai',
  'Bermasalah',
];

function getStatusPillClass(status: TaskStatus): string {
  switch (status) {
    case 'Selesai':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'Sedang Dilakukan':
      return 'bg-sky-100 text-sky-800 border-sky-300';
    case 'Belum Ditugaskan':
      return 'bg-slate-100 text-slate-700 border-slate-300';
    case 'Belum Selesai':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Bermasalah':
      return 'bg-red-100 text-red-800 border-red-300';
  }
}

interface TasksSectionProps {
  mode: 'all' | 'mine';
  tasks: TaskItem[];
  orgDuties?: OrgDutyEntry[];
  members: Member[];
  currentUser: Member;
  initialSelectedMemberId?: string | null;
  onClearInitialMember?: () => void;
  onAddTask: (task: TaskItem) => void;
  onUpdateTask: (task: TaskItem) => void;
  onDeleteTask: (taskId: string) => void;
  onVerifyTask: (taskId: string) => void;
  onSendReportToAdvisor: (reportTitle: string, taskIds: string[]) => void;
  onAddOrgDuty?: (entry: OrgDutyEntry) => void;
  onUpdateOrgDuty?: (entry: OrgDutyEntry) => void;
  onDeleteOrgDuty?: (id: string) => void;
}

type TimeScope = 'semua' | 'hari' | 'minggu' | 'bulan' | 'tahun';

export const TasksSection: React.FC<TasksSectionProps> = ({
  mode,
  tasks,
  orgDuties = [],
  members,
  currentUser,
  initialSelectedMemberId,
  onClearInitialMember,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onVerifyTask,
  onSendReportToAdvisor,
  onAddOrgDuty,
  onUpdateOrgDuty,
  onDeleteOrgDuty,
}) => {
  const canCreate = canCreateOrAssignTasks(currentUser);
  const canPdf = canGenerateTaskPdfReport(currentUser);
  const canEditAny = canUpdateAnyTaskStatus(currentUser);
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);

  const [subTab, setSubTab] = useState<'org_duties' | 'calendar' | 'list'>(
    mode === 'mine'
      ? 'list'
      : initialSelectedMemberId
      ? 'list'
      : 'org_duties'
  );
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
    mode === 'mine' ? currentUser.id : initialSelectedMemberId || null
  );
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [timeScope, setTimeScope] = useState<TimeScope>('semua');
  const [filterDate, setFilterDate] = useState<string>('2027-01-25');
  const [filterMonth, setFilterMonth] = useState<number>(1);
  const [filterYear, setFilterYear] = useState<number>(2027);

  // Sync if user clicked a member from OrgChart
  React.useEffect(() => {
    if (mode === 'mine') {
      setSelectedMemberId(currentUser.id);
      setSubTab('list');
    } else if (initialSelectedMemberId) {
      setSelectedMemberId(initialSelectedMemberId);
      setSubTab('list');
    }
  }, [mode, currentUser.id, initialSelectedMemberId]);

  // Task Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [programName, setProgramName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [assigneeIds, setAssigneeIds] = useState<string[]>(['']);
  const [manualAssigneeName, setManualAssigneeName] = useState('');
  const [assigneeRole, setAssigneeRole] = useState('');
  const [date, setDate] = useState('2027-01-25');
  const [endDate, setEndDate] = useState('');
  const [time, setTime] = useState('08:00');
  const [status, setStatus] = useState<TaskStatus>('Belum Ditugaskan');
  const [weight, setWeight] = useState<number>(15);
  const [finalAction, setFinalAction] = useState('');
  const [problemNote, setProblemNote] = useState('');

  // Problem Note quick editor for Ahli
  const [editingNoteTaskId, setEditingNoteTaskId] = useState<string | null>(null);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [pdfFeedback, setPdfFeedback] = useState('');

  const openNewTaskModal = (prefillDate?: string, suggestedProgram?: string) => {
    setEditingTask(null);
    setProgramName(suggestedProgram || '');
    setTaskDescription('');
    setAssigneeIds(selectedMemberId ? [selectedMemberId] : ['']);
    setManualAssigneeName('');
    setAssigneeRole('Jurugambar / Juruvideografi Liputan');
    setDate(prefillDate || '2027-02-22');
    setEndDate('');
    setTime('08:00');
    setStatus('Belum Ditugaskan');
    setWeight(15);
    setFinalAction('');
    setProblemNote('');
    setModalOpen(true);
  };

  const openEditTaskModal = (t: TaskItem) => {
    setEditingTask(t);
    setProgramName(t.programName);
    setTaskDescription(t.taskDescription || '');
    setAssigneeIds(t.assigneeIds.length > 0 ? [...t.assigneeIds] : ['']);
    setManualAssigneeName(t.manualAssigneeName || '');
    setAssigneeRole(t.assigneeRole);
    setDate(t.date);
    setEndDate(t.endDate || '');
    setTime(t.time);
    setStatus(t.status);
    setWeight(t.weight);
    setFinalAction(t.finalAction);
    setProblemNote(t.problemNote);
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programName.trim()) return;
    const cleanAssigneeIds = Array.from(
      new Set(assigneeIds.filter((id) => id && id.trim() !== ''))
    );
    if (editingTask) {
      onUpdateTask({
        ...editingTask,
        programName: programName.trim(),
        taskDescription: taskDescription.trim(),
        assigneeIds: cleanAssigneeIds,
        manualAssigneeName: manualAssigneeName.trim() || undefined,
        assigneeRole: assigneeRole.trim() || 'Petugas SIRMA',
        date,
        endDate: endDate || undefined,
        time,
        status,
        weight: Number(weight) || 10,
        finalAction: finalAction.trim(),
        problemNote: problemNote.trim(),
      });
    } else {
      const newTask: TaskItem = {
        id: `tsk-${Date.now()}`,
        programName: programName.trim(),
        taskDescription: taskDescription.trim(),
        assigneeIds: cleanAssigneeIds,
        manualAssigneeName: manualAssigneeName.trim() || undefined,
        assigneeRole: assigneeRole.trim() || 'Petugas SIRMA',
        date,
        endDate: endDate || undefined,
        time,
        status:
          cleanAssigneeIds.length === 0 && !manualAssigneeName.trim()
            ? 'Belum Ditugaskan'
            : status,
        weight: Number(weight) || 10,
        finalAction: finalAction.trim(),
        problemNote: problemNote.trim(),
        verifiedBySuperAdmin: false,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onAddTask(newTask);
    }
    setModalOpen(false);
  };

  const updateAssigneeDropdown = (idx: number, val: string) => {
    setAssigneeIds((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  const addAssigneeDropdown = () => {
    setAssigneeIds((prev) => [...prev, '']);
  };

  const removeAssigneeDropdown = (idx: number) => {
    setAssigneeIds((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : ['']
    );
  };

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (mode === 'mine') {
          if (!t.assigneeIds.includes(currentUser.id)) return false;
        } else if (selectedMemberId) {
          if (!t.assigneeIds.includes(selectedMemberId)) return false;
        }

        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;

        if (timeScope === 'hari') {
          return t.date === filterDate;
        }
        if (timeScope === 'minggu') {
          const [y, m, d] = filterDate.split('-').map(Number);
          const ref = new Date(y, m - 1, d);
          const day = ref.getDay();
          const diffToMon = day === 0 ? -6 : 1 - day;
          const mon = new Date(y, m - 1, d + diffToMon);
          const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
          const [ty, tm, td] = t.date.split('-').map(Number);
          const tDt = new Date(ty, tm - 1, td);
          return tDt >= mon && tDt <= sun;
        }
        if (timeScope === 'bulan') {
          const prefix = `${filterYear}-${String(filterMonth).padStart(2, '0')}`;
          return t.date.startsWith(prefix);
        }
        if (timeScope === 'tahun') {
          return t.date.startsWith(`${filterYear}-`);
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [
    tasks,
    mode,
    currentUser.id,
    selectedMemberId,
    statusFilter,
    timeScope,
    filterDate,
    filterMonth,
    filterYear,
  ]);

  const activeMemberObj = useMemo(
    () => members.find((m) => m.id === selectedMemberId) || null,
    [members, selectedMemberId]
  );

  // Weight & Progress metrics
  const totalWeight = visibleTasks.reduce((s, t) => s + t.weight, 0);
  const completedWeight = visibleTasks
    .filter((t) => t.status === 'Selesai')
    .reduce((s, t) => s + t.weight, 0);
  const weightedPct =
    totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

  const handleGenerateAndSendPdf = async () => {
    const title = activeMemberObj
      ? `Laporan Tugasan Individu — ${activeMemberObj.name} (${activeMemberObj.position})`
      : 'Laporan Keseluruhan Tugasan SIRMA 2027';
    await generateTasksReportPdf(
      visibleTasks,
      members,
      title,
      `${currentUser.name} (${currentUser.position})`
    );
    onSendReportToAdvisor(
      title,
      visibleTasks.map((t) => t.id)
    );
    setPdfFeedback(
      'Laporan PDF berjaya dijana dan direkodkan untuk semakan Guru Penasihat (Super Admin) di Arkib Aktiviti SIRMA.'
    );
    setTimeout(() => setPdfFeedback(''), 5000);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <ClipboardList className="w-6 h-6" />
            {mode === 'mine'
              ? `Tugasan Saya — ${currentUser.name}`
              : 'Senarai Tugas & Kalendar 2027 SIRMA'}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {mode === 'mine'
              ? 'Kemaskini status tugasan anda dan catatkan sekiranya terdapat sebarang masalah.'
              : 'Pilih nama ahli untuk lihat tugasan individu & pemberat, atau rujuk Kalendar Landskap 2 Minggu MRSM Kuantan 2027.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'all' && (
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-0.5">
              <button
                type="button"
                onClick={() => setSubTab('org_duties')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  subTab === 'org_duties'
                    ? 'bg-[#431259] text-amber-300 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Tugas Organisasi
              </button>
              <button
                type="button"
                onClick={() => setSubTab('calendar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  subTab === 'calendar'
                    ? 'bg-[#431259] text-amber-300 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Kalendar 2 Minggu
              </button>
              <button
                type="button"
                onClick={() => setSubTab('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  subTab === 'list'
                    ? 'bg-[#431259] text-amber-300 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                Agihan & Pemberat
              </button>
            </div>
          )}

          {canCreate && (
            <button
              type="button"
              onClick={() => openNewTaskModal()}
              className="px-3.5 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              Tambah Tugasan
            </button>
          )}

          {canPdf && (
            <button
              type="button"
              onClick={handleGenerateAndSendPdf}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-4 h-4" />
              Jana PDF ke Guru Penasihat
            </button>
          )}
        </div>
      </div>

      {pdfFeedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <Send className="w-4 h-4 text-emerald-700 shrink-0" />
          {pdfFeedback}
        </div>
      )}

      {/* ORG DUTIES SUB-TAB (Tugas Sebenar Organisasi — Manual SA Sahaja) */}
      {mode === 'all' && subTab === 'org_duties' && (
        <OrgDutiesBoard
          orgDuties={orgDuties}
          currentUser={currentUser}
          onAddOrgDuty={(e) => onAddOrgDuty?.(e)}
          onUpdateOrgDuty={(e) => onUpdateOrgDuty?.(e)}
          onDeleteOrgDuty={(id) => onDeleteOrgDuty?.(id)}
        />
      )}

      {/* Member Name Selector Strip (Senarai Nama Ahli — click to inspect individual tasks & pemberat) */}
      {mode === 'all' && subTab !== 'org_duties' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#431259]" />
              Lihat Tugasan Mengikut Nama Ahli (Klik Nama):
            </span>
            {selectedMemberId && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMemberId(null);
                  onClearInitialMember?.();
                }}
                className="text-xs font-bold text-[#431259] hover:underline"
              >
                Papar Semua Ahli
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedMemberId(null);
                onClearInitialMember?.();
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                selectedMemberId === null
                  ? 'bg-[#431259] text-amber-300 border-[#431259] shadow-sm'
                  : 'bg-slate-50 hover:bg-purple-50 text-slate-700 border-slate-200'
              }`}
            >
              Semua Ahli ({tasks.length})
            </button>
            {members
              .filter((m) => m.role !== 'super_admin')
              .map((m) => {
                const mTasks = tasks.filter((t) => t.assigneeIds.includes(m.id));
                const mWeight = mTasks.reduce((s, t) => s + t.weight, 0);
                const isSelected = selectedMemberId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedMemberId(m.id);
                      setSubTab('list');
                    }}
                    className={`px-3 py-2 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#431259] text-white border-[#431259] shadow-md'
                        : 'bg-white hover:bg-purple-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-extrabold leading-tight">
                      {m.name}
                    </div>
                    <div
                      className={`text-[10px] leading-tight mt-0.5 ${
                        isSelected ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    >
                      {m.position}
                    </div>
                    <div
                      className={`text-[10px] font-bold mt-1 ${
                        isSelected ? 'text-purple-200' : 'text-[#431259]'
                      }`}
                    >
                      {mTasks.length} tugas • Pemberat: {mWeight}
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* CALENDAR SUB-TAB */}
      {mode === 'all' && subTab === 'calendar' && (
        <CalendarLandscape2Week
          tasks={tasks}
          members={members}
          canAddTask={canCreate}
          selectedMemberId={selectedMemberId}
          onAddTaskForDate={(dStr, suggested) => openNewTaskModal(dStr, suggested)}
          onSelectTask={(t) => {
            if (canEditAny) openEditTaskModal(t);
          }}
        />
      )}

      {/* LIST & PEMBERAT SUB-TAB (or TUGASAN SAYA) */}
      {(mode === 'mine' || subTab === 'list') && (
        <div className="space-y-4">
          {/* Individual / Filtered Pemberat Summary Banner */}
          <div className="bg-gradient-to-r from-[#2C0A3B] to-[#581D70] text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Scale className="w-4 h-4" />
                Ringkasan Pemberat & Pencapaian
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold">
                {activeMemberObj
                  ? `${activeMemberObj.name} — ${activeMemberObj.position}`
                  : 'Semua Ahli Jawatankuasa SIRMA'}
              </h3>
              <p className="text-xs text-purple-200">
                Jumlah Tugasan Dipaparkan: <strong className="text-white">{visibleTasks.length}</strong> •
                Pemberat Selesai:{' '}
                <strong className="text-amber-300">
                  {completedWeight} / {totalWeight}
                </strong>
              </p>
            </div>

            <div className="w-full md:w-64 space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Kemajuan Pemberat</span>
                <span className="text-amber-300">{weightedPct}%</span>
              </div>
              <div className="h-3 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-300 to-amber-500 rounded-full transition-all"
                  style={{ width: `${weightedPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Time Scope Filter (Hari / Minggu / Bulan / Tahun) + Status Filter */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Tempoh:</span>
              {(
                [
                  ['semua', 'Semua'],
                  ['hari', 'Hari'],
                  ['minggu', 'Minggu'],
                  ['bulan', 'Bulan'],
                  ['tahun', 'Tahun'],
                ] as [TimeScope, string][]
              ).map(([sc, lbl]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setTimeScope(sc)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    timeScope === sc
                      ? 'bg-[#431259] text-amber-300'
                      : 'bg-slate-100 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}

              {(timeScope === 'hari' || timeScope === 'minggu') && (
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold"
                />
              )}
              {timeScope === 'bulan' && (
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(Number(e.target.value))}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {MALAY_MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m} 2027
                    </option>
                  ))}
                </select>
              )}
              {timeScope === 'tahun' && (
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(Number(e.target.value))}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value={2027}>2027</option>
                  <option value={2026}>2026</option>
                  <option value={2028}>2028</option>
                </select>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="ALL">Semua Status</option>
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Task Cards */}
          {visibleTasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-600">
                Tiada tugasan ditemui bagi pilihan penapis semasa.
              </p>
              <p className="text-xs text-slate-400">
                Cuba tukar tempoh (Hari/Minggu/Bulan/Tahun) atau pilih ahli lain.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => {
                const isMine = task.assigneeIds.includes(currentUser.id);
                const canChangeStatus = canEditAny || isMine;
                const assignedMembers = task.assigneeIds
                  .map((id) => members.find((m) => m.id === id))
                  .filter(Boolean) as Member[];

                return (
                  <div
                    key={task.id}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-sm transition-all space-y-3 ${
                      task.status === 'Bermasalah'
                        ? 'border-red-300 bg-red-50/20'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-[#431259] bg-purple-100 px-2.5 py-0.5 rounded-full">
                            {formatMalayDate(task.date)}
                            {task.endDate ? ` – ${formatMalayDate(task.endDate)}` : ''} •{' '}
                            {task.time}
                          </span>
                          <span className="text-xs font-extrabold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
                            Pemberat: {task.weight}
                          </span>
                          {task.verifiedBySuperAdmin && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Disahkan Guru Penasihat
                            </span>
                          )}
                        </div>

                        <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                          {task.programName}
                        </h4>

                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span>
                            <strong>Peranan Petugas:</strong> {task.assigneeRole}
                          </span>
                          <span>
                            <strong>Ahli Bertugas:</strong>{' '}
                            {assignedMembers.length > 0
                              ? assignedMembers.map((m) => m.fullName).join(', ')
                              : task.manualAssigneeName || 'Belum ditugaskan'}
                            {assignedMembers.length > 0 && task.manualAssigneeName
                              ? `, ${task.manualAssigneeName}`
                              : ''}
                          </span>
                        </div>

                        {task.taskDescription && (
                          <p className="text-xs text-slate-800 bg-purple-50/60 border border-purple-100 rounded-xl px-3 py-2">
                            <strong>Catatan Tugasan:</strong> {task.taskDescription}
                          </p>
                        )}

                        {task.finalAction && (
                          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                            <strong>Catatan Tindakan Akhir:</strong> {task.finalAction}
                          </p>
                        )}
                      </div>

                      {/* Right Controls: Status Dropdown + SuperAdmin / Admin Buttons */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                        {canChangeStatus ? (
                          <select
                            value={task.status}
                            onChange={(e) =>
                              onUpdateTask({
                                ...task,
                                status: e.target.value as TaskStatus,
                              })
                            }
                            aria-label="Status tugasan"
                            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer outline-none ${getStatusPillClass(
                              task.status
                            )}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold text-center ${getStatusPillClass(
                              task.status
                            )}`}
                          >
                            {task.status}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {canChangeStatus && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteTaskId(task.id);
                                setQuickNoteText(task.problemNote || '');
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-[11px] font-bold flex items-center gap-1"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Catat Masalah
                            </button>
                          )}

                          {canEditAny && (
                            <button
                              type="button"
                              onClick={() => openEditTaskModal(task)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-purple-50 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Sunting
                            </button>
                          )}

                          {isSuperAdmin && !task.verifiedBySuperAdmin && (
                            <button
                              type="button"
                              onClick={() => onVerifyTask(task.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Sahkan
                            </button>
                          )}

                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Padam tugasan "${task.programName}" secara kekal?`
                                  )
                                ) {
                                  onDeleteTask(task.id);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Padam
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Problem note display */}
                    {task.problemNote && editingNoteTaskId !== task.id && (
                      <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Catatan Masalah:</strong>{' '}
                          {task.problemNote}
                        </div>
                      </div>
                    )}

                    {/* Inline problem note editor */}
                    {editingNoteTaskId === task.id && (
                      <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-2">
                        <label className="block text-xs font-bold text-amber-950">
                          Catatan Masalah / Kekangan Tugasan:
                        </label>
                        <textarea
                          rows={2}
                          value={quickNoteText}
                          onChange={(e) => setQuickNoteText(e.target.value)}
                          placeholder="Nyatakan sebarang isu peralatan, pertindihan jadual atau bantuan yang diperlukan..."
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 text-xs bg-white outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteTaskId(null)}
                            className="px-3 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateTask({
                                ...task,
                                problemNote: quickNoteText.trim(),
                                status: quickNoteText.trim()
                                  ? 'Bermasalah'
                                  : task.status,
                              });
                              setEditingNoteTaskId(null);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#431259] text-white text-xs font-bold"
                          >
                            Simpan Catatan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Task Modal (Admin & Super Admin) */}
      {modalOpen && canCreate && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-6">
            <div className="bg-[#431259] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingTask ? 'Sunting Maklumat Tugasan' : 'Tambah Tugasan SIRMA Baharu'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="p-5 space-y-4 text-sm max-h-[80vh] overflow-y-auto">
              {/* Quick pick from 2027 Takwim */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Pilihan Pantas daripada Takwim MRSM Kuantan 2027 (Pilihan)
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const ev = MRSM_CALENDAR_EVENTS_2027.find(
                      (x) => x.id === e.target.value
                    );
                    if (ev) {
                      setProgramName(`Liputan ${ev.title}`);
                      setDate(ev.startDate);
                      setEndDate(ev.endDate !== ev.startDate ? ev.endDate : '');
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-purple-200 bg-purple-50/50 text-xs font-medium"
                >
                  <option value="">-- Pilih acara daripada Kalendar 2027 untuk auto-isi --</option>
                  {MRSM_CALENDAR_EVENTS_2027.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.startDate} — {ev.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Program / Aktiviti *
                </label>
                <input
                  type="text"
                  required
                  value={programName}
                  onChange={(e) => setProgramName(e.target.value)}
                  placeholder="Contoh: Liputan Sambutan Hari Guru MRSM Kuantan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#431259] outline-none"
                />
              </div>

              {/* Dropdown Senarai Nama Penuh (TIDAK PERLU TANDA PADA NAMA) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Pilih Nama Petugas (Dropdown Senarai Nama Penuh)
                  </label>
                  <button
                    type="button"
                    onClick={addAssigneeDropdown}
                    className="text-[11px] font-bold text-[#431259] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Petugas Lain
                  </button>
                </div>

                <div className="space-y-2">
                  {assigneeIds.map((selectedId, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={selectedId}
                        onChange={(e) =>
                          updateAssigneeDropdown(idx, e.target.value)
                        }
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold focus:border-[#431259] outline-none"
                      >
                        <option value="">
                          -- Pilih Nama Ahli SIRMA daripada Senarai --
                        </option>
                        {members
                          .filter((m) => m.active)
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.fullName} — {m.position}
                            </option>
                          ))}
                      </select>
                      {assigneeIds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAssigneeDropdown(idx)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                          title="Buang pilihan petugas ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  value={manualAssigneeName}
                  onChange={(e) => setManualAssigneeName(e.target.value)}
                  placeholder="Atau taip nama petugas tambahan secara manual (jika tiada dalam senarai)..."
                  className="w-full px-3 py-2 rounded-lg border border-dashed border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Tugasan (Perincian Tugasan) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Catat perincian tugasan yang perlu dilaksanakan oleh petugas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#431259] outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Peranan Petugas *
                  </label>
                  <input
                    type="text"
                    required
                    value={assigneeRole}
                    onChange={(e) => setAssigneeRole(e.target.value)}
                    placeholder="Contoh: Jurugambar Utama & Juruvideo"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pemberat Tugasan (1–100)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tarikh Mula *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tarikh Tamat (Jika &gt;1 hari)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Masa *
                  </label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Status Tugasan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tindakan Akhir
                </label>
                <textarea
                  rows={2}
                  value={finalAction}
                  onChange={(e) => setFinalAction(e.target.value)}
                  placeholder="Contoh: Muat naik 25 gambar terpilih ke Arkib SIRMA dalam tempoh 48 jam"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Sekiranya Ada Masalah (Pilihan)
                </label>
                <textarea
                  rows={2}
                  value={problemNote}
                  onChange={(e) => setProblemNote(e.target.value)}
                  placeholder="Catat sekiranya ada kekangan peralatan, masa atau petugas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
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
                  <Save className="w-4 h-4" />
                  Simpan Tugasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
