import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BedDouble,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  DialysisSession,
  DialysisStation,
  GeneratedReport,
  Patient,
  ReportType,
} from '../types/dialysis';
import {
  InteractiveBarChart,
  InteractiveDonutChart,
  InteractiveLineChart,
} from '../components/Charts';

interface ReportsViewProps {
  patients: Patient[];
  sessions: DialysisSession[];
  stations: DialysisStation[];
  reports: GeneratedReport[];
  onGenerateReport: (category: ReportType, periodLabel: string) => void;
  onPreviewReport: (report: GeneratedReport) => void;
  onDownloadReport: (report: GeneratedReport) => void;
}

const DATE_RANGES = [
  { id: 'dec-1-21', label: '01 Dec 2026 – 21 Dec 2026', start: '2026-12-01', end: '2026-12-21' },
  { id: 'last-7', label: '15 Dec 2026 – 21 Dec 2026', start: '2026-12-15', end: '2026-12-21' },
  { id: 'all', label: 'All Recorded Sessions', start: '2026-01-01', end: '2026-12-31' },
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  patients,
  sessions,
  stations,
  reports,
  onGenerateReport,
  onPreviewReport,
  onDownloadReport,
}) => {
  const [dateRangeId, setDateRangeId] = useState('dec-1-21');
  const [activeReportTab, setActiveReportTab] = useState<ReportType>('Session Report');
  const [customType, setCustomType] = useState<ReportType>('Session Report');
  const [customRangeId, setCustomRangeId] = useState('dec-1-21');

  const activeRange = DATE_RANGES.find((r) => r.id === dateRangeId) || DATE_RANGES[0];

  const scopedSessions = useMemo(
    () =>
      sessions.filter((s) => s.date >= activeRange.start && s.date <= activeRange.end),
    [sessions, activeRange]
  );

  const metrics = useMemo(() => {
    const total = scopedSessions.length;
    const completed = scopedSessions.filter((s) => s.status === 'Completed').length;
    const uniquePatients = new Set(scopedSessions.map((s) => s.patientId)).size;
    const complications = scopedSessions.filter((s) => s.complication !== 'None').length;
    return { total, completed, uniquePatients, complications };
  }, [scopedSessions]);

  // Dynamic charts per report tab
  const sessionBarData = useMemo(() => {
    const byDate: Record<string, { hd: number; pd: number }> = {};
    scopedSessions.forEach((s) => {
      if (!byDate[s.date]) byDate[s.date] = { hd: 0, pd: 0 };
      if (s.type === 'HD') byDate[s.date].hd += 1;
      else byDate[s.date].pd += 1;
    });
    return Object.keys(byDate)
      .sort()
      .slice(-7)
      .map((d) => ({
        label: d.slice(8) + ' Dec',
        primary: byDate[d].hd,
        secondary: byDate[d].pd,
      }));
  }, [scopedSessions]);

  const stationUtilData = useMemo(() => {
    return stations.slice(0, 8).map((st) => {
      const count = scopedSessions.filter((s) => s.stationId === st.id).length;
      return { label: st.id, primary: count };
    });
  }, [stations, scopedSessions]);

  const outcomeLineData = useMemo(() => {
    const completedWithKtv = scopedSessions.filter((s) => s.ktv !== undefined);
    return completedWithKtv.slice(-8).map((s) => ({
      label: s.date.slice(5),
      v1: s.ktv ?? 1.4,
      v2: s.ufAchievedL,
    }));
  }, [scopedSessions]);

  const complicationSegments = useMemo(() => {
    const counts: Record<string, number> = {};
    scopedSessions.forEach((s) => {
      if (s.complication !== 'None') {
        counts[s.complication] = (counts[s.complication] || 0) + 1;
      }
    });
    const colors = ['#f43f5e', '#f97316', '#eab308', '#8b5cf6'];
    const entries = Object.entries(counts);
    if (entries.length === 0) {
      return [{ label: 'No Complications', value: 1, color: '#10b981' }];
    }
    return entries.map(([label, value], i) => ({
      label,
      value,
      color: colors[i % colors.length],
    }));
  }, [scopedSessions]);

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#2563eb]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1636] tracking-tight">Dialysis Reports</h1>
            <p className="text-xs text-slate-500">
              View, analyze and download dialysis department reports
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 shadow-xs">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select
              value={dateRangeId}
              onChange={(e) => setDateRangeId(e.target.value)}
              className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            >
              {DATE_RANGES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onGenerateReport(activeReportTab, activeRange.label)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Generate Report
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#e7f9ef] text-[#10b981] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Sessions</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">{pad2(metrics.total)}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#eaf2ff] text-[#2563eb] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Unique Patients</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">
              {pad2(metrics.uniquePatients)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#f3eaff] text-[#8b5cf6] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Completed Sessions</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">
              {pad2(metrics.completed)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#ffeaf2] text-[#ec4899] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Complications</div>
            <div className="text-xl font-bold text-[#0b1636] mt-0.5">
              {pad2(metrics.complications)}
            </div>
          </div>
        </div>
      </div>

      {/* Report Category Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        {(
          [
            { id: 'Session Report', icon: Calendar },
            { id: 'Patient Report', icon: Users },
            { id: 'Station Utilization', icon: BedDouble },
            { id: 'Outcome Report', icon: TrendingUp },
            { id: 'Complication Report', icon: AlertTriangle },
          ] as { id: ReportType; icon: React.ComponentType<{ className?: string }> }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = activeReportTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setActiveReportTab(t.id);
                setCustomType(t.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#e8f1ff] text-[#1d6ae5] shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200/70 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.id}
            </button>
          );
        })}
      </div>

      {/* Dynamic Analytics Chart for Selected Report Tab */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-base font-bold text-[#0b1636]">{activeReportTab} — Live Analytics</h2>
            <p className="text-xs text-slate-500">Period: {activeRange.label}</p>
          </div>
        </div>

        {activeReportTab === 'Session Report' && (
          <InteractiveBarChart
            data={sessionBarData}
            primaryLabel="HD Sessions"
            secondaryLabel="PD Sessions"
            height={190}
          />
        )}

        {activeReportTab === 'Patient Report' && (
          <InteractiveDonutChart
            segments={[
              {
                label: 'Active Patients',
                value: patients.filter((p) => p.status === 'Active').length,
                color: '#10b981',
              },
              {
                label: 'Follow-up Patients',
                value: patients.filter((p) => p.status === 'Follow-up').length,
                color: '#3b82f6',
              },
              {
                label: 'Inactive Patients',
                value: patients.filter((p) => p.status === 'Inactive').length,
                color: '#94a3b8',
              },
            ]}
            centerLabel="Total Roster"
            centerValue={patients.length}
          />
        )}

        {activeReportTab === 'Station Utilization' && (
          <InteractiveBarChart
            data={stationUtilData}
            primaryLabel="Sessions per Station"
            primaryColor="#10b981"
            height={190}
          />
        )}

        {activeReportTab === 'Outcome Report' && (
          <InteractiveLineChart
            data={outcomeLineData}
            label1="Kt/V Adequacy"
            label2="UF Volume (L)"
            color1="#8b5cf6"
            color2="#2563eb"
            height={175}
          />
        )}

        {activeReportTab === 'Complication Report' && (
          <InteractiveDonutChart
            segments={complicationSegments}
            centerLabel="Events"
            centerValue={metrics.complications}
          />
        )}
      </div>

      {/* Bottom 2-Column Section: Recent Reports & Generate Custom Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-[#2563eb]" />
              <h2 className="text-base font-bold text-[#0b1636]">Recent Reports</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 text-slate-600 text-xs font-semibold">
                  <th className="py-3 px-4 rounded-l-xl">Report Name</th>
                  <th className="py-3 px-3">Period</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Generated On</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reports.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{rep.name}</td>
                    <td className="py-3.5 px-3 text-slate-600 text-xs">{rep.period}</td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          rep.type === 'Summary'
                            ? 'bg-sky-50 text-sky-600'
                            : rep.type === 'Utilization'
                            ? 'bg-purple-50 text-purple-600'
                            : rep.type === 'Outcome'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-pink-50 text-pink-600'
                        }`}
                      >
                        {rep.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 text-xs">{rep.generatedOn}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onPreviewReport(rep)}
                          title="Preview Report"
                          className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDownloadReport(rep)}
                          title="Download CSV"
                          className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate Custom Report */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_rgba(15,23,42,0.03)] space-y-3.5">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-[#2563eb]" />
            <h2 className="text-base font-bold text-[#0b1636]">Generate Custom Report</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Report Type</label>
            <select
              value={customType}
              onChange={(e) => setCustomType(e.target.value as ReportType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="Session Report">Session Report</option>
              <option value="Patient Report">Patient Report</option>
              <option value="Station Utilization">Station Utilization</option>
              <option value="Outcome Report">Outcome Report</option>
              <option value="Complication Report">Complication Report</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date Range</label>
            <select
              value={customRangeId}
              onChange={(e) => setCustomRangeId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {DATE_RANGES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              const rangeLabel =
                DATE_RANGES.find((r) => r.id === customRangeId)?.label || DATE_RANGES[0].label;
              onGenerateReport(customType, rangeLabel);
            }}
            className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};
