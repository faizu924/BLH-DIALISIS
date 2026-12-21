import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
  Plus,
  Search,
  Users,
  Edit3,
} from 'lucide-react';
import type {
  DialysisStation,
  DialysisType,
  Patient,
  PatientStatus,
} from '../types/dialysis';

interface PatientsViewProps {
  patients: Patient[];
  stations: DialysisStation[];
  onOpenAddPatient: () => void;
  onEditPatient: (patient: Patient) => void;
  onSelectPatient: (patientId: string) => void;
  onScheduleForPatient: (patientId: string) => void;
}

const PAGE_SIZE = 5;

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  stations,
  onOpenAddPatient,
  onEditPatient,
  onSelectPatient,
  onScheduleForPatient,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | DialysisType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PatientStatus>('ALL');
  const [stationFilter, setStationFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.uhid.toLowerCase().includes(q) &&
        !p.mobile.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (typeFilter !== 'ALL' && p.dialysisType !== typeFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (stationFilter !== 'ALL' && p.defaultStation !== stationFilter) return false;
      return true;
    });
  }, [patients, search, typeFilter, statusFilter, stationFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const formatSessionDate = (iso: string) => {
    const [y, m, d] = iso.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d} ${months[Number(m) - 1] || m} ${y}`;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#f97316]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">Dialysis Patients</h1>
            <p className="text-xs text-slate-500">View and manage all dialysis patients</p>
          </div>
        </div>

        <button
          onClick={onOpenAddPatient}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name / UHID / mobile"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200/80 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'ALL' | DialysisType);
              setPage(1);
            }}
            className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="ALL">Dialysis Type: All</option>
            <option value="HD">Dialysis Type: HD</option>
            <option value="PD">Dialysis Type: PD</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | PatientStatus);
              setPage(1);
            }}
            className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="ALL">Status: All</option>
            <option value="Active">Status: Active</option>
            <option value="Follow-up">Status: Follow-up</option>
            <option value="Inactive">Status: Inactive</option>
          </select>

          <select
            value={stationFilter}
            onChange={(e) => {
              setStationFilter(e.target.value);
              setPage(1);
            }}
            className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="ALL">Station: All</option>
            {stations.map((st) => (
              <option key={st.id} value={st.id}>
                Station: {st.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 text-slate-600 text-xs font-semibold border-b border-slate-100">
                <th className="py-2.5 px-4">Patient</th>
                <th className="py-2.5 px-3">UHID</th>
                <th className="py-2.5 px-3">Age / Gender</th>
                <th className="py-2.5 px-3">Dialysis Type</th>
                <th className="py-2.5 px-3">Next Session</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No patients match your search criteria.
                  </td>
                </tr>
              ) : (
                pageRows.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors text-[13px]">
                    <td className="py-2.5 px-4">
                      <button
                        onClick={() => onSelectPatient(p.id)}
                        className="flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${p.avatarBg} ${p.avatarText}`}
                        >
                          {p.initials}
                        </div>
                        <span className="font-semibold text-slate-900 group-hover:text-[#1d6ae5] transition-colors">
                          {p.name}
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{p.uhid}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {p.age} Y / {p.gender}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          p.dialysisType === 'HD'
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-purple-50 text-purple-600'
                        }`}
                      >
                        {p.dialysisType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatSessionDate(p.nextSessionDate)}, {p.nextSessionTime}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          p.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-600'
                            : p.status === 'Follow-up'
                            ? 'bg-sky-50 text-sky-600'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right relative">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onSelectPatient(p.id)}
                          title="View Patient Details"
                          className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setOpenMenuId((prev) => (prev === p.id ? null : p.id))}
                            title="Patient Actions"
                            className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openMenuId === p.id && (
                            <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-left">
                              <button
                                onClick={() => {
                                  onSelectPatient(p.id);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" /> View Full Profile
                              </button>
                              <button
                                onClick={() => {
                                  onEditPatient(p);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit Patient
                              </button>
                              <button
                                onClick={() => {
                                  onScheduleForPatient(p.id);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Calendar className="w-3.5 h-3.5" /> Schedule Session
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing {filtered.length === 0 ? 0 : startIdx + 1} –{' '}
            {Math.min(startIdx + PAGE_SIZE, filtered.length)} of {filtered.length} patients
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  n === currentPage
                    ? 'bg-[#2563eb] text-white shadow-xs'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
