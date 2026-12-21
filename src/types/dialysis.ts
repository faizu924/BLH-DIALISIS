export type NavTab = 'dashboard' | 'sessions' | 'patients' | 'stations' | 'reports';

export type DialysisType = 'HD' | 'PD';
export type PatientStatus = 'Active' | 'Follow-up' | 'Inactive';
export type SessionStatus = 'In Progress' | 'Scheduled' | 'Completed' | 'Cancelled';
export type StationStatus = 'In Use' | 'Available' | 'Cleaning' | 'Maintenance';

export type ComplicationType =
  | 'None'
  | 'Intradialytic Hypotension'
  | 'Muscle Cramps'
  | 'Access Clotting'
  | 'Fluid Overload'
  | 'Fever / Chills';

export interface VitalLabRecord {
  date: string; // e.g. '2026-12-18'
  preBpSys: number;
  preBpDia: number;
  postBpSys: number;
  postBpDia: number;
  preWeightKg: number;
  postWeightKg: number;
  ufLiters: number;
  ktv: number;
  hemoglobin: number; // g/dL
  potassium: number; // mEq/L
  creatinine: number; // mg/dL
  phosphorus: number; // mg/dL
}

export interface Medication {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  route: 'IV' | 'PO' | 'SC';
  active: boolean;
}

export interface ClinicalNote {
  id: string;
  date: string;
  author: string;
  text: string;
}

export interface Patient {
  id: string;
  name: string;
  uhid: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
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
  nextSessionDate: string; // YYYY-MM-DD
  nextSessionTime: string; // e.g. '08:00 AM'
  nextFollowUp: {
    title: string;
    date: string;
    time: string;
    doctor: string;
  };
  clinicalNotes: ClinicalNote[];
  vitalsHistory: VitalLabRecord[];
  medications: Medication[];
}

export interface DialysisSession {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. '08:00 AM'
  type: DialysisType;
  stationId: string;
  durationHrs: number;
  elapsedHrs: number;
  ufTargetL: number;
  ufAchievedL: number;
  ktv?: number;
  status: SessionStatus;
  complication: ComplicationType;
  notes?: string;
}

export interface DialysisStation {
  id: string; // e.g. 'S-01'
  name: string;
  wing: 'Hemodialysis Wing A' | 'Hemodialysis Wing B' | 'Peritoneal Unit';
  machineModel: string;
  status: StationStatus;
  currentSessionId?: string;
  lastSanitized?: string;
}

export type ReportType =
  | 'Session Report'
  | 'Patient Report'
  | 'Station Utilization'
  | 'Outcome Report'
  | 'Complication Report';

export interface GeneratedReport {
  id: string;
  name: string;
  period: string;
  type: 'Summary' | 'Utilization' | 'Outcome' | 'Clinical' | 'Patient';
  reportCategory: ReportType;
  generatedOn: string;
  totalSessions: number;
  completedSessions: number;
  uniquePatients: number;
  complications: number;
}

export interface DepartmentNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: 'info' | 'warning' | 'alert';
  read: boolean;
}
