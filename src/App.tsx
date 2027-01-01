import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessPortalKey,
  ArchiveReport,
  MeetingMinute,
  Member,
  MemoRecord,
  NavSection,
  NoteItem,
  OrgDutyEntry,
  OrgInfo,
  PeristiwaItem,
  SirmaState,
  TaskItem,
} from './types';
import {
  INITIAL_ORG_DUTIES,
  INITIAL_SIRMA_STATE,
  SIRMA_DATA_VERSION,
} from './data/initialData';
import { LoginScreen } from './components/LoginScreen';
import { Layout } from './components/Layout';
import { OrgInfoSection } from './components/OrgInfoSection';
import { OrgChartSection } from './components/OrgChartSection';
import { TasksSection } from './components/TasksSection';
import { MemoSection } from './components/MemoSection';
import { ArchiveSection } from './components/ArchiveSection';
import { PeristiwaSection } from './components/PeristiwaSection';
import { NotesSection } from './components/NotesSection';
import { AccessCodeManager } from './components/AccessCodeManager';
import { fetchCloudSirmaState, saveCloudSirmaState } from './utils/cloudSync';

const STORAGE_KEY = 'sirma_mrsm_kuantan_state_prod_v4';
const USER_STORAGE_KEY = 'sirma_mrsm_kuantan_active_user_prod_v4';

function migrateState(parsed: Partial<SirmaState>): SirmaState {
  const members = Array.isArray(parsed.members)
    ? parsed.members.map((m, idx) => {
        const defaultMatch = INITIAL_SIRMA_STATE.members.find(
          (d) => d.id === m.id
        );
        return {
          ...m,
          rankOrder:
            typeof m.rankOrder === 'number'
              ? m.rankOrder
              : defaultMatch?.rankOrder ?? idx + 10,
          advisorSlot:
            m.advisorSlot ??
            (m.portalKey === 'super_admin'
              ? defaultMatch?.advisorSlot ?? (1 as const)
              : undefined),
        };
      })
    : INITIAL_SIRMA_STATE.members;

  return {
    ...INITIAL_SIRMA_STATE,
    ...parsed,
    version: SIRMA_DATA_VERSION,
    members,
    orgDuties:
      Array.isArray(parsed.orgDuties) && parsed.orgDuties.length > 0
        ? parsed.orgDuties
        : INITIAL_ORG_DUTIES,
    portalAccessCodes: {
      ...INITIAL_SIRMA_STATE.portalAccessCodes,
      ...(parsed.portalAccessCodes || {}),
    },
  };
}

function loadInitialState(): SirmaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SIRMA_STATE;
    const parsed = JSON.parse(raw) as Partial<SirmaState>;
    if (!parsed || !Array.isArray(parsed.members) || !parsed.portalAccessCodes) {
      return INITIAL_SIRMA_STATE;
    }
    return migrateState(parsed);
  } catch {
    return INITIAL_SIRMA_STATE;
  }
}

