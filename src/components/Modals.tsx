import React, { useState, useEffect } from 'react';
import { X, Download, Calendar, UserPlus, BedDouble, FileText } from 'lucide-react';
import type {
  DialysisSession,
  DialysisStation,
  DialysisType,
  GeneratedReport,
  Patient,
  PatientStatus,
} from '../types/dialysis';

interface ScheduleSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: Patient[];
  stations: DialysisStation[];
  preselectedPatientId?: string;
  preselectedStationId?: string;
  defaultDate?: string;
  onSave: (session: Omit<DialysisSession, 'id'>) => void;
}

export const ScheduleSessionModal: React.FC<ScheduleSessionModalProps> = ({
  isOpen,
  onClose,
  patients,
  stations,
  preselectedPatientId,
  preselectedStationId,
  defaultDate = '2026-12-21',
  onSave,
}) => {
  const [patientId, setPatientId] = useState(preselectedPatientId || patients[0]?.id || '');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('02:00 PM');
  const [type, setType] = useState<DialysisType>('HD');
  const [stationId, setStationId] = useState(preselectedStationId || 'S-05');
  const [durationHrs, setDurationHrs] = useState(4.0);
  const [ufTargetL, setUfTargetL] = useState(2.5);
  const [startImmediately, setStartImmediately] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const pid = preselectedPatientId || patients[0]?.id || '';
      setPatientId(pid);
      setDate(defaultDate);
      const p = patients.find((x) => x.id === pid);
      if (p) {
        setType(p.dialysisType);
        setDurationHrs(p.sessionDurationHrs);
        setUfTargetL(p.targetUfLiters);
        setStationId(preselectedStationId || p.defaultStation);
      } else if (preselectedStationId) {
        setStationId(preselectedStationId);
      }
      setStartImmediately(Boolean(preselectedStationId));
    }
  }, [isOpen, preselectedPatientId, preselectedStationId, defaultDate, patients]);

  const handlePatientChange = (pid: string) => {
    setPatientId(pid);
    const p = patients.find((x) => x.id === pid);
    if (p) {
      setType(p.dialysisType);
      setDurationHrs(p.sessionDurationHrs);
      setUfTargetL(p.targetUfLiters);
      if (!preselectedStationId) {
        setStationId(p.defaultStation);
      }
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return;
    onSave({
      patientId,
      date,
      time,
      type,
      stationId,
      durationHrs: Number(durationHrs),
      elapsedHrs: startImmediately ? 0.1 : 0,
      ufTargetL: Number(ufTargetL),
      ufAchievedL: 0,
      status: startImmediately ? 'In Progress' : 'Scheduled',
      complication: 'None',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Schedule Dialysis Session</h3>
              <p className="text-xs text-slate-500">Assign patient, modality, and station</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Patient</label>
            <select
              value={patientId}
              onChange={(e) => handlePatientChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.uhid}) — {p.dialysisType}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Time</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {['06:00 AM', '08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Dialysis Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DialysisType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="HD">Hemodialysis (HD)</option>
                <option value="PD">Peritoneal Dialysis (PD)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Station</label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {stations
                  .filter((s) => s.status !== 'Maintenance')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} ({s.status})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Duration (hrs)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="8"
                value={durationHrs}
                onChange={(e) => setDurationHrs(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                UF Target (Liters)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="5"
                value={ufTargetL}
                onChange={(e) => setUfTargetL(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={startImmediately}
              onChange={(e) => setStartImmediately(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Start session immediately (marks station In Use)
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#f97316] hover:bg-[#ea580c] shadow-xs cursor-pointer"
            >
              {startImmediately ? 'Start Session' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingPatient?: Patient | null;
  stations: DialysisStation[];
  onSave: (data: {
    name: string;
    uhid: string;
    age: number;
    gender: 'M' | 'F';
    mobile: string;
    diagnosis: string;
    dialysisType: DialysisType;
    vascularAccess: string;
    defaultStation: string;
    sessionDurationHrs: number;
    targetUfLiters: number;
    dryWeightKg: number;
    status: PatientStatus;
  }) => void;
}

export const PatientFormModal: React.FC<PatientFormModalProps> = ({
  isOpen,
  onClose,
  editingPatient,
  stations,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [uhid, setUhid] = useState('');
  const [age, setAge] = useState(54);
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [mobile, setMobile] = useState('+1 555-0190');
  const [diagnosis, setDiagnosis] = useState('CKD - Stage 5');
  const [dialysisType, setDialysisType] = useState<DialysisType>('HD');
  const [vascularAccess, setVascularAccess] = useState('AV Fistula (Left)');
  const [defaultStation, setDefaultStation] = useState('S-05');
  const [sessionDurationHrs, setSessionDurationHrs] = useState(4.0);
  const [targetUfLiters, setTargetUfLiters] = useState(2.4);
  const [dryWeightKg, setDryWeightKg] = useState(68.0);
  const [status, setStatus] = useState<PatientStatus>('Active');

  useEffect(() => {
    if (isOpen) {
      if (editingPatient) {
        setName(editingPatient.name);
        setUhid(editingPatient.uhid);
        setAge(editingPatient.age);
        setGender(editingPatient.gender);
        setMobile(editingPatient.mobile);
        setDiagnosis(editingPatient.diagnosis);
        setDialysisType(editingPatient.dialysisType);
        setVascularAccess(editingPatient.vascularAccess);
        setDefaultStation(editingPatient.defaultStation);
        setSessionDurationHrs(editingPatient.sessionDurationHrs);
        setTargetUfLiters(editingPatient.targetUfLiters);
        setDryWeightKg(editingPatient.dryWeightKg);
        setStatus(editingPatient.status);
      } else {
        setName('');
        setUhid(`BLH24${Math.floor(1000 + Math.random() * 8999)}`);
        setAge(54);
        setGender('M');
        setMobile('+1 555-0190');
        setDiagnosis('CKD - Stage 5');
        setDialysisType('HD');
        setVascularAccess('AV Fistula (Left)');
        setDefaultStation('S-05');
        setSessionDurationHrs(4.0);
        setTargetUfLiters(2.4);
        setDryWeightKg(68.0);
        setStatus('Active');
      }
    }
  }, [isOpen, editingPatient]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      uhid: uhid.trim(),
      age: Number(age),
      gender,
      mobile: mobile.trim(),
      diagnosis: diagnosis.trim(),
      dialysisType,
      vascularAccess: vascularAccess.trim(),
      defaultStation,
      sessionDurationHrs: Number(sessionDurationHrs),
      targetUfLiters: Number(targetUfLiters),
      dryWeightKg: Number(dryWeightKg),
      status,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editingPatient ? 'Edit Patient Profile' : 'Register Dialysis Patient'}
              </h3>
              <p className="text-xs text-slate-500">Clinical demographics & dialysis prescription</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">UHID</label>
              <input
                type="text"
                required
                value={uhid}
                onChange={(e) => setUhid(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Age</label>
              <input
                type="number"
                min="1"
                max="110"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'M' | 'F')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PatientStatus)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="Active">Active</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile</label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary Diagnosis</label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Modality</label>
              <select
                value={dialysisType}
                onChange={(e) => setDialysisType(e.target.value as DialysisType)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="HD">HD (Hemodialysis)</option>
                <option value="PD">PD (Peritoneal)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Vascular Access</label>
              <input
                type="text"
                value={vascularAccess}
                onChange={(e) => setVascularAccess(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Default Station</label>
              <select
                value={defaultStation}
                onChange={(e) => setDefaultStation(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Duration (hrs)</label>
              <input
                type="number"
                step="0.5"
                value={sessionDurationHrs}
                onChange={(e) => setSessionDurationHrs(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">UF Target (L)</label>
              <input
                type="number"
                step="0.1"
                value={targetUfLiters}
                onChange={(e) => setTargetUfLiters(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Dry Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                value={dryWeightKg}
                onChange={(e) => setDryWeightKg(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#f97316] hover:bg-[#ea580c] shadow-xs cursor-pointer"
            >
              {editingPatient ? 'Save Changes' : 'Add Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AddStationModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingIds: string[];
  onSave: (station: DialysisStation) => void;
}

export const AddStationModal: React.FC<AddStationModalProps> = ({
  isOpen,
  onClose,
  existingIds,
  onSave,
}) => {
  const [id, setId] = useState('S-13');
  const [wing, setWing] = useState<DialysisStation['wing']>('Hemodialysis Wing B');
  const [machineModel, setMachineModel] = useState('Fresenius 5008S');

  useEffect(() => {
    if (isOpen) {
      let nextNum = 13;
      while (existingIds.includes(`S-${nextNum}`)) nextNum++;
      setId(`S-${nextNum}`);
    }
  }, [isOpen, existingIds]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim()) return;
    onSave({
      id: id.trim().toUpperCase(),
      name: `Station ${id.trim().toUpperCase()}`,
      wing,
      machineModel,
      status: 'Available',
      lastSanitized: 'Just now',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Add Dialysis Station</h3>
              <p className="text-xs text-slate-500">Commission new treatment bay</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Station ID</label>
            <input
              type="text"
              required
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department Wing</label>
            <select
              value={wing}
              onChange={(e) => setWing(e.target.value as DialysisStation['wing'])}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="Hemodialysis Wing A">Hemodialysis Wing A</option>
              <option value="Hemodialysis Wing B">Hemodialysis Wing B</option>
              <option value="Peritoneal Unit">Peritoneal Unit</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Machine Model</label>
            <select
              value={machineModel}
              onChange={(e) => setMachineModel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="Fresenius 5008S">Fresenius 5008S</option>
              <option value="Nikkiso DBB-EXA">Nikkiso DBB-EXA</option>
              <option value="B. Braun Dialog+">B. Braun Dialog+</option>
              <option value="Baxter HomeChoice Claria">Baxter HomeChoice Claria</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#f97316] hover:bg-[#ea580c] shadow-xs cursor-pointer"
            >
              Add Station
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ReportPreviewModalProps {
  report: GeneratedReport | null;
  onClose: () => void;
  onDownload: (report: GeneratedReport) => void;
}

export const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({
  report,
  onClose,
  onDownload,
}) => {
  if (!report) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{report.name}</h3>
              <p className="text-xs text-slate-500">
                {report.period} · Generated {report.generatedOn}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-xs text-slate-500">Total Sessions</div>
              <div className="text-xl font-bold text-slate-900 mt-0.5">{report.totalSessions}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <div className="text-xs text-emerald-700">Completed Sessions</div>
              <div className="text-xl font-bold text-emerald-800 mt-0.5">
                {report.completedSessions}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <div className="text-xs text-blue-700">Unique Patients</div>
              <div className="text-xl font-bold text-blue-800 mt-0.5">{report.uniquePatients}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100">
              <div className="text-xs text-rose-700">Complications</div>
              <div className="text-xl font-bold text-rose-800 mt-0.5">{report.complications}</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1.5">
            <div className="font-semibold text-slate-800">Department Clinical Summary</div>
            <p>
              Completion rate:{' '}
              <strong>
                {report.totalSessions > 0
                  ? Math.round((report.completedSessions / report.totalSessions) * 100)
                  : 0}
                %
              </strong>
              . Category: <strong>{report.reportCategory}</strong>.
            </p>
            <p>
              All data is compiled from BloomLife Hospital Dialysis live session logs and patient
              treatment records.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => onDownload(report)}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#f97316] hover:bg-[#ea580c] flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
