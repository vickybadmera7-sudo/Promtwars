import {
  FAMILY_ROLES,
  LETTER_TYPES,
  NEED_CATEGORIES,
  SERVICE_BRANCHES,
  SUPPORT_LANGUAGES,
  type ActionPlanPayload,
  type DraftLetterPayload,
  type FamilyRole,
  type LetterType,
  type NeedCategory,
  type SahayakChatPayload,
  type ServiceBranch,
  type SupportLanguage,
} from './types.ts';

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const URGENT_CRISIS_PATTERNS = [
  /\bsuicide\b/i,
  /\bself[- ]?harm\b/i,
  /\bend my life\b/i,
  /\bkill myself\b/i,
  /\bharm myself\b/i,
  /\bmedical emergency\b/i,
  /\bheart attack\b/i,
  /\bchest pain\b/i,
  /\bunconscious\b/i,
  /\bbleeding heavily\b/i,
  /\bdomestic violence\b/i,
  /\bthreat to life\b/i,
  /\bjust lost my husband\b/i,
  /\bpassed away today\b/i,
  /\bmarne\b/i,
  /\bjaan khatre\b/i,
];

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(CONTROL_CHARS_REGEX, '').trim().slice(0, maxLength);
}

export function detectCrisisIntent(text: string): boolean {
  const normalized = sanitizeText(text, 2000);
  if (!normalized) return false;
  return URGENT_CRISIS_PATTERNS.some((pattern) => pattern.test(normalized));
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationFailure {
  ok: false;
  error: string;
}

export function validateChatPayload(
  body: unknown,
): ValidationResult<SahayakChatPayload> | ValidationFailure {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const message = sanitizeText(record.message, 1200);
  if (message.length < 2) {
    return { ok: false, error: 'Please enter a question or situation description (at least 2 characters).' };
  }

  const language: SupportLanguage = isOneOf(record.language, SUPPORT_LANGUAGES)
    ? record.language
    : 'english';
  const role: FamilyRole = isOneOf(record.role, FAMILY_ROLES) ? record.role : 'serving_family';
  const branch: ServiceBranch = isOneOf(record.branch, SERVICE_BRANCHES) ? record.branch : 'army';

  const rawHistory = Array.isArray(record.history) ? record.history.slice(-6) : [];
  const history: SahayakChatPayload['history'] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const sender = entry.sender === 'assistant' ? 'assistant' : entry.sender === 'user' ? 'user' : null;
    const text = sanitizeText(entry.text, 800);
    if (sender && text) {
      history.push({ sender, text });
    }
  }

  return {
    ok: true,
    data: { message, language, role, branch, history },
  };
}

export function validateActionPlanPayload(
  body: unknown,
): ValidationResult<ActionPlanPayload> | ValidationFailure {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const role: FamilyRole = isOneOf(record.role, FAMILY_ROLES) ? record.role : 'veteran_family';
  const branch: ServiceBranch = isOneOf(record.branch, SERVICE_BRANCHES) ? record.branch : 'all';
  const category: NeedCategory | 'all' =
    record.category === 'all' || isOneOf(record.category, NEED_CATEGORIES)
      ? (record.category as NeedCategory | 'all')
      : 'all';
  const language: SupportLanguage = isOneOf(record.language, SUPPORT_LANGUAGES)
    ? record.language
    : 'english';
  const stateName = sanitizeText(record.stateName, 60) || 'All India';

  const schemeTitles = Array.isArray(record.schemeTitles)
    ? record.schemeTitles
        .map((title) => sanitizeText(title, 120))
        .filter((title) => title.length > 0)
        .slice(0, 8)
    : [];

  if (schemeTitles.length === 0) {
    return { ok: false, error: 'At least one matched welfare scheme is required to generate an action plan.' };
  }

  return {
    ok: true,
    data: { role, branch, category, stateName, schemeTitles, language },
  };
}

export function validateDraftLetterPayload(
  body: unknown,
): ValidationResult<DraftLetterPayload> | ValidationFailure {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const letterType: LetterType = isOneOf(record.letterType, LETTER_TYPES)
    ? record.letterType
    : 'sparsh_pension_correction';
  const language: SupportLanguage = isOneOf(record.language, SUPPORT_LANGUAGES)
    ? record.language
    : 'english';

  const applicantName = sanitizeText(record.applicantName, 80);
  const relationToPersonnel = sanitizeText(record.relationToPersonnel, 80);
  const serviceNumberOrPpo = sanitizeText(record.serviceNumberOrPpo, 50);
  const unitOrRecordOffice = sanitizeText(record.unitOrRecordOffice, 100);
  const districtAndState = sanitizeText(record.districtAndState, 100);
  const situationDetails = sanitizeText(record.situationDetails, 1200);

  if (applicantName.length < 2) {
    return { ok: false, error: 'Applicant name is required.' };
  }
  if (relationToPersonnel.length < 2) {
    return { ok: false, error: 'Relationship to service personnel is required.' };
  }
  if (situationDetails.length < 10) {
    return {
      ok: false,
      error: 'Please describe the issue or request in at least 10 characters so the draft is accurate.',
    };
  }

  return {
    ok: true,
    data: {
      letterType,
      applicantName,
      relationToPersonnel,
      serviceNumberOrPpo: serviceNumberOrPpo || '[Service No. / PPO No.]',
      unitOrRecordOffice: unitOrRecordOffice || '[Concerned Record Office / Zila Sainik Board]',
      districtAndState: districtAndState || '[District, State]',
      situationDetails,
      language,
    },
  };
}
