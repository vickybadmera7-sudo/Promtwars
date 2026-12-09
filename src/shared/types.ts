export const FAMILY_ROLES = [
  'serving_family',
  'veteran_family',
  'veer_nari',
  'dependent_child',
  'elderly_parent',
] as const;

export type FamilyRole = (typeof FAMILY_ROLES)[number];

export const SERVICE_BRANCHES = ['army', 'navy', 'air_force', 'all'] as const;

export type ServiceBranch = (typeof SERVICE_BRANCHES)[number];

export const NEED_CATEGORIES = [
  'pension_sparsh',
  'healthcare_echs',
  'education_scholarship',
  'veer_nari_bereavement',
  'housing_financial',
  'mental_wellness',
  'legal_grievance',
] as const;

export type NeedCategory = (typeof NEED_CATEGORIES)[number];

export const SUPPORT_LANGUAGES = ['english', 'hindi_roman', 'hindi_devanagari'] as const;

export type SupportLanguage = (typeof SUPPORT_LANGUAGES)[number];

export const LETTER_TYPES = [
  'sparsh_pension_correction',
  'echs_emergency_reimbursement',
  'pmss_education_concession',
  'zsb_financial_grant',
  'compassionate_posting_support',
] as const;

export type LetterType = (typeof LETTER_TYPES)[number];

export interface WelfareScheme {
  id: string;
  title: string;
  authority: string;
  category: NeedCategory;
  eligibleRoles: readonly FamilyRole[];
  branches: readonly ServiceBranch[];
  benefitSummary: string;
  financialCap: string;
  requiredDocuments: readonly string[];
  officialPortal: string;
  processingChannel: string;
}

export interface HelplineContact {
  id: string;
  name: string;
  organization: string;
  phone: string;
  hours: string;
  category: 'emergency' | 'pension' | 'healthcare' | 'mental_health' | 'welfare';
  description: string;
}

export interface FamilyProfile {
  role: FamilyRole;
  branch: ServiceBranch;
  category: NeedCategory | 'all';
  stateName: string;
  isUrgent: boolean;
}

export interface SahayakMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  steps?: string[];
  documents?: string[];
  crisisAlert?: boolean;
  suggestedPrompts?: string[];
}

export interface SahayakChatPayload {
  message: string;
  language: SupportLanguage;
  role: FamilyRole;
  branch: ServiceBranch;
  history: Array<{
    sender: 'user' | 'assistant';
    text: string;
  }>;
}

export interface SahayakChatResult {
  reply: string;
  steps: string[];
  documents: string[];
  suggestedPrompts: string[];
  crisisAlert: boolean;
}

export interface ActionPlanPayload {
  role: FamilyRole;
  branch: ServiceBranch;
  category: NeedCategory | 'all';
  stateName: string;
  schemeTitles: string[];
  language: SupportLanguage;
}

export interface ActionPlanResult {
  overview: string;
  priorityActions: string[];
  documentChecklist: string[];
  localOfficeGuidance: string;
}

export interface DraftLetterPayload {
  letterType: LetterType;
  applicantName: string;
  relationToPersonnel: string;
  serviceNumberOrPpo: string;
  unitOrRecordOffice: string;
  districtAndState: string;
  situationDetails: string;
  language: SupportLanguage;
}

export interface DraftLetterResult {
  subject: string;
  recipientOffice: string;
  letterBody: string;
  submissionSteps: string[];
  attachmentsRequired: string[];
}

export interface ChecklistTask {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  createdAt: string;
}
