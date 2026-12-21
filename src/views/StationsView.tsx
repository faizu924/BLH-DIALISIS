import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  CheckCircle2,
  Clock,
  Droplets,
  Eye,
  Plus,
  Sparkles,
  Square,
  Wrench,
  Calendar,
} from 'lucide-react';
import type {
  DialysisSession,
  DialysisStation,
  Patient,
  StationStatus,
} from '../types/dialysis';

interface StationsViewProps {
  stations: DialysisStation[];
  sessions: DialysisSession[];
  patients: Patient[];
  onOpenAddStation: () => void;
  onAssignSession: (stationId: string) => void;
  onEndSession: (stationId: string, sessionId: string) => void;
  onUpdateStationStatus: (stationId: string, status: StationStatus) => void;
  onViewPatient: (patientId: string) => void;
}

export const StationsView: React.FC<StationsViewProps> = ({
  stations,
  sessions,
  patients,
  onOpenAddStation,
  onAssignSession,
  onEndSession,
  onUpdateStationStatus,
  onViewPatient,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | StationStatus>('ALL');
  const [selectedStationId, setSelectedStationId] = useState<string>(stations[0]?.id || 'S-01');

  const counts = useMemo(() => {
    return {
      total: stations.length,
      inUse: stations.filter((s) => s.status === 'In Use').length,
      available: stations.filter((s) => s.status === 'Available').length,
      maintenance: stations.filter((s) => s.status === 'Maintenance').length,
    };
  }, [stations]);

  const filteredStations = useMemo(() => {
    if (statusFilter === 'ALL') return stations;
    return stations.filter((s) => s.status === statusFilter);
  }, [stations, statusFilter]);

  const selectedStation =
    stations.find((s) => s.id === selectedStationId) || stations[0];

  const activeSession = selectedStation?.currentSessionId
    ? sessions.find((s) => s.id === selectedStation.currentSessionId)
    : undefined;
  const activePatient = activeSession
    ? patients.find((p) => p.id === activeSession.patientId)
    : undefined;

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#2563eb]">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">Dialysis Stations</h1>
            <p className="text-xs text-slate-500">
              Monitor and manage all dialysis stations in real time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | StationStatus)}
            className="bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Stations</option>
            <option value="In Use">In Use</option>
            <option value="Available">Available</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Maintenance">Maintenance</option>
          </select>

          <button
            onClick={onOpenAddStation}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Station
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#eaf2ff] text-[#2563eb] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Stations</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">{pad2(counts.total)}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#e7f9ef] text-[#10b981] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">In Use</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">{pad2(counts.inUse)}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#eaf3ff] text-[#3b82f6] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Available</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">
              {pad2(counts.available)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#fff7e6] text-[#eab308] flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Maintenance</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">
              {pad2(counts.maintenance)}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Station Status Grid */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2.5 mb-5">
            <BedDouble className="w-5 h-5 text-[#2563eb]" />
            <h2 className="text-base font-bold text-[#0b1636]">Station Status</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredStations.map((st) => {
              const ses = st.currentSessionId
                ? sessions.find((s) => s.id === st.currentSessionId)
                : undefined;
              const pat = ses ? patients.find((p) => p.id === ses.patientId) : undefined;
              const isSelected = selectedStation?.id === st.id;
              const pct =
                ses && ses.durationHrs > 0
                  ? Math.min(100, Math.round((ses.elapsedHrs / ses.durationHrs) * 100))
                  : 0;

              return (
                <button
                  key={st.id}
                  onClick={() => setSelectedStationId(st.id)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/15'
                      : st.status === 'Maintenance'
                      ? 'border-pink-100 bg-pink-50/25 hover:border-pink-200'
                      : 'border-slate-100 bg-white hover:border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#0b1636]">
                      <BedDouble className="w-4 h-4 text-[#2563eb]" />
                      {st.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        st.status === 'In Use'
                          ? 'bg-emerald-50 text-emerald-600'
                          : st.status === 'Available'
                          ? 'bg-sky-50 text-sky-600'
                          : st.status === 'Cleaning'
                          ? 'bg-purple-50 text-purple-600'
                          : 'bg-pink-50 text-pink-600'
                      }`}
                    >
                      {st.status}
                    </span>
                  </div>

                  {st.status === 'In Use' && pat && ses ? (
                    <div>
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${pat.avatarBg} ${pat.avatarText}`}
                        >
                          {pat.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {pat.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {ses.type} · {ses.elapsedHrs.toFixed(1)} hrs / {ses.durationHrs.toFixed(1)} hrs
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563eb] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600">{pct}%</span>
                      </div>
                    </div>
                  ) : st.status === 'Available' ? (
                    <div className="py-3 flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <BedDouble className="w-4 h-4 text-blue-500" />
                      Ready for Session
                    </div>
                  ) : st.status === 'Cleaning' ? (
                    <div className="py-3 flex items-center gap-2 text-xs text-purple-700 font-medium">
                      <Sparkles className="w-4 h-4 text-purple-500" />
                      Sanitization in Progress
                    </div>
                  ) : (
                    <div className="py-3 flex items-center gap-2 text-xs text-pink-700 font-medium">
                      <Wrench className="w-4 h-4 text-pink-500" />
                      Under Maintenance
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Station Details Panel */}
        {selectedStation && (
          <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#2563eb]" />
                <h2 className="text-base font-bold text-[#0b1636]">
                  Station Details – {selectedStation.id}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                {selectedStation.machineModel}
              </span>
            </div>

            {selectedStation.status === 'In Use' && activeSession && activePatient ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${activePatient.avatarBg} ${activePatient.avatarText}`}
                    >
                      {activePatient.initials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{activePatient.name}</div>
                      <div className="text-xs text-slate-400">
                        UHID: {activePatient.uhid} | {activePatient.age} Y / {activePatient.gender}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600">
                    In Progress
                  </span>
                </div>

                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-500 text-xs">
                      <Droplets className="w-4 h-4 text-blue-500" /> Dialysis Type
                    </span>
                    <span className="font-semibold text-slate-900">
                      {activeSession.type === 'HD' ? 'Hemodialysis (HD)' : 'Peritoneal (PD)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-500 text-xs">
                      <Clock className="w-4 h-4 text-blue-500" /> Session Duration
                    </span>
                    <span className="font-semibold text-slate-900">
                      {activeSession.durationHrs.toFixed(1)} hrs
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-500 text-xs">
                      <Droplets className="w-4 h-4 text-blue-500" /> UF Target
                    </span>
                    <span className="font-semibold text-slate-900">
                      {activeSession.ufTargetL.toFixed(1)} L
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-500 text-xs">
                      <Calendar className="w-4 h-4 text-blue-500" /> Start Time
                    </span>
                    <span className="font-semibold text-slate-900">{activeSession.time}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="flex items-center gap-2 text-slate-500 text-xs">
                      <Clock className="w-4 h-4 text-blue-500" /> Elapsed Time
                    </span>
                    <span className="font-semibold text-slate-900">
                      {activeSession.elapsedHrs.toFixed(1)} hrs (
                      {Math.min(
                        100,
                        Math.round((activeSession.elapsedHrs / activeSession.durationHrs) * 100)
                      )}
                      %)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => onViewPatient(activePatient.id)}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-blue-600" />
                    View Session
                  </button>
                  <button
                    onClick={() => onEndSession(selectedStation.id, activeSession.id)}
                    className="py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-blue-700 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    End Session
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Wing</span>
                    <span className="font-semibold text-slate-800">{selectedStation.wing}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Status</span>
                    <span className="font-semibold text-slate-800">{selectedStation.status}</span>
                  </div>
                  {selectedStation.lastSanitized && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Last Sanitized</span>
                      <span className="font-semibold text-slate-800">
                        {selectedStation.lastSanitized}
                      </span>
                    </div>
                  )}
                </div>

                {selectedStation.status === 'Available' && (
                  <div className="space-y-2">
                    <button
                      onClick={() => onAssignSession(selectedStation.id)}
                      className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-semibold cursor-pointer"
                    >
                      Assign &amp; Start Session
                    </button>
                    <button
                      onClick={() => onUpdateStationStatus(selectedStation.id, 'Maintenance')}
                      className="w-full py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                    >
                      Send to Maintenance
                    </button>
                  </div>
                )}

                {selectedStation.status === 'Cleaning' && (
                  <button
                    onClick={() => onUpdateStationStatus(selectedStation.id, 'Available')}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Complete Sanitization (Mark Available)
                  </button>
                )}

                {selectedStation.status === 'Maintenance' && (
                  <button
                    onClick={() => onUpdateStationStatus(selectedStation.id, 'Available')}
                    className="w-full py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Complete Maintenance (Mark Available)
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
