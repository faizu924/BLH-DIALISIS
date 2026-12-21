import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Eye,
  MoreVertical,
  Plus,
  CheckCircle2,
  Play,
  XCircle,
} from 'lucide-react';
import type {
  DialysisSession,
  DialysisStation,
  Patient,
  SessionStatus,
} from '../types/dialysis';

interface SessionsViewProps {
  patients: Patient[];
  sessions: DialysisSession[];
  stations: DialysisStation[];
  selectedDate: string;
  onChangeDate: (date: string) => void;
  onOpenScheduleModal: () => void;
  onSelectPatient: (patientId: string) => void;
  onUpdateSessionStatus: (sessionId: string, status: SessionStatus) => void;
}

type SessionFilterTab = 'today' | 'upcoming' | 'completed' | 'cancelled';

export const SessionsView: React.FC<SessionsViewProps> = ({
  patients,
  sessions,
  stations,
  selectedDate,
  onChangeDate,
  onOpenScheduleModal,
  onSelectPatient,
  onUpdateSessionStatus,
}) => {
  const [filterTab, setFilterTab] = useState<SessionFilterTab>('today');
  const [stationFilter, setStationFilter] = useState<string>('ALL');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const today = sessions.filter((s) => s.date === selectedDate).length;
    const upcoming = sessions.filter((s) => s.status === 'Scheduled').length;
    const completed = sessions.filter((s) => s.status === 'Completed').length;
    const cancelled = sessions.filter((s) => s.status === 'Cancelled').length;
    return { today, upcoming, completed, cancelled };
  }, [sessions, selectedDate]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (stationFilter !== 'ALL' && s.stationId !== stationFilter) return false;
      if (filterTab === 'today') return s.date === selectedDate;
      if (filterTab === 'upcoming') return s.status === 'Scheduled';
      if (filterTab === 'completed') return s.status === 'Completed';
      if (filterTab === 'cancelled') return s.status === 'Cancelled';
      return true;
    });
  }, [sessions, filterTab, stationFilter, selectedDate]);

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#f97316]">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">Dialysis Sessions</h1>
            <p className="text-xs text-slate-500">Plan, manage and track dialysis treatments</p>
          </div>
        </div>

        <button
          onClick={onOpenScheduleModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Schedule Session
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'today', label: `Today (${pad2(counts.today)})` },
              { id: 'upcoming', label: `Upcoming (${pad2(counts.upcoming)})` },
              { id: 'completed', label: `Completed (${pad2(counts.completed)})` },
              { id: 'cancelled', label: `Cancelled (${pad2(counts.cancelled)})` },
            ] as { id: SessionFilterTab; label: string }[]
          ).map((t) => {
            const active = filterTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setFilterTab(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#e8f1ff] text-[#1d6ae5] shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 shadow-xs">
            <Calendar className="w-4 h-4 text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <select
            value={stationFilter}
            onChange={(e) => setStationFilter(e.target.value)}
            className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Stations</option>
            {stations.map((st) => (
              <option key={st.id} value={st.id}>
                {st.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 text-slate-600 text-xs font-semibold border-b border-slate-100">
                <th className="py-2.5 px-4">Time</th>
                <th className="py-2.5 px-3">Patient</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Station</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No dialysis sessions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((ses) => {
                  const patient = patients.find((p) => p.id === ses.patientId);
                  if (!patient) return null;
                  return (
                    <tr key={ses.id} className="hover:bg-slate-50/60 transition-colors text-[13px]">
                      <td className="py-2.5 px-4 font-medium text-slate-700 whitespace-nowrap">
                        <div>{ses.time}</div>
                        <div className="text-[11px] text-slate-400">{ses.date}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onSelectPatient(patient.id)}
                          className="flex items-center gap-3 text-left group cursor-pointer"
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${patient.avatarBg} ${patient.avatarText}`}
                          >
                            {patient.initials}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 group-hover:text-[#1d6ae5] transition-colors">
                              {patient.name}
                            </div>
                            <div className="text-xs text-slate-400">
                              {patient.uhid} &nbsp;|&nbsp; {patient.age} Y / {patient.gender}
                            </div>
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            ses.type === 'HD'
                              ? 'bg-blue-50 text-blue-600'
                              : 'bg-purple-50 text-purple-600'
                          }`}
                        >
                          {ses.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">{ses.stationId}</td>
                      <td className="py-3.5 px-4 text-slate-700">{ses.durationHrs.toFixed(1)} hrs</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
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
                      <td className="py-3.5 px-5 text-right relative">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectPatient(patient.id)}
                            title="View Patient Details"
                            className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === ses.id ? null : ses.id))
                              }
                              title="Session Actions"
                              className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {openMenuId === ses.id && (
                              <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-left">
                                {ses.status === 'Scheduled' && (
                                  <button
                                    onClick={() => {
                                      onUpdateSessionStatus(ses.id, 'In Progress');
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Play className="w-3.5 h-3.5" /> Start Session
                                  </button>
                                )}
                                {(ses.status === 'In Progress' || ses.status === 'Scheduled') && (
                                  <button
                                    onClick={() => {
                                      onUpdateSessionStatus(ses.id, 'Completed');
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                                  </button>
                                )}
                                {ses.status !== 'Cancelled' && ses.status !== 'Completed' && (
                                  <button
                                    onClick={() => {
                                      onUpdateSessionStatus(ses.id, 'Cancelled');
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" /> Cancel Session
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    onSelectPatient(patient.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Patient Profile
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
