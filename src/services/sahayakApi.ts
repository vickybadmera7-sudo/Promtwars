import type {
  ActionPlanPayload,
  ActionPlanResult,
  DraftLetterPayload,
  DraftLetterResult,
  SahayakChatPayload,
  SahayakChatResult,
} from '../shared/types.ts';

async function postJson<TRequest, TResponse>(
  url: string,
  payload: TRequest,
  signal?: AbortSignal,
): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & TResponse;

  if (!response.ok) {
    throw new Error(
      data.error || `Request failed with status ${response.status}. Please try again.`,
    );
  }

  return data;
}

export function askSahayak(
  payload: SahayakChatPayload,
  signal?: AbortSignal,
): Promise<SahayakChatResult> {
  return postJson<SahayakChatPayload, SahayakChatResult>('/api/sahayak/chat', payload, signal);
}

export function generateActionPlan(
  payload: ActionPlanPayload,
  signal?: AbortSignal,
): Promise<ActionPlanResult> {
  return postJson<ActionPlanPayload, ActionPlanResult>(
    '/api/sahayak/action-plan',
    payload,
    signal,
  );
}

export function draftOfficialLetter(
  payload: DraftLetterPayload,
  signal?: AbortSignal,
): Promise<DraftLetterResult> {
  return postJson<DraftLetterPayload, DraftLetterResult>(
    '/api/sahayak/draft-letter',
    payload,
    signal,
  );
}
