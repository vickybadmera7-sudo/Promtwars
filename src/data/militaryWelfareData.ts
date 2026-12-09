import type {
  FamilyProfile,
  FamilyRole,
  HelplineContact,
  LetterType,
  NeedCategory,
  ServiceBranch,
  WelfareScheme,
} from '../shared/types.ts';

export const ROLE_LABELS: Record<FamilyRole, string> = {
  serving_family: 'Serving Personnel Family',
  veteran_family: 'Ex-Servicemen / Veteran Family',
  veer_nari: 'Veer Nari / Next-of-Kin',
  dependent_child: 'Dependent Student / Child',
  elderly_parent: 'Dependent Parent',
};

export const BRANCH_LABELS: Record<ServiceBranch, string> = {
  army: 'Indian Army',
  navy: 'Indian Navy',
  air_force: 'Indian Air Force',
  all: 'Tri-Service (All Branches)',
};

export const CATEGORY_LABELS: Record<NeedCategory, string> = {
  pension_sparsh: 'Pension & SPARSH',
  healthcare_echs: 'Healthcare & ECHS',
  education_scholarship: 'Education & Scholarships',
  veer_nari_bereavement: 'Veer Nari & Bereavement',
  housing_financial: 'Housing & Financial Grants',
  mental_wellness: 'Counseling & Family Wellness',
  legal_grievance: 'Documentation & Grievance',
};

export const LETTER_TYPE_LABELS: Record<LetterType, string> = {
  sparsh_pension_correction: 'SPARSH Pension / PPO Discrepancy Appeal',
  echs_emergency_reimbursement: 'ECHS Emergency Medical Reimbursement Claim',
  pmss_education_concession: 'PMSS Scholarship / School Fee Concession Request',
  zsb_financial_grant: 'Zila Sainik Board Financial & Penury Grant',
  compassionate_posting_support: 'Compassionate Family Support / Unit Welfare Request',
};

