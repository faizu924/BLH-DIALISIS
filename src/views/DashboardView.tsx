import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BedDouble,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import type {
  DialysisSession,
  DialysisStation,
  NavTab,
  Patient,
} from '../types/dialysis';
import { InteractiveBarChart, InteractiveDonutChart } from '../components/Charts';

interface DashboardViewProps {
  patients: Patient[];
  sessions: DialysisSession[];
  stations: DialysisStation[];
  selectedDate: string;
  onChangeDate: (date: string) => void;
  onNavigateTab: (tab: NavTab) => void;
  onSelectPatient: (patientId: string) => void;
}

const DATE_OPTIONS = [
  { value: '2026-12-21', label: 'Mon, Dec 21, 2026' },
  { value: '2026-12-22', label: 'Tue, Dec 22, 2026' },
  { value: '2026-12-23', label: 'Wed, Dec 23, 2026' },
  { value: '2026-12-19', label: 'Sat, Dec 19, 2026' },
  { value: '2026-12-18', label: 'Fri, Dec 18, 2026' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  patients,
  sessions,
  stations,
  selectedDate,
  onChangeDate,
  onNavigateTab,
  onSelectPatient,
}) => {
  const daySessions = useMemo(
    () => sessions.filter((s) => s.date === selectedDate),
    [sessions, selectedDate]
  );

  const completedCount = daySessions.filter((s) => s.status === 'Completed').length;
  const scheduledCount = daySessions.filter((s) => s.status === 'Scheduled').length;
  const inProgressCount = daySessions.filter((s) => s.status === 'In Progress').length;

  const inUseStations = stations.filter((s) => s.status === 'In Use').length;
  const availableStations = stations.filter((s) => s.status === 'Available').length;
  const maintenanceStations = stations.filter((s) => s.status === 'Maintenance').length;

  // Dynamic chart data: Dialysis volume across recent dates
  const volumeChartData = useMemo(() => {
    const dates = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22'];
    return dates.map((d) => {
      const ds = sessions.filter((s) => s.date === d && s.status !== 'Cancelled');
      const hd = ds.filter((s) => s.type === 'HD').length;
      const pd = ds.filter((s) => s.type === 'PD').length;
      const shortLabel = d.slice(8) + ' Dec';
      return { label: shortLabel, primary: hd, secondary: pd };
    });
  }, [sessions]);

  const modalityDonut = useMemo(() => {
    const hdPatients = patients.filter((p) => p.dialysisType === 'HD').length;
    const pdPatients = patients.filter((p) => p.dialysisType === 'PD').length;
    return [
      { label: 'Hemodialysis (HD)', value: hdPatients, color: '#3b82f6' },
      { label: 'Peritoneal (PD)', value: pdPatients, color: '#a855f7' },
    ];
  }, [patients]);

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const scheduleRows = daySessions.slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#f97316]">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">
              Dialysis Dashboard
            </h1>
            <p className="text-xs text-slate-500">
              Overview of dialysis services and treatment status
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 shadow-xs">
          <Calendar className="w-4 h-4 text-slate-500" />
          <select
            value={selectedDate}
            onChange={(e) => onChangeDate(e.target.value)}
            aria-label="Select dashboard date"
            className="text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => onNavigateTab('patients')}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#eaf2ff] text-[#2563eb] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Patients</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl font-bold text-[#0b1636]">{patients.length}</span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" />
                Active
              </span>
            </div>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('sessions')}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#e7f9ef] text-[#10b981] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Today&apos;s Sessions</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl font-bold text-[#0b1636]">{pad2(daySessions.length)}</span>
              {inProgressCount > 0 && (
                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                  {inProgressCount} live
                </span>
              )}
            </div>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('sessions')}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#f3eaff] text-[#8b5cf6] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Completed</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">{pad2(completedCount)}</div>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('sessions')}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#ffeaf2] text-[#ec4899] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Scheduled</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">{pad2(scheduledCount)}</div>
          </div>
        </div>
      </div>

      {/* Row 1: Today's Dialysis Schedule — Full Horizontal Page Fit */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] w-full">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-[#2563eb]" />
            <h2 className="text-base font-bold text-[#0b1636]">Today&apos;s Dialysis Schedule</h2>
          </div>
          <button
            onClick={() => onNavigateTab('sessions')}
            className="text-xs font-semibold text-[#f97316] hover:text-[#ea580c] flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 text-xs font-semibold">
                <th className="py-2.5 px-3.5 rounded-l-xl">Time</th>
                <th className="py-2.5 px-3.5">Patient</th>
                <th className="py-2.5 px-3.5">Type</th>
                <th className="py-2.5 px-3.5">Station</th>
                <th className="py-2.5 px-3.5">Duration</th>
                <th className="py-2.5 px-3.5">UF Target</th>
                <th className="py-2.5 px-3.5 rounded-r-xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {scheduleRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-sm">
                    No dialysis sessions scheduled for this date.
                  </td>
                </tr>
              ) : (
                scheduleRows.map((ses) => {
                  const patient = patients.find((p) => p.id === ses.patientId);
                  if (!patient) return null;
                  return (
                    <tr
                      key={ses.id}
                      onClick={() => onSelectPatient(patient.id)}
                      className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3.5 font-medium text-slate-700 whitespace-nowrap">
                        {ses.time}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${patient.avatarBg} ${patient.avatarText}`}
                          >
                            {patient.initials}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 leading-tight">
                              {patient.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {patient.uhid} · {patient.age}Y/{patient.gender}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5">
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
                      <td className="py-2.5 px-3.5 font-medium text-slate-700">{ses.stationId}</td>
                      <td className="py-2.5 px-3.5 text-slate-600">
                        {ses.durationHrs.toFixed(1)} hrs
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-600">
                        {ses.ufTargetL.toFixed(1)} L
                      </td>
                      <td className="py-2.5 px-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            ses.status === 'In Progress'
                              ? 'bg-emerald-50 text-emerald-600'
                              : ses.status === 'Scheduled'
                              ? 'bg-sky-50 text-sky-600'
                              : ses.status === 'Completed'
                              ? 'bg-violet-50 text-violet-600'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {ses.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 2: Dialysis Stations — Full Horizontal Page Fit with Rich Bay Details */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] w-full space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BedDouble className="w-5 h-5 text-[#2563eb]" />
            <div>
              <h2 className="text-base font-bold text-[#0b1636]">Dialysis Stations</h2>
              <p className="text-xs text-slate-500">
                Real-time bay occupancy, sanitization, and machine readiness ({stations.length} total bays)
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('stations')}
            className="text-xs font-semibold text-[#f97316] hover:text-[#ea580c] flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigateTab('stations')}
            className="rounded-xl bg-[#e8fbf0] p-3.5 flex items-center gap-3 text-left hover:scale-[1.01] transition-transform cursor-pointer"
          >
            <CheckCircle2 className="w-6 h-6 text-[#10b981] shrink-0" />
            <div>
              <div className="text-xl font-bold text-[#0b1636] leading-none">{pad2(inUseStations)}</div>
              <div className="text-xs font-medium text-slate-600 mt-1">In Use</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('stations')}
            className="rounded-xl bg-[#eaf3ff] p-3.5 flex items-center gap-3 text-left hover:scale-[1.01] transition-transform cursor-pointer"
          >
            <BedDouble className="w-6 h-6 text-[#2563eb] shrink-0" />
            <div>
              <div className="text-xl font-bold text-[#0b1636] leading-none">{pad2(availableStations)}</div>
              <div className="text-xs font-medium text-slate-600 mt-1">Available</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('stations')}
            className="rounded-xl bg-[#f3eaff] p-3.5 flex items-center gap-3 text-left hover:scale-[1.01] transition-transform cursor-pointer"
          >
            <Activity className="w-6 h-6 text-[#8b5cf6] shrink-0" />
            <div>
              <div className="text-xl font-bold text-[#0b1636] leading-none">
                {pad2(stations.filter((s) => s.status === 'Cleaning').length)}
              </div>
              <div className="text-xs font-medium text-slate-600 mt-1">Cleaning</div>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('stations')}
            className="rounded-xl bg-[#fff7e6] p-3.5 flex items-center gap-3 text-left hover:scale-[1.01] transition-transform cursor-pointer"
          >
            <Wrench className="w-6 h-6 text-[#eab308] shrink-0" />
            <div>
              <div className="text-xl font-bold text-[#0b1636] leading-none">
                {pad2(maintenanceStations)}
              </div>
              <div className="text-xs font-medium text-slate-600 mt-1">Maintenance</div>
            </div>
          </button>
        </div>

        {/* Live Bay Snapshot Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          {stations.slice(0, 6).map((st) => {
            const ses = st.currentSessionId
              ? sessions.find((s) => s.id === st.currentSessionId)
              : undefined;
            const pat = ses ? patients.find((p) => p.id === ses.patientId) : undefined;
            const pct =
              ses && ses.durationHrs > 0
                ? Math.min(100, Math.round((ses.elapsedHrs / ses.durationHrs) * 100))
                : 0;
            return (
              <button
                key={st.id}
                onClick={() => onNavigateTab('stations')}
                className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-bold text-slate-800">{st.id}</span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      st.status === 'In Use'
                        ? 'bg-emerald-100 text-emerald-700'
                        : st.status === 'Available'
                        ? 'bg-sky-100 text-sky-700'
                        : st.status === 'Cleaning'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {st.status}
                  </span>
                </div>
                {pat && ses ? (
                  <div>
                    <div className="text-[11px] font-semibold text-slate-700 truncate">{pat.name}</div>
                    <div className="mt-1 h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 truncate">{st.machineModel}</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: Live Department Charts Row — Equal width & height */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="text-base font-bold text-[#0b1636]">
                Dialysis Session Volume (HD vs PD)
              </h2>
              <p className="text-xs text-slate-500">
                Live session distribution across recent treatment days
              </p>
            </div>
          </div>
          <InteractiveBarChart
            data={volumeChartData}
            primaryLabel="HD Sessions"
            secondaryLabel="PD Sessions"
            height={145}
          />
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0b1636]">Patient Modality Mix</h2>
            <p className="text-xs text-slate-500">
              Touch or hover a segment to inspect modality breakdown
            </p>
          </div>
          <div className="flex-1 flex items-center">
            <InteractiveDonutChart
              segments={modalityDonut}
              centerLabel="Patients"
              centerValue={patients.length}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
            <div className="p-2 rounded-xl bg-slate-50/80">
              <div className="text-[11px] text-slate-500">AV Fistula / Graft</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {
                  patients.filter(
                    (p) =>
                      p.vascularAccess.toLowerCase().includes('fistula') ||
                      p.vascularAccess.toLowerCase().includes('graft')
                  ).length
                }{' '}
                patients
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50/80">
              <div className="text-[11px] text-slate-500">Catheter Access</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {
                  patients.filter((p) =>
                    p.vascularAccess.toLowerCase().includes('catheter')
                  ).length
                }{' '}
                patients
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50/80">
              <div className="text-[11px] text-slate-500">Avg. Target UF</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {(
                  patients.reduce((sum, p) => sum + p.targetUfLiters, 0) /
                  Math.max(1, patients.length)
                ).toFixed(1)}{' '}
                L
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
