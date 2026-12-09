import express from 'express';
import { describe, expect, it } from 'vitest';
import { createRateLimiter, securityHeaders } from '../server/rateLimiter.ts';
import { createApp } from '../server.ts';
import {
  VERIFIED_HELPLINES,
  WELFARE_SCHEMES,
  filterEligibleSchemes,
} from '../src/data/militaryWelfareData.ts';
import {
  detectCrisisIntent,
  sanitizeText,
  validateActionPlanPayload,
  validateChatPayload,
  validateDraftLetterPayload,
} from '../src/shared/validation.ts';

async function withServer(
  app: express.Express,
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const server = await new Promise<ReturnType<express.Express['listen']>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  try {
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Unexpected server address');
    }
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

describe('Input Sanitization & Validation', () => {
  it('strips control characters and enforces max length', () => {
    const dirty = 'Hello\u0000\u0007 World  ';
    expect(sanitizeText(dirty, 5)).toBe('Hello');
    expect(sanitizeText(dirty, 50)).toBe('Hello World');
    expect(sanitizeText(12345, 10)).toBe('');
  });

  it('validates and normalizes chat payloads while rejecting short/invalid queries', () => {
    const invalid = validateChatPayload({ message: 'a' });
    expect(invalid.ok).toBe(false);

    const valid = validateChatPayload({
      message: '  How do I update my SPARSH bank details? ',
      language: 'hindi_roman',
      role: 'veer_nari',
      branch: 'army',
      history: Array.from({ length: 10 }, (_, idx) => ({
        sender: idx % 2 === 0 ? 'user' : 'assistant',
        text: `Message ${idx}`,
      })),
    });

    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.language).toBe('hindi_roman');
      expect(valid.data.role).toBe('veer_nari');
      expect(valid.data.history).toHaveLength(6);
    }
  });

  it('requires at least one scheme for action plan generation', () => {
    const missing = validateActionPlanPayload({
      role: 'veteran_family',
      branch: 'navy',
      schemeTitles: [],
    });
    expect(missing.ok).toBe(false);

    const ok = validateActionPlanPayload({
      role: 'veteran_family',
      branch: 'navy',
      category: 'pension_sparsh',
      stateName: 'Kerala',
      schemeTitles: ['SPARSH Family & Service Pension Portal'],
    });
    expect(ok.ok).toBe(true);
  });

  it('validates official letter drafting payloads and fills safe placeholders', () => {
    const invalid = validateDraftLetterPayload({
      applicantName: 'A',
      relationToPersonnel: 'Wife',
      situationDetails: 'Short',
    });
    expect(invalid.ok).toBe(false);

    const valid = validateDraftLetterPayload({
      letterType: 'echs_emergency_reimbursement',
      applicantName: 'Smt. Meera Nair',
      relationToPersonnel: 'Spouse of Petty Officer',
      situationDetails: 'Emergency hospitalisation in ICU after cardiac arrest on 02 Nov.',
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.serviceNumberOrPpo).toBe('[Service No. / PPO No.]');
    }
  });
});

describe('Crisis Triage Detection', () => {
  it('flags emergency distress and medical crisis keywords accurately', () => {
    expect(detectCrisisIntent('My father is having severe chest pain right now')).toBe(true);
    expect(detectCrisisIntent('I feel hopeless and want to end my life')).toBe(true);
    expect(detectCrisisIntent('How do I download my Form 16 from SPARSH?')).toBe(false);
  });
});

describe('Military Welfare Domain Data & Eligibility Matching', () => {
  it('filters schemes accurately by role, branch, and category', () => {
    const veerNariSchemes = filterEligibleSchemes({
      role: 'veer_nari',
      branch: 'army',
      category: 'veer_nari_bereavement',
      stateName: 'Rajasthan',
      isUrgent: false,
    });
    expect(veerNariSchemes.length).toBeGreaterThanOrEqual(2);
    expect(
      veerNariSchemes.some((s) => s.id === 'veer-nari-liberalised-pension'),
    ).toBe(true);

    const servingChildSchemes = filterEligibleSchemes({
      role: 'serving_family',
      branch: 'air_force',
      category: 'education_scholarship',
      stateName: 'All India',
      isUrgent: false,
    });
    expect(servingChildSchemes.some((s) => s.id === 'serving-family-cea')).toBe(true);
  });

  it('ensures every scheme and helpline has complete required fields', () => {
    for (const scheme of WELFARE_SCHEMES) {
      expect(scheme.title.length).toBeGreaterThan(3);
      expect(scheme.requiredDocuments.length).toBeGreaterThan(0);
    }
    for (const line of VERIFIED_HELPLINES) {
      expect(line.phone.length).toBeGreaterThanOrEqual(3);
      expect(line.hours.length).toBeGreaterThan(2);
    }
  });
});

describe('Server Security Headers, Rate Limiter & API Endpoints', () => {
  it('sets security headers and handles health & invalid input cleanly', async () => {
    const app = createApp();
    await withServer(app, async (baseUrl) => {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      expect(healthRes.status).toBe(200);
      expect(healthRes.headers.get('x-content-type-options')).toBe('nosniff');
      expect(healthRes.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      const healthJson = (await healthRes.json()) as { status: string; service: string };
      expect(healthJson.status).toBe('ok');
      expect(healthJson.service).toBe('sainik-sambal');

      const badChatRes = await fetch(`${baseUrl}/api/sahayak/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: '' }),
      });
      expect(badChatRes.status).toBe(400);
    });
  });

  it('enforces sliding-window rate limits per client IP', async () => {
    const app = express();
    app.use(securityHeaders);
    app.get('/limited', createRateLimiter({ windowMs: 10_000, maxRequests: 2 }), (_req, res) => {
      res.json({ ok: true });
    });

    await withServer(app, async (baseUrl) => {
      const r1 = await fetch(`${baseUrl}/limited`);
      const r2 = await fetch(`${baseUrl}/limited`);
      const r3 = await fetch(`${baseUrl}/limited`);
      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);
      expect(r3.status).toBe(429);
    });
  });
});
