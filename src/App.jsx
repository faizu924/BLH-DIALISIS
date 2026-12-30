import { useEffect, useState } from 'react';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PATIENTS,
  INITIAL_REPORTS,
  INITIAL_SESSIONS,
  INITIAL_STATIONS,
} from './data/mockData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './views/DashboardView';
import { SessionsView } from './views/SessionsView';
import { PatientsView } from './views/PatientsView';
import { PatientDetailsView } from './views/PatientDetailsView';
import { StationsView } from './views/StationsView';
import { ReportsView } from './views/ReportsView';
import {
  AddStationModal,
  PatientFormModal,
  ReportPreviewModal,
  ScheduleSessionModal,
} from './components/Modals';

const VALID_TABS = ['dashboard', 'sessions', 'patients', 'stations', 'reports'];

function getTabFromPath() {
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return VALID_TABS.includes(seg) ? seg : 'dashboard';
}

export function App() {
  const [activeTab, setActiveTab] = useState(getTabFromPath);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedDate, setSelectedDate] = useState('2026-12-21');

  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [notifications, setNotifications] =
    useState(INITIAL_NOTIFICATIONS);

  // Modals state
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [schedulePrePatientId, setSchedulePrePatientId] = useState(undefined);
  const [schedulePreStationId, setSchedulePreStationId] = useState(undefined);

  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const [addStationOpen, setAddStationOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);

  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const onPopState = () => setActiveTab(getTabFromPath());
    window.addEventListener('popstate', onPopState);
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/dashboard');
    }
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSelectedPatientId(null);
    window.history.pushState(null, '', `/${tab}`);
  };

  const handleOpenPatientDetails = (patientId) => {
    setSelectedPatientId(patientId);
    setActiveTab('patients');
  };

  const handleSaveSession = (data) => {
    const newId = `ses-${Date.now()}`;
    const newSession = { ...data, id: newId };
    setSessions((prev) => [newSession, ...prev]);

    // Update patient's next session
    setPatients((prev) =>
      prev.map((p) =>
        p.id === data.patientId
          ? { ...p, nextSessionDate: data.date, nextSessionTime: data.time }
          : p
      )
    );

    // If started immediately, mark station In Use
    if (data.status === 'In Progress') {
      setStations((prev) =>
        prev.map((st) =>
          st.id === data.stationId
            ? { ...st, status: 'In Use', currentSessionId: newId }
            : st
        )
      );
    }

    const pat = patients.find((p) => p.id === data.patientId);
    showToast(
      `${data.status === 'In Progress' ? 'Started' : 'Scheduled'} ${data.type} session for ${
        pat?.name || 'Patient'
      } on ${data.stationId}`
    );
  };

  const handleUpdateSessionStatus = (sessionId, status) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        if (status === 'Completed') {
          return {
            ...s,
            status,
            elapsedHrs: s.durationHrs,
            ufAchievedL: s.ufTargetL,
            ktv: s.ktv ?? 1.42,
          };
        }
        if (status === 'In Progress') {
          return { ...s, status, elapsedHrs: Math.max(0.2, s.elapsedHrs) };
        }
        return { ...s, status };
      })
    );

    if (status === 'In Progress') {
      setStations((prev) =>
        prev.map((st) =>
          st.id === target.stationId
            ? { ...st, status: 'In Use', currentSessionId: sessionId }
            : st
        )
      );
    } else if (status === 'Completed' || status === 'Cancelled') {
      setStations((prev) =>
        prev.map((st) =>
          st.currentSessionId === sessionId
            ? {
                ...st,
                status: status === 'Completed' ? 'Cleaning' : 'Available',
                currentSessionId: undefined,
              }
            : st
        )
      );
    }

    showToast(`Session marked as ${status}`);
  };

  const handleEndStationSession = (stationId, sessionId) => {
    handleUpdateSessionStatus(sessionId, 'Completed');
    setStations((prev) =>
      prev.map((st) =>
        st.id === stationId
          ? { ...st, status: 'Cleaning', currentSessionId: undefined }
          : st
      )
    );
    showToast(`Session on ${stationId} ended — station moved to Cleaning`);
  };

  const handleUpdateStationStatus = (stationId, status) => {
    setStations((prev) =>
      prev.map((st) =>
        st.id === stationId
          ? {
              ...st,
              status,
              currentSessionId: status === 'In Use' ? st.currentSessionId : undefined,
              lastSanitized: status === 'Available' ? 'Just now' : st.lastSanitized,
            }
          : st
      )
    );
    showToast(`Station ${stationId} updated to ${status}`);
  };

  const handleSavePatient = (data) => {
    if (editingPatient) {
      setPatients((prev) =>
        prev.map((p) => (p.id === editingPatient.id ? { ...p, ...data } : p))
      );
      showToast(`Updated profile for ${data.name}`);
    } else {
      const initials = data.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      const colors = [
        { bg: 'bg-sky-100', text: 'text-sky-700' },
        { bg: 'bg-emerald-100', text: 'text-emerald-700' },
        { bg: 'bg-purple-100', text: 'text-purple-700' },
        { bg: 'bg-amber-100', text: 'text-amber-700' },
      ];
      const pick = colors[patients.length % colors.length];
      const newPatient = {
        id: `p-${Date.now()}`,
        ...data,
        initials,
        avatarBg: pick.bg,
        avatarText: pick.text,
        nextSessionDate: selectedDate,
        nextSessionTime: '04:00 PM',
        nextFollowUp: {
          title: 'Initial Nephrology Assessment',
          date: '29 Dec 2026',
          time: '11:00 AM',
          doctor: 'Dr. V. Rao',
        },
        clinicalNotes: [
          {
            id: `n-${Date.now()}`,
            date: '21 Dec 2026',
            author: 'Dr. V. Rao',
            text: `Enrolled in ${data.dialysisType} program (${data.vascularAccess}).`,
          },
        ],
        vitalsHistory: [
          {
            date: '2026-12-21',
            preBpSys: 138,
            preBpDia: 84,
            postBpSys: 122,
            postBpDia: 76,
            preWeightKg: data.dryWeightKg + data.targetUfLiters,
            postWeightKg: data.dryWeightKg,
            ufLiters: data.targetUfLiters,
            ktv: 1.4,
            hemoglobin: 10.8,
            potassium: 4.6,
            creatinine: 7.9,
            phosphorus: 4.5,
          },
        ],
        medications: [
          {
            id: `m-${Date.now()}`,
            name: 'Epoetin Alfa',
            dose: '4000 IU',
            frequency: 'Weekly',
            route: 'IV',
            active: true,
          },
        ],
      };
      setPatients((prev) => [newPatient, ...prev]);
      showToast(`Registered new patient ${data.name} (${data.uhid})`);
    }
    setEditingPatient(null);
  };

  const handleAddClinicalNote = (patientId, text) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              clinicalNotes: [
                {
                  id: `n-${Date.now()}`,
                  date: '21 Dec 2026',
                  author: 'Dr. V. Rao',
                  text,
                },
                ...p.clinicalNotes,
              ],
            }
          : p
      )
    );
    showToast('Clinical note added');
  };

  const handleToggleMedication = (patientId, medId) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              medications: p.medications.map((m) =>
                m.id === medId ? { ...m, active: !m.active } : m
              ),
            }
          : p
      )
    );
  };

  const handleAddMedication = (patientId, med) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              medications: [
                ...p.medications,
                { id: `m-${Date.now()}`, ...med, active: true },
              ],
            }
          : p
      )
    );
    showToast(`Prescribed ${med.name}`);
  };

  const handleAddStation = (station) => {
    setStations((prev) => [...prev, station]);
    showToast(`Commissioned ${station.id}`);
  };

  const handleGenerateReport = (category, periodLabel) => {
    const typeMap = {
      'Session Report': 'Summary',
      'Patient Report': 'Patient',
      'Station Utilization': 'Utilization',
      'Outcome Report': 'Outcome',
      'Complication Report': 'Clinical',
    };
    const completed = sessions.filter((s) => s.status === 'Completed').length;
    const complications = sessions.filter((s) => s.complication !== 'None').length;
    const uniquePatients = new Set(sessions.map((s) => s.patientId)).size;

    const newRep = {
      id: `rep-${Date.now()}`,
      name: `${category} (${periodLabel.split('–')[0].trim()})`,
      period: periodLabel,
      type: typeMap[category],
      reportCategory: category,
      generatedOn: '21 Dec 2026, Just now',
      totalSessions: sessions.length,
      completedSessions: completed,
      uniquePatients,
      complications,
    };
    setReports((prev) => [newRep, ...prev]);
    setPreviewReport(newRep);
    showToast(`Generated ${category}`);
  };

  const handleDownloadReport = (rep) => {
    const rows = [
      ['Report Name', rep.name],
      ['Period', rep.period],
      ['Category', rep.reportCategory],
      ['Generated On', rep.generatedOn],
      ['Total Sessions', String(rep.totalSessions)],
      ['Completed Sessions', String(rep.completedSessions)],
      ['Unique Patients', String(rep.uniquePatients)],
      ['Complications', String(rep.complications)],
      [],
      ['Session ID', 'Patient', 'UHID', 'Date', 'Time', 'Type', 'Station', 'UF Target (L)', 'UF Achieved (L)', 'Status', 'Complication'],
      ...sessions.map((s) => {
        const p = patients.find((x) => x.id === s.patientId);
        return [
          s.id,
          p?.name || '',
          p?.uhid || '',
          s.date,
          s.time,
          s.type,
          s.stationId,
          String(s.ufTargetL),
          String(s.ufAchievedL),
          s.status,
          s.complication,
        ];
      }),
    ];

    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${rep.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${rep.name}.csv`);
  };

  const selectedPatient = selectedPatientId
    ? patients.find((p) => p.id === selectedPatientId) || null
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 pt-4 pb-24">
        {activeTab === 'dashboard' && (
          <DashboardView
            patients={patients}
            sessions={sessions}
            stations={stations}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            onNavigateTab={handleSelectTab}
            onSelectPatient={handleOpenPatientDetails}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionsView
            patients={patients}
            sessions={sessions}
            stations={stations}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            onOpenScheduleModal={() => {
              setSchedulePrePatientId(undefined);
              setSchedulePreStationId(undefined);
              setScheduleModalOpen(true);
            }}
            onSelectPatient={handleOpenPatientDetails}
            onUpdateSessionStatus={handleUpdateSessionStatus}
          />
        )}

        {activeTab === 'patients' && !selectedPatient && (
          <PatientsView
            patients={patients}
            stations={stations}
            onOpenAddPatient={() => {
              setEditingPatient(null);
              setPatientModalOpen(true);
            }}
            onEditPatient={(p) => {
              setEditingPatient(p);
              setPatientModalOpen(true);
            }}
            onSelectPatient={handleOpenPatientDetails}
            onScheduleForPatient={(pid) => {
              setSchedulePrePatientId(pid);
              setSchedulePreStationId(undefined);
              setScheduleModalOpen(true);
            }}
          />
        )}

        {activeTab === 'patients' && selectedPatient && (
          <PatientDetailsView
            patient={selectedPatient}
            allPatients={patients}
            sessions={sessions}
            onBack={() => setSelectedPatientId(null)}
            onSelectPatient={(pid) => setSelectedPatientId(pid)}
            onEditPatient={(p) => {
              setEditingPatient(p);
              setPatientModalOpen(true);
            }}
            onAddSession={(pid) => {
              setSchedulePrePatientId(pid);
              setSchedulePreStationId(undefined);
              setScheduleModalOpen(true);
            }}
            onAddClinicalNote={handleAddClinicalNote}
            onToggleMedication={handleToggleMedication}
            onAddMedication={handleAddMedication}
          />
        )}

        {activeTab === 'stations' && (
          <StationsView
            stations={stations}
            sessions={sessions}
            patients={patients}
            onOpenAddStation={() => setAddStationOpen(true)}
            onAssignSession={(stationId) => {
              setSchedulePrePatientId(undefined);
              setSchedulePreStationId(stationId);
              setScheduleModalOpen(true);
            }}
            onEndSession={handleEndStationSession}
            onUpdateStationStatus={handleUpdateStationStatus}
            onViewPatient={handleOpenPatientDetails}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            patients={patients}
            sessions={sessions}
            stations={stations}
            reports={reports}
            onGenerateReport={handleGenerateReport}
            onPreviewReport={(rep) => setPreviewReport(rep)}
            onDownloadReport={handleDownloadReport}
          />
        )}
      </main>

      {/* Modals */}
      <ScheduleSessionModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        patients={patients}
        stations={stations}
        preselectedPatientId={schedulePrePatientId}
        preselectedStationId={schedulePreStationId}
        defaultDate={selectedDate}
        onSave={handleSaveSession}
      />

      <PatientFormModal
        isOpen={patientModalOpen}
        onClose={() => {
          setPatientModalOpen(false);
          setEditingPatient(null);
        }}
        editingPatient={editingPatient}
        stations={stations}
        onSave={handleSavePatient}
      />

      <AddStationModal
        isOpen={addStationOpen}
        onClose={() => setAddStationOpen(false)}
        existingIds={stations.map((s) => s.id)}
        onSave={handleAddStation}
      />

      <ReportPreviewModal
        report={previewReport}
        onClose={() => setPreviewReport(null)}
        onDownload={handleDownloadReport}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0b1636] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl border border-slate-700">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