export const WELFARE_SCHEMES: readonly WelfareScheme[] = [
  {
    id: 'sparsh-family-pension',
    title: 'SPARSH Family & Service Pension Portal',
    authority: 'PCDA (Pensions) Prayagraj · Ministry of Defence',
    category: 'pension_sparsh',
    eligibleRoles: ['veteran_family', 'veer_nari', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Direct monthly pension disbursement, Digital Life Certificate (Jeevan Pramaan) tracking, PPO download, and online grievance redressal.',
    financialCap: 'Full Entitled Pension + DR',
    requiredDocuments: [
      'Aadhaar Card linked with mobile number',
      '12-digit SPARSH PPO Number',
      'Bank Passbook / Cancelled Cheque',
      'Discharge Book / Service Certificate',
    ],
    officialPortal: 'sparsh.defencepension.gov.in',
    processingChannel: 'Online Portal or Nearest SPARSH Service Centre / CSC',
  },
  {
    id: 'echs-healthcare-card',
    title: 'ECHS Cashless Medical & Polyclinic Care',
    authority: 'Ex-Servicemen Contributory Health Scheme (MoD)',
    category: 'healthcare_echs',
    eligibleRoles: ['veteran_family', 'veer_nari', 'dependent_child', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Comprehensive cashless outpatient and inpatient care across 400+ ECHS Polyclinics and empanelled private hospitals, including emergency reimbursement.',
    financialCap: 'Unlimited Cashless Treatment',
    requiredDocuments: [
      '64 KB ECHS Smart Card for each dependent',
      'Copy of PPO / Discharge Certificate',
      'PAN & Aadhaar Card',
      'Emergency Admission Memo (for non-empanelled claims)',
    ],
    officialPortal: 'echs.gov.in',
    processingChannel: 'Parent ECHS Polyclinic & Regional Centre',
  },
  {
    id: 'pmss-scholarship',
    title: 'Prime Minister’s Scholarship Scheme (PMSS)',
    authority: 'Kendriya Sainik Board (KSB)',
    category: 'education_scholarship',
    eligibleRoles: ['dependent_child', 'veer_nari', 'veteran_family'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Annual merit-cum-eligibility scholarship for dependent wards and widows pursuing recognized professional degrees (Engineering, Medical, MBA, Nursing).',
    financialCap: 'INR 36,000/yr (Girls) · INR 30,000/yr (Boys)',
    requiredDocuments: [
      'Ex-Serviceman / Widow Identity Card from ZSB',
      'Bonafide Student Certificate from Institute',
      '12th / Graduation Marksheet (min 60%)',
      'Part II Order / Discharge Book & Bank Details',
    ],
    officialPortal: 'ksb.gov.in',
    processingChannel: 'Online via KSB Portal verified by Zila Sainik Board',
  },
  {
    id: 'rmef-penury-education',
    title: 'Raksha Mantri Ex-Servicemen Welfare Fund (RMEWF)',
    authority: 'Kendriya Sainik Board · Department of Ex-Servicemen Welfare',
    category: 'housing_financial',
    eligibleRoles: ['veteran_family', 'veer_nari', 'dependent_child', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Covers Penury Grant for non-pensioner veterans above 65, Education Grant for school children, Daughter Marriage Grant, and Serious Disease Assistance.',
    financialCap: 'INR 12,000 to INR 1,50,000 depending on sub-grant',
    requiredDocuments: [
      'ESM / Widow I-Card issued by ZSB',
      'Income / Non-Pensioner Self-Declaration',
      'School Fee Receipt / Marriage Card / Hospital Estimate',
      'Aadhaar-seeded Bank Account Details',
    ],
    officialPortal: 'ksb.gov.in',
    processingChannel: 'Zila Sainik Board (ZSB) to Rajya Sainik Board to KSB',
  },
  {
    id: 'veer-nari-liberalised-pension',
    title: 'Veer Nari Special & Liberalised Family Pension Package',
    authority: 'Directorate of Indian Army Veterans / Naval & Air Force Welfare',
    category: 'veer_nari_bereavement',
    eligibleRoles: ['veer_nari', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Single-window bereavement support covering Ex-Gratia compensation, Liberalised Family Pension (100% last pay), AGIF/NGIF/AFGIS insurance, and housing priority.',
    financialCap: '100% Last Drawn Pay + Ex-Gratia Grants',
    requiredDocuments: [
      'Battle / Physical Casualty Certificate',
      'Next-of-Kin (NOK) Part II Order',
      'Marriage Certificate & Aadhaar / PAN of NOK',
      'Joint / Single Pension Bank Account Details',
    ],
    officialPortal: 'indianarmyveterans.gov.in',
    processingChannel: 'Regimental Record Office & Zila Sainik Board Liaison Cell',
  },
  {
    id: 'awwa-nwwa-afwwa-skilling',
    title: 'AWWA / NWWA / AFWWA Vocational & Family Enterprise Support',
    authority: 'Service Wives Welfare Associations',
    category: 'veer_nari_bereavement',
    eligibleRoles: ['serving_family', 'veer_nari', 'veteran_family'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Skill certification, micro-enterprise seed grants, hostel accommodation for children, and dedicated family counseling at station/cantonment level.',
    financialCap: 'Subsidized Training + Micro-Grants',
    requiredDocuments: [
      'Dependent / Serving Family Identity Card',
      'Station Welfare Registration Form',
      'Course or Enterprise Proposal Note',
    ],
    officialPortal: 'awwa.org.in',
    processingChannel: 'Local Station Headquarters / Family Welfare Centre',
  },
  {
    id: 'serving-family-cea',
    title: 'Children Education Allowance & Hostel Subsidy',
    authority: 'Ministry of Defence · Service Headquarters',
    category: 'education_scholarship',
    eligibleRoles: ['serving_family', 'dependent_child'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Monthly reimbursement for up to two school-going children (Nursery to Class 12) and hostel subsidy when personnel are posted to field or non-family stations.',
    financialCap: 'INR 2,812.50/mo CEA · INR 8,437.50/mo Hostel',
    requiredDocuments: [
      'Bonafide School / Hostel Certificate',
      'Part II Order for Child Birth Registration',
      'Annual Self-Declaration Form via Unit Accounts',
    ],
    officialPortal: 'Unit Accounts / PAO (ORs) / CDA (Officers)',
    processingChannel: 'Serving Unit Adjutant / Pay Accounts Office',
  },
  {
    id: 'awho-housing-priority',
    title: 'AWHO / AFNHB Housing & State Stamp Duty Concession',
    authority: 'Army Welfare Housing Org & State Sainik Boards',
    category: 'housing_financial',
    eligibleRoles: ['serving_family', 'veteran_family', 'veer_nari'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Priority residential allotment for widows and field-posted families, plus state-level property tax and stamp duty exemptions for defence personnel.',
    financialCap: 'Priority Allotment + State Rebates',
    requiredDocuments: [
      'Serving / ESM / Veer Nari Certificate',
      'State Domicile Certificate',
      'Non-allotment Affidavit (where applicable)',
    ],
    officialPortal: 'awhosena.in',
    processingChannel: 'AWHO / AFNHB Portal or Local Tehsil with ZSB Endorsement',
  },
  {
    id: 'tele-manas-military-wellness',
    title: 'Family Mental Health & Deployment Separation Counseling',
    authority: 'Tele-MANAS & Station Psychological Counseling Cells',
    category: 'mental_wellness',
    eligibleRoles: ['serving_family', 'veteran_family', 'veer_nari', 'dependent_child', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Confidential 24x7 psychological counseling for deployment stress, bereavement grief, adolescent academic anxiety, and elderly caregiver burnout.',
    financialCap: 'Free & Confidential 24x7 Support',
    requiredDocuments: ['No documents required for helpline access'],
    officialPortal: 'telemanas.mohfw.gov.in',
    processingChannel: 'Toll-Free 14416 or Station Family Welfare Counselor',
  },
  {
    id: 'zsb-legal-grievance',
    title: 'Zila Sainik Board Legal Aid & Land Dispute Protection',
    authority: 'Rajya / Zila Sainik Boards & NALSA Veer Parivar Sahayata',
    category: 'legal_grievance',
    eligibleRoles: ['serving_family', 'veteran_family', 'veer_nari', 'elderly_parent'],
    branches: ['army', 'navy', 'air_force', 'all'],
    benefitSummary:
      'Free legal representation via NALSA Sainik Bandhu cells and District Collector coordination for land encroachment, tenancy, or pension litigation.',
    financialCap: 'Free Legal Aid & Fast-Track District Liaison',
    requiredDocuments: [
      'Service / Serving / Veer Nari Certificate',
      'Property or Dispute Summary & FIR/Notice Copies',
      'Zila Sainik Board Endorsement Letter',
    ],
    officialPortal: 'nalsa.gov.in',
    processingChannel: 'District Legal Services Authority (DLSA) & Zila Sainik Board',
  },
];

export const VERIFIED_HELPLINES: readonly HelplineContact[] = [
  {
    id: 'sparsh-tollfree',
    name: 'SPARSH Pension Helpline',
    organization: 'PCDA (Pensions) Prayagraj',
    phone: '1800-180-5325',
    hours: 'Mon–Sat · 09:30–18:00 IST',
    category: 'pension',
    description: 'PPO status, Digital Life Certificate (DLC) errors, and family pension migration support.',
  },
  {
    id: 'echs-helpline',
    name: 'ECHS Central Medical Helpline',
    organization: 'Central Organisation ECHS',
    phone: '1800-114-115',
    hours: '24×7 Toll-Free',
    category: 'healthcare',
    description: 'Smart card activation, empanelled hospital referral issues, and emergency admission guidance.',
  },
  {
    id: 'army-veterans-cell',
    name: 'Directorate of Indian Army Veterans',
    organization: 'DIAV · Adjutant General Branch',
    phone: '1800-118-224',
    hours: '24×7 Helpline',
    category: 'welfare',
    description: 'Veer Nari welfare, casualty documentation, AGI claims, and pension grievance escalation.',
  },
  {
    id: 'navy-veterans',
    name: 'Naval Pension & Family Welfare Desk',
    organization: 'NAVPEN / DESA Mumbai',
    phone: '1800-220-560',
    hours: 'Mon–Fri · 09:00–17:30 IST',
    category: 'welfare',
    description: 'Indian Navy veteran family pension, NGIF insurance, and NWWA support.',
  },
  {
    id: 'airforce-veterans',
    name: 'Air Force Veteran & Veer Nari Cell',
    organization: 'DAV · Subroto Park',
    phone: '1800-117-360',
    hours: 'Mon–Fri · 09:00–17:30 IST',
    category: 'welfare',
    description: 'Air Force family pension, AFGIS claims, and AFWWA educational/welfare grants.',
  },
  {
    id: 'tele-manas',
    name: 'Tele-MANAS Mental Wellness',
    organization: 'Ministry of Health · Armed Forces Referral',
    phone: '14416',
    hours: '24×7 Confidential · Multi-Language',
    category: 'mental_health',
    description: 'Immediate confidential psychological support for stress, grief, and family anxiety.',
  },
  {
    id: 'national-emergency',
    name: 'National Emergency Response',
    organization: 'ERSS India (Police / Medical / Fire)',
    phone: '112',
    hours: '24×7 Immediate Dispatch',
    category: 'emergency',
    description: 'Life-threatening medical emergencies, safety threats, or urgent police dispatch.',
  },
  {
    id: 'women-helpline',
    name: 'Women Safety & Distress Helpline',
    organization: 'Ministry of Women & Child Development',
    phone: '181',
    hours: '24×7 Toll-Free',
    category: 'emergency',
    description: '24-hour protection, legal aid referral, and shelter guidance for women in distress.',
  },
];

export const DEFAULT_CHECKLIST_TASKS = [
  {
    id: 'task-sparsh-mobile',
    title: 'Verify Aadhaar & active mobile number linked in SPARSH profile',
    category: 'Pension & SPARSH',
    completed: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'task-echs-card',
    title: 'Keep 64 KB ECHS Smart Card and emergency referral memo in family folder',
    category: 'Healthcare & ECHS',
    completed: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'task-zsb-icard',
    title: 'Register or renew Dependent / Veer Nari Identity Card at Zila Sainik Board',
    category: 'Documentation',
    completed: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
] as const;

export function filterEligibleSchemes(profile: FamilyProfile): WelfareScheme[] {
  return WELFARE_SCHEMES.filter((scheme) => {
    const matchesRole = scheme.eligibleRoles.includes(profile.role);
    const matchesBranch =
      profile.branch === 'all' ||
      scheme.branches.includes('all') ||
      scheme.branches.includes(profile.branch);
    const matchesCategory = profile.category === 'all' || scheme.category === profile.category;
    return matchesRole && matchesBranch && matchesCategory;
  });
}
