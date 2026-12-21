import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronRight,
  Droplets,
  Edit3,
  FileText,
  FlaskConical,
  Pill,
  Plus,
  Stethoscope,
  User,
} from 'lucide-react';
import type { DialysisSession, Patient } from '../types/dialysis';
import { InteractiveLineChart } from '../components/Charts';

interface PatientDetailsViewProps {
  patient: Patient;
  allPatients: Patient[];
  sessions: DialysisSession[];
  onBack: () => void;
  onSelectPatient: (patientId: string) => void;
  onEditPatient: (patient: Patient) => void;
  onAddSession: (patientId: string) => void;
  onAddClinicalNote: (patientId: string, text: string) => void;
  onToggleMedication: (patientId: string, medId: string) => void;
  onAddMedication: (
    patientId: string,
    med: { name: string; dose: string; frequency: string; route: 'IV' | 'PO' | 'SC' }
  ) => void;
}

type DetailSubTab = 'overview' | 'history' | 'vitals' | 'medications' | 'notes';

export const PatientDetailsView: React.FC<PatientDetailsViewProps> = ({
  patient,
  allPatients,
  sessions,
  onBack,
  onSelectPatient,
  onEditPatient,
  onAddSession,
  onAddClinicalNote,
  onToggleMedication,
  onAddMedication,
}) => {
  const [subTab, setSubTab] = useState<DetailSubTab>('overview');
  const [newNoteText, setNewNoteText] = useState('');
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medFreq, setMedFreq] = useState('OD');
  const [medRoute, setMedRoute] = useState<'IV' | 'PO' | 'SC'>('PO');

  const patientSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.patientId === patient.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [sessions, patient.id]
  );

  const recentCompleted = patientSessions.filter((s) => s.status === 'Completed').slice(0, 4);

  const latestVitals = patient.vitalsHistory[patient.vitalsHistory.length - 1];

  const bpTrendData = useMemo(
    () =>
      patient.vitalsHistory.map((v) => ({
        label: v.date.slice(5),
        v1: v.preBpSys,
        v2: v.postBpSys,
      })),
    [patient.vitalsHistory]
  );

  const ufKtvTrendData = useMemo(
    () =>
      patient.vitalsHistory.map((v) => ({
        label: v.date.slice(5),
        v1: v.ufLiters,
        v2: v.ktv,
      })),
    [patient.vitalsHistory]
  );

  const formatDate = (iso: string) => {
    const [y, m, d] = iso.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d} ${months[Number(m) - 1] || m} ${y}`;
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    onAddClinicalNote(patient.id, newNoteText.trim());
    setNewNoteText('');
  };

  const handleMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim() || !medDose.trim()) return;
    onAddMedication(patient.id, {
      name: medName.trim(),
      dose: medDose.trim(),
      frequency: medFreq,
      route: medRoute,
    });
    setMedName('');
    setMedDose('');
  };

  return (
    <div className="space-y-4">
      {/* Top Header with Quick Patient Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Back to patients"
            className="w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">Patient Details</h1>
            <p className="text-xs text-slate-500">
              Complete dialysis profile and treatment history
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Patient Switcher so user can see all charts & data change per patient */}
          <select
            value={patient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            aria-label="Switch patient"
            className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            {allPatients.map((p) => (
              <option key={p.id} value={p.id}>
                Switch Patient: {p.name} ({p.uhid})
              </option>
            ))}
          </select>

          <button
            onClick={() => onEditPatient(patient)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 shadow-xs cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Patient
          </button>

          <button
            onClick={() => onAddSession(patient.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Session
          </button>
        </div>
      </div>

      {/* Patient Profile Summary + 4 Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3.5">
        {/* Main Patient Card */}
        <div className="xl:col-span-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base shrink-0 ${patient.avatarBg} ${patient.avatarText}`}
              >
                {patient.initials}
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0b1636]">{patient.name}</h2>
                <p className="text-xs text-slate-500">UHID: {patient.uhid}</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                patient.status === 'Active'
                  ? 'bg-emerald-50 text-emerald-600'
                  : patient.status === 'Follow-up'
                  ? 'bg-sky-50 text-sky-600'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {patient.status}
            </span>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {patient.age} Y / {patient.gender === 'M' ? 'Male' : 'Female'}
            </span>
            <span className="font-medium text-slate-700">{patient.diagnosis}</span>
            <span
              className={`px-2 py-0.5 rounded-full font-semibold ${
                patient.dialysisType === 'HD'
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-purple-50 text-purple-600'
              }`}
            >
              {patient.dialysisType === 'HD' ? 'Hemodialysis (HD)' : 'Peritoneal (PD)'}
            </span>
          </div>
        </div>

        {/* Next Session */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Next Session</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              {formatDate(patient.nextSessionDate)}
            </div>
            <div className="text-[11px] font-semibold text-slate-700">{patient.nextSessionTime}</div>
          </div>
        </div>

        {/* Station */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Station</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">{patient.defaultStation}</div>
          </div>
        </div>

        {/* Vascular Access */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Vascular Access</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5 leading-snug">
              {patient.vascularAccess}
            </div>
          </div>
        </div>

        {/* Duration */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Duration</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              {patient.sessionDurationHrs.toFixed(1)} hrs / session
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'overview', label: 'Overview', icon: User },
            { id: 'history', label: 'Treatment History', icon: Calendar },
            { id: 'vitals', label: 'Vitals & Labs', icon: FlaskConical },
            { id: 'medications', label: 'Medications', icon: Pill },
            { id: 'notes', label: 'Notes & Follow-ups', icon: FileText },
          ] as { id: DetailSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#e8f1ff] text-[#1d6ae5] shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Sub-Tab Content */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Dialysis Sessions */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#2563eb]" />
                <h3 className="text-base font-bold text-[#0b1636]">Recent Dialysis Sessions</h3>
              </div>
              <button
                onClick={() => setSubTab('history')}
                className="text-xs font-semibold text-[#f97316] hover:text-[#ea580c] flex items-center gap-1 cursor-pointer"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-500 text-xs font-semibold">
                    <th className="py-2.5 px-3 rounded-l-xl">Date</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Duration</th>
                    <th className="py-2.5 px-3">UF Volume</th>
                    <th className="py-2.5 px-3 rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentCompleted.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No completed sessions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentCompleted.map((ses) => (
                      <tr key={ses.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-3 font-medium text-slate-700">
                          {formatDate(ses.date)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              ses.type === 'HD'
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-purple-50 text-purple-600'
                            }`}
                          >
                            {ses.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700">{ses.durationHrs.toFixed(1)} hrs</td>
                        <td className="py-3 px-3 font-medium text-slate-800">
                          {ses.ufAchievedL.toFixed(1)} L
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600">
                            {ses.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: Next Follow-up & Key Clinical Notes */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2.5 mb-4">
                <Calendar className="w-5 h-5 text-[#2563eb]" />
                <h3 className="text-base font-bold text-[#0b1636]">Next Follow-up</h3>
              </div>
              <button
                onClick={() => setSubTab('notes')}
                className="w-full p-4 rounded-xl bg-purple-50/70 border border-purple-100 flex items-center justify-between text-left hover:bg-purple-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white text-purple-600 flex items-center justify-center shadow-xs">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {patient.nextFollowUp.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {patient.nextFollowUp.date}, {patient.nextFollowUp.time} ·{' '}
                      {patient.nextFollowUp.doctor}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-[#2563eb]" />
                  <h3 className="text-base font-bold text-[#0b1636]">Key Clinical Notes</h3>
                </div>
                <button
                  onClick={() => setSubTab('notes')}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  + Add Note
                </button>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
                {patient.clinicalNotes.map((note) => (
                  <li key={note.id} className="leading-relaxed">
                    <span>{note.text}</span>
                    <span className="text-[11px] text-slate-400 ml-1.5">
                      ({note.date})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-1">
              UF Volume (L) &amp; Kt/V Adequacy Trend — {patient.name}
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Ultrafiltration volume removed and dialysis adequacy across recent sessions
            </p>
            <InteractiveLineChart
              data={ufKtvTrendData}
              label1="UF Volume (L)"
              label2="Kt/V"
              color1="#2563eb"
              color2="#10b981"
              height={175}
            />
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-4">
              Full Treatment History ({patientSessions.length} sessions)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-semibold">
                    <th className="py-2.5 px-3 rounded-l-xl">Date &amp; Time</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Station</th>
                    <th className="py-2.5 px-3">Duration</th>
                    <th className="py-2.5 px-3">UF Target / Achieved</th>
                    <th className="py-2.5 px-3">Complication</th>
                    <th className="py-2.5 px-3 rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patientSessions.map((ses) => (
                    <tr key={ses.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {formatDate(ses.date)} · {ses.time}
                      </td>
                      <td className="py-3 px-3">{ses.type}</td>
                      <td className="py-3 px-3">{ses.stationId}</td>
                      <td className="py-3 px-3">{ses.durationHrs.toFixed(1)} hrs</td>
                      <td className="py-3 px-3">
                        {ses.ufAchievedL.toFixed(1)} L / {ses.ufTargetL.toFixed(1)} L
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600">{ses.complication}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            ses.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-600'
                              : ses.status === 'In Progress'
                              ? 'bg-blue-50 text-blue-600'
                              : ses.status === 'Scheduled'
                              ? 'bg-sky-50 text-sky-600'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {ses.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'vitals' && (
        <div className="space-y-6">
          {/* Latest Lab Snapshot */}
          {latestVitals && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                <div className="text-xs text-slate-500">Hemoglobin</div>
                <div className="text-xl font-bold text-[#0b1636] mt-1">
                  {latestVitals.hemoglobin} <span className="text-xs font-normal text-slate-400">g/dL</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                <div className="text-xs text-slate-500">Potassium (K+)</div>
                <div className="text-xl font-bold text-[#0b1636] mt-1">
                  {latestVitals.potassium} <span className="text-xs font-normal text-slate-400">mEq/L</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                <div className="text-xs text-slate-500">Creatinine</div>
                <div className="text-xl font-bold text-[#0b1636] mt-1">
                  {latestVitals.creatinine} <span className="text-xs font-normal text-slate-400">mg/dL</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                <div className="text-xs text-slate-500">Phosphorus</div>
                <div className="text-xl font-bold text-[#0b1636] mt-1">
                  {latestVitals.phosphorus} <span className="text-xs font-normal text-slate-400">mg/dL</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                <div className="text-xs text-slate-500">Dry Weight</div>
                <div className="text-xl font-bold text-[#0b1636] mt-1">
                  {patient.dryWeightKg} <span className="text-xs font-normal text-slate-400">kg</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-1">
              Pre-HD vs Post-HD Systolic BP (mmHg) — {patient.name}
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Hemodynamic stability across recent dialysis treatments
            </p>
            <InteractiveLineChart
              data={bpTrendData}
              label1="Pre-HD Systolic"
              label2="Post-HD Systolic"
              color1="#f97316"
              color2="#2563eb"
              unit=" mmHg"
              height={175}
            />
          </div>
        </div>
      )}

      {subTab === 'medications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-4">
              Renal &amp; Dialysis Medications — {patient.name}
            </h3>
            <div className="divide-y divide-slate-100">
              {patient.medications.map((m) => (
                <div key={m.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      {m.name}{' '}
                      <span className="text-xs font-normal text-slate-500">({m.dose})</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {m.frequency} · Route: {m.route}
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleMedication(patient.id, m.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      m.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {m.active ? 'Active' : 'Discontinued'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-4">Add Medication</h3>
            <form onSubmit={handleMedSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Medication name"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Dose (e.g. 4000 IU)"
                value={medDose}
                onChange={(e) => setMedDose(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Frequency"
                  value={medFreq}
                  onChange={(e) => setMedFreq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
                />
                <select
                  value={medRoute}
                  onChange={(e) => setMedRoute(e.target.value as 'IV' | 'PO' | 'SC')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="IV">IV</option>
                  <option value="PO">PO</option>
                  <option value="SC">SC</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold cursor-pointer"
              >
                Prescribe Medication
              </button>
            </form>
          </div>
        </div>
      )}

      {subTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] space-y-4">
            <h3 className="text-base font-bold text-[#0b1636]">
              Clinical Progress Notes — {patient.name}
            </h3>
            <div className="space-y-3">
              {patient.clinicalNotes.map((note) => (
                <div key={note.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-slate-700">{note.author}</span>
                    <span>{note.date}</span>
                  </div>
                  <p className="text-sm text-slate-700">{note.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <h3 className="text-base font-bold text-[#0b1636] mb-3">Add Clinical Note</h3>
            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <textarea
                rows={4}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Enter nephrology / nursing observation..."
                required
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold cursor-pointer"
              >
                Save Clinical Note
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