export function App() {
  const [state, setState] = useState<SirmaState>(loadInitialState);
  const [syncStatus, setSyncStatus] = useState<
    'idle' | 'syncing' | 'synced' | 'offline'
  >('idle');
  const skipNextRemotePush = useRef(false);
  const hasHydratedRemote = useRef(false);

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(USER_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [activeSection, setActiveSection] = useState<NavSection>('organisasi');
  const [selectedTaskMemberId, setSelectedTaskMemberId] = useState<
    string | null
  >(null);

  // Pull shared cloud state from Supabase (Singapore)
  const pullRemoteState = useCallback(async () => {
    setSyncStatus('syncing');
    try {
      const json = await fetchCloudSirmaState();
      if (!json.ok) {
        setSyncStatus('offline');
        return;
      }
      if (
        json.state &&
        json.state.version === SIRMA_DATA_VERSION &&
        Array.isArray(json.state.members)
      ) {
        const migrated = migrateState(json.state);
        skipNextRemotePush.current = true;
        setState(migrated);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        } catch {
          // ignore
        }
        setSyncStatus('synced');
      } else if (json.state === null) {
        // Seed clean initial production state to Supabase on very first visit
        const saved = await saveCloudSirmaState(INITIAL_SIRMA_STATE);
        setSyncStatus(saved ? 'synced' : 'offline');
      } else {
        setSyncStatus('offline');
      }
    } catch {
      setSyncStatus('offline');
    } finally {
      hasHydratedRemote.current = true;
    }
  }, []);

  useEffect(() => {
    pullRemoteState();
  }, [pullRemoteState]);

  // Save locally + push to Supabase cloud store on every state mutation
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }

    if (!hasHydratedRemote.current) return;
    if (skipNextRemotePush.current) {
      skipNextRemotePush.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const ok = await saveCloudSirmaState(state);
        setSyncStatus(ok ? 'synced' : 'offline');
      } catch {
        setSyncStatus('offline');
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(USER_STORAGE_KEY, currentUserId);
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUserId]);

  const currentUser =
    state.members.find((m) => m.id === currentUserId && m.active) || null;

  const handleLogin = (member: Member) => {
    setCurrentUserId(member.id);
    if (member.role === 'setiausaha') {
      setActiveSection('memo');
    } else if (member.role === 'ahli') {
      setActiveSection('tugasan_saya');
    } else {
      setActiveSection('organisasi');
    }
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setSelectedTaskMemberId(null);
  };

  if (!currentUser) {
    return (
      <LoginScreen
        members={state.members}
        portalAccessCodes={state.portalAccessCodes}
        onLogin={handleLogin}
      />
    );
  }

  const touch = (updater: (s: SirmaState) => SirmaState) =>
    setState((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));

  const handleUpdateOrgInfo = (orgInfo: OrgInfo) =>
    touch((s) => ({ ...s, orgInfo }));

  const handleUpdatePortalCode = (
    portalKey: AccessPortalKey,
    newCode: string
  ) =>
    touch((s) => ({
      ...s,
      portalAccessCodes: {
        ...s.portalAccessCodes,
        [portalKey]: newCode,
      },
    }));

  const handleAddMember = (member: Member) =>
    touch((s) => ({ ...s, members: [...s.members, member] }));

  const handleUpdateMember = (member: Member) =>
    touch((s) => ({
      ...s,
      members: s.members.map((m) => (m.id === member.id ? member : m)),
    }));

  const handleDeleteMember = (memberId: string) =>
    touch((s) => ({
      ...s,
      members: s.members.filter((m) => m.id !== memberId),
    }));

  const handleAddOrgDuty = (entry: OrgDutyEntry) =>
    touch((s) => ({ ...s, orgDuties: [...s.orgDuties, entry] }));

  const handleUpdateOrgDuty = (entry: OrgDutyEntry) =>
    touch((s) => ({
      ...s,
      orgDuties: s.orgDuties.map((d) => (d.id === entry.id ? entry : d)),
    }));

  const handleDeleteOrgDuty = (id: string) =>
    touch((s) => ({
      ...s,
      orgDuties: s.orgDuties.filter((d) => d.id !== id),
    }));

  const handleAddTask = (task: TaskItem) =>
    touch((s) => ({ ...s, tasks: [task, ...s.tasks] }));

  const handleUpdateTask = (task: TaskItem) =>
    touch((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === task.id ? task : t)),
    }));

  const handleDeleteTask = (taskId: string) =>
    touch((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== taskId),
    }));

  const handleVerifyTask = (taskId: string) =>
    touch((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              verifiedBySuperAdmin: true,
              verifiedAt: new Date().toISOString().slice(0, 10),
            }
          : t
      ),
    }));

  const handleSendReportToAdvisor = (
    reportTitle: string,
    taskIds: string[]
  ) => {
    const newArchive: ArchiveReport = {
      id: `ark-${Date.now()}`,
      title: reportTitle,
      category: 'Laporan Tugasan',
      date: new Date().toISOString().slice(0, 10),
      submittedBy: `${currentUser.fullName} (${currentUser.position})`,
      summary: `Laporan PDF merangkumi ${taskIds.length} tugasan SIRMA telah dijana dan dihantar kepada Guru Penasihat.`,
      details: `Dijana menerusi pelantar SIRMA pada ${new Date().toLocaleDateString('ms-MY')}.`,
      verifiedBySuperAdmin: currentUser.role === 'super_admin',
      relatedTaskIds: taskIds,
    };
    touch((s) => ({ ...s, archives: [newArchive, ...s.archives] }));
  };

  const handleAddMemo = (memo: MemoRecord) => {
    const archiveEntry: ArchiveReport = {
      id: `ark-memo-${Date.now()}`,
      title: `Memo BKP SIRMA (${memo.memoNumber}) — ${memo.subject}`,
      category: 'Memo BKP SIRMA',
      date: memo.date,
      submittedBy: `${memo.signerName} (${memo.signerTitle})`,
      summary: `Diedarkan kepada: ${memo.recipients.join(', ')}.`,
      details: `${memo.paragraph1} ${memo.paragraph2}`,
      verifiedBySuperAdmin: memo.verifiedBySuperAdmin,
      relatedMemoId: memo.id,
    };
    touch((s) => ({
      ...s,
      memos: [memo, ...s.memos],
      archives: [archiveEntry, ...s.archives],
    }));
  };

  const handleDeleteMemo = (id: string) =>
    touch((s) => ({ ...s, memos: s.memos.filter((m) => m.id !== id) }));

  const handleVerifyMemo = (id: string) =>
    touch((s) => ({
      ...s,
      memos: s.memos.map((m) =>
        m.id === id ? { ...m, verifiedBySuperAdmin: true } : m
      ),
    }));

  const handleAddMinute = (minute: MeetingMinute) => {
    const firstDiscussion =
      minute.sections?.find((s) => s.code === '3.0')?.items.join(' ') ||
      minute.decisions ||
      'Minit mesyuarat rasmi BKP SIRMA telah disediakan.';
    const archiveEntry: ArchiveReport = {
      id: `ark-min-${Date.now()}`,
      title: minute.title,
      category: 'Minit Mesyuarat',
      date: minute.date,
      submittedBy: `${
        minute.preparedByName || minute.preparedBy || 'Setiausaha'
      } (${minute.preparedByTitle || 'Setiausaha'})`,
      summary: `Mesyuarat ${minute.meetingNumber} di ${minute.venue}. Edaran kepada ${minute.recipients.join(', ')}.`,
      details: firstDiscussion,
      verifiedBySuperAdmin: minute.verifiedBySuperAdmin,
    };
    touch((s) => ({
      ...s,
      minutes: [minute, ...s.minutes],
      archives: [archiveEntry, ...s.archives],
    }));
  };

  const handleDeleteMinute = (id: string) =>
    touch((s) => ({ ...s, minutes: s.minutes.filter((m) => m.id !== id) }));

  const handleVerifyMinute = (id: string) =>
    touch((s) => ({
      ...s,
      minutes: s.minutes.map((m) =>
        m.id === id ? { ...m, verifiedBySuperAdmin: true } : m
      ),
    }));

  const handleAddSecretaryName = (name: string) =>
    touch((s) => ({
      ...s,
      secretaryNames: s.secretaryNames.includes(name)
        ? s.secretaryNames
        : [...s.secretaryNames, name],
    }));

  const handleVerifyArchive = (id: string) =>
    touch((s) => ({
      ...s,
      archives: s.archives.map((a) =>
        a.id === id ? { ...a, verifiedBySuperAdmin: true } : a
      ),
    }));

  const handleDeleteArchive = (id: string) =>
    touch((s) => ({
      ...s,
      archives: s.archives.filter((a) => a.id !== id),
    }));

  const handleAddPeristiwa = (item: PeristiwaItem) =>
    touch((s) => ({ ...s, peristiwa: [item, ...s.peristiwa] }));

  const handleVerifyPeristiwa = (id: string) =>
    touch((s) => ({
      ...s,
      peristiwa: s.peristiwa.map((p) =>
        p.id === id
          ? { ...p, verifiedBySuperAdmin: true, status: 'Disahkan' }
          : p
      ),
    }));

  const handleDeletePeristiwa = (id: string) =>
    touch((s) => ({
      ...s,
      peristiwa: s.peristiwa.filter((p) => p.id !== id),
    }));

  const handleAddNote = (note: NoteItem) =>
    touch((s) => ({ ...s, notes: [note, ...s.notes] }));

  const handleDeleteNote = (id: string) =>
    touch((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) }));

  const handleTogglePinNote = (id: string) =>
    touch((s) => ({
      ...s,
      notes: s.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    }));

  const handleLogNotesPdfArchive = (count: number) => {
    const entry: ArchiveReport = {
      id: `ark-notes-${Date.now()}`,
      title: `Rekod Laporan Ruang Catatan SIRMA (${count} Nota)`,
      category: 'Laporan Catatan',
      date: new Date().toISOString().slice(0, 10),
      submittedBy: `${currentUser.fullName} (Super Admin)`,
      summary: `Kompilasi PDF ${count} nota tindakan daripada Ruang Catatan SIRMA telah dijana untuk laporan rasmi.`,
      details: 'Disahkan secara automatik oleh Guru Penasihat (Super Admin).',
      verifiedBySuperAdmin: true,
    };
    touch((s) => ({ ...s, archives: [entry, ...s.archives] }));
  };

  const handleResetDemoData = () => {
    touch(() => INITIAL_SIRMA_STATE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SIRMA_STATE));
  };

  const myActiveTaskCount = state.tasks.filter(
    (t) => t.assigneeIds.includes(currentUser.id) && t.status !== 'Selesai'
  ).length;

  const pendingVerifyCount = state.archives.filter(
    (a) => !a.verifiedBySuperAdmin
  ).length;

  return (
    <Layout
      currentUser={currentUser}
      activeSection={activeSection}
      onSelectSection={(sec) => {
        setActiveSection(sec);
        if (sec !== 'senarai_tugas') {
          setSelectedTaskMemberId(null);
        }
      }}
      onLogout={handleLogout}
      myActiveTaskCount={myActiveTaskCount}
      pendingVerifyCount={pendingVerifyCount}
      syncStatus={syncStatus}
      onManualSync={pullRemoteState}
    >
      {activeSection === 'organisasi' && (
        <OrgInfoSection
          state={state}
          currentUser={currentUser}
          onUpdateOrgInfo={handleUpdateOrgInfo}
          onUpdateMember={handleUpdateMember}
          onNavigate={(sec) => setActiveSection(sec)}
        />
      )}

      {activeSection === 'carta' && (
        <OrgChartSection
          members={state.members}
          tasks={state.tasks}
          currentUser={currentUser}
          onSelectMemberTasks={(memberId) => {
            setSelectedTaskMemberId(memberId);
            setActiveSection('senarai_tugas');
          }}
          onAddMember={handleAddMember}
          onUpdateMember={handleUpdateMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {activeSection === 'senarai_tugas' && (
        <TasksSection
          mode="all"
          tasks={state.tasks}
          orgDuties={state.orgDuties}
          members={state.members}
          currentUser={currentUser}
          initialSelectedMemberId={selectedTaskMemberId}
          onClearInitialMember={() => setSelectedTaskMemberId(null)}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onVerifyTask={handleVerifyTask}
          onSendReportToAdvisor={handleSendReportToAdvisor}
          onAddOrgDuty={handleAddOrgDuty}
          onUpdateOrgDuty={handleUpdateOrgDuty}
          onDeleteOrgDuty={handleDeleteOrgDuty}
        />
      )}

      {activeSection === 'tugasan_saya' && (
        <TasksSection
          mode="mine"
          tasks={state.tasks}
          members={state.members}
          currentUser={currentUser}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onVerifyTask={handleVerifyTask}
          onSendReportToAdvisor={handleSendReportToAdvisor}
        />
      )}

      {activeSection === 'memo' && (
        <MemoSection
          memos={state.memos}
          minutes={state.minutes}
          members={state.members}
          secretaryNames={state.secretaryNames}
          currentUser={currentUser}
          onAddMemo={handleAddMemo}
          onDeleteMemo={handleDeleteMemo}
          onVerifyMemo={handleVerifyMemo}
          onAddMinute={handleAddMinute}
          onDeleteMinute={handleDeleteMinute}
          onVerifyMinute={handleVerifyMinute}
          onAddSecretaryName={handleAddSecretaryName}
        />
      )}

      {activeSection === 'arkib' && (
        <ArchiveSection
          archives={state.archives}
          currentUser={currentUser}
          onVerifyArchive={handleVerifyArchive}
          onDeleteArchive={handleDeleteArchive}
        />
      )}

      {activeSection === 'peristiwa' && (
        <PeristiwaSection
          items={state.peristiwa}
          currentUser={currentUser}
          onAddPeristiwa={handleAddPeristiwa}
          onVerifyPeristiwa={handleVerifyPeristiwa}
          onDeletePeristiwa={handleDeletePeristiwa}
        />
      )}

      {activeSection === 'catatan' && (
        <NotesSection
          notes={state.notes}
          currentUser={currentUser}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onTogglePinNote={handleTogglePinNote}
          onLogNotesPdfArchive={handleLogNotesPdfArchive}
        />
      )}

      {activeSection === 'kod_akses' && (
        <AccessCodeManager
          members={state.members}
          portalAccessCodes={state.portalAccessCodes}
          currentUser={currentUser}
          onUpdatePortalCode={handleUpdatePortalCode}
          onAddMember={handleAddMember}
          onUpdateMember={handleUpdateMember}
          onResetDemoData={handleResetDemoData}
        />
      )}
    </Layout>
  );
}

export default App;
