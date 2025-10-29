export interface MenuItem {
  id: string;
  title: string;
  icon: string;
  path: string;
  children?: MenuItem[];
}

export interface StatisticItem {
  title: string;
  value: number;
  icon: string;
  color: string;
}

export interface SettlementItem {
  id: number;
  beneficiary: string;
  area: string;
  areaMapUrl: string;
  decision: string;
  contractType: string;
  progress: number;
  status: string;
  departments: {
    district: { status: string; date: string };
    secretariat: { status: string; date: string };
    agriculture: { status: string; date: string };
    survey: { status: string; date: string };
    properties: { status: string; date: string };
  };
  // Additional fields for printing
  nationalId?: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  birthPlace?: string;
  residencePlace?: string;
  fatherName?: string;
  motherName?: string;
  motherLastName?: string;
  maritalStatus?: string;
  decisionDate?: string;
  decisionSubject?: string;
  plotNumber?: string;
  plotArea?: number;
}

export interface AdministrativeIssue {
  id: number;
  type: string;
  description: string;
  affectedDecisions: string[];
  severity: string;
  mapUrl?: string;
}

export interface AgriculturalArea {
  id: string;
  name: string;
  size: number;
  date: string;
  googleMapsUrl: string;
  type: string;
  description?: string;
  totalPlots?: number;
  allocatedPlots?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  kmlUrl?: string;
  kmlFile?: File;
  statistics?: {
    totalBeneficiaries: number;
    allocatedArea: number;
    remainingArea: number;
  };
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface Spouse {
  id?: string;
  nationalId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  residencePlace: string;
  fatherName: string;
  motherName: string;
  motherLastName: string;
}

export interface Beneficiary {
  id: string;
  nationalId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  residencePlace: string;
  fatherName: string;
  motherName: string;
  motherLastName: string;
  maritalStatus: 'متزوج' | 'عازب';
  phone?: string;
  email?: string;
  occupation?: string;
  educationLevel?: string;
  spouse?: Spouse;
  decisionNumber?: string;
  decisionDate?: string;
  decisionType?: 'امتياز فلاحي' | 'حيازة على الملكية العقارية';
  decisionSubject?: string;
  areaName?: string;
  areaSize?: number;
  plotNumber?: string;
  plotArea?: number;
  status?: 'نشط' | 'معلق' | 'ملغى';
  meetingRecordNumber?: string;
  meetingRecordDate?: string;
  googleMapsUrl?: string;
  decisionFile?: File;
  meetingRecordFile?: File;
  createdAt?: string;
  decision?: {
    id: string;
    number: string;
    date: string;
    type: string;
    subject?: string;
    filePath?: string;
  };
  area?: {
    id: string;
    name: string;
    size: number;
    type: string;
  };
  records?: {
    cc4?: any[];
    landRegistry?: any[];
    resolutiveContracts?: any[];
    documentVerifications?: any[];
    decisionModifications?: any[];
    decisionCancellations?: any[];
  };
}

export interface DistrictBeneficiary extends Beneficiary {
  status?: 'معالج' | 'قيد المعالجة' | 'مرفوض';
  notes?: string;
}

export interface DistrictRecord {
  id: string;
  number: string;
  date: string;
  subject: string;
  filePath?: string;
  status?: 'جديد' | 'قيد المعالجة' | 'مكتمل';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  beneficiaries: DistrictBeneficiary[];
}

export interface ResolutiveConditionRecord {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  removalNumber: string;
  removalDate: string;
  removalDecisionSubject: string;
  meetingRecordNumber: string;
  meetingRecordDate: string;
  status: 'معلق' | 'مقبول' | 'مرفوض';
  notes?: string;
  filePath?: string;
  file?: File;
  createdAt?: string;
}

export interface BeneficiarySearchParams {
  decisionNumber: string;
  decisionDate: string;
}

export interface DistrictSearchParams {
  recordNumber: string;
  recordDate: string;
}

export interface CC4Record {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  cc4Status: 'موجب' | 'سالب';
  cc4Number?: string;
  cc4Date?: string;
  cc4File?: File;
}

export interface LandRegistryRecord {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  contractNumber: string;
  contractDate: string;
  registrationDate: string;
  volumeNumber: string;
  registryFile?: File;
}

export interface ResolutiveContractRecord {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  contractNumber: string;
  contractDate: string;
  status: 'مشهر' | 'غير مشهر' | 'قيد الاشهار';
  registrationDate?: string;
  volume?: string;
  notes?: string;
  contractFile?: File;
}

export interface SearchParams {
  decisionNumber: string;
  decisionDate: string;
}

export interface CC4SearchResponse {
  success: boolean;
  data?: {
    beneficiary: Beneficiary;
    cc4Status: 'موجب' | 'سالب';
    cc4Number?: string;
    cc4Date?: string;
  };
  message?: string;
}

export interface LandRegistrySearchResponse {
  success: boolean;
  data?: {
    beneficiary: Beneficiary;
    contractNumber: string;
    contractDate: string;
    registrationDate: string;
    volumeNumber: string;
  };
  message?: string;
}

export interface ResolutiveContractSearchResponse {
  success: boolean;
  data?: {
    beneficiary: Beneficiary;
    contractNumber: string;
    contractDate: string;
    status: 'مشهر' | 'غير مشهر' | 'قيد الاشهار';
    registrationDate?: string;
    volume?: string;
    notes?: string;
  };
  message?: string;
}

export interface DecisionModification {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  meetingRecordNumber: string;
  meetingRecordDate: string;
  modificationReason: string;
  status?: 'معلق' | 'مقبول' | 'مرفوض';
  notes?: string;
  file?: File;
  filePath?: string;
}

export interface DecisionCancellation {
  id: string;
  decisionNumber: string;
  decisionDate: string;
  beneficiary: Beneficiary;
  meetingRecordNumber: string;
  meetingRecordDate: string;
  cancellationReason: string;
  status?: 'معلق' | 'مقبول' | 'مرفوض';
  notes?: string;
  file?: File;
  filePath?: string;
}

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  is_active?: boolean;
  last_login?: string;
}

export type UserRole = 'admin' | 'waly' | 'sg' | 'daira' | 'secretariat' | 'agriculture' | 'survey' | 'properties';