import { AlertTriangle, CheckCircle2, Plus, Send, Shield } from 'lucide-react';
import { useRef, useState } from 'react';
import { BRANCH_LABELS, ROLE_LABELS } from '../data/militaryWelfareData.ts';
import { askSahayak } from '../services/sahayakApi.ts';
import {
  FAMILY_ROLES,
  SERVICE_BRANCHES,
  type FamilyRole,
  type SahayakMessage,
  type ServiceBranch,
  type SupportLanguage,
} from '../shared/types.ts';
import { detectCrisisIntent } from '../shared/validation.ts';

interface SahayakAssistantProps {
  language: SupportLanguage;
  role: FamilyRole;
  branch: ServiceBranch;
  onRoleChange: (role: FamilyRole) => void;
  onBranchChange: (branch: ServiceBranch) => void;
  onAddChecklistTask: (title: string, category: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const SAMPLE_SCENARIOS: ReadonlyArray<{ label: string; query: string }> = [
  {
    label: 'SPARSH PPO or Bank Mismatch',
    query:
      'My retired husband’s SPARSH pension was delayed this month because our bank account and Aadhaar mobile link show a mismatch. What exact steps should we take?',
  },
  {
    label: 'ECHS Emergency Hospital Claim',
    query:
      'My elderly mother had to be admitted to a non-empanelled private hospital during a cardiac emergency. How do we claim ECHS reimbursement?',
  },
  {
    label: 'PMSS Scholarship for Daughter',
    query:
      'My daughter is entering a B.Tech course this year. Can we apply for the Prime Minister Scholarship Scheme and what documents must be attested by Zila Sainik Board?',
  },
  {
    label: 'Deployment Family Stress',
    query:
      'My spouse is posted in a high-altitude field area with limited network and I am managing school and elderly parents alone. Where can we get confidential support?',
  },
];

export function SahayakAssistant({
  language,
  role,
  branch,
  onRoleChange,
  onBranchChange,
  onAddChecklistTask,
  inputRef,
}: SahayakAssistantProps) {
  const [messages, setMessages] = useState<SahayakMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      timestamp: 'Ready',
      text: 'Namaste. I am Sahayak, your military family support guide. Ask any question about SPARSH pensions, ECHS healthcare, scholarships, Veer Nari entitlements, or family wellness.',
      steps: [
        'Select your family role and service branch above for tailored rules.',
        'Describe your question in English, Hinglish, or Hindi.',
        'Save any recommended action step directly to your Family Checklist.',
      ],
      suggestedPrompts: [
        'How do I submit a Digital Life Certificate for SPARSH?',
        'What benefits are available for a Veer Nari under Kendriya Sainik Board?',
      ],
    },
  ]);
  const [draftQuery, setDraftQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addedSteps, setAddedSteps] = useState<Record<string, boolean>>({});
  const [deskImgError, setDeskImgError] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  async function submitQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (trimmed.length < 2 || isLoading) return;

    setErrorMessage(null);
    const userMessage: SahayakMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      crisisAlert: detectCrisisIntent(trimmed),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setDraftQuery('');
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await askSahayak(
        {
          message: trimmed,
          language,
          role,
          branch,
          history: nextHistory
            .filter((item) => item.id !== 'welcome')
            .slice(-6)
            .map((item) => ({ sender: item.sender, text: item.text })),
        },
        controller.signal,
      );

      const assistantMessage: SahayakMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: response.reply,
        steps: response.steps,
        documents: response.documents,
        suggestedPrompts: response.suggestedPrompts,
        crisisAlert: response.crisisAlert,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to get guidance right now. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSaveStep(step: string) {
    onAddChecklistTask(step, 'Sahayak AI Action');
    setAddedSteps((prev) => ({ ...prev, [step]: true }));
  }

  return (
    <section id="sahayak-assistant" className="border-b border-stone-200 bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
              01. AI Sahayak Desk
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#1a1f1b]">
              Ask a Welfare & Family Advisor
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-600">
            Guided answers on pensions, medical referrals, scholarships, and family wellness.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 flex flex-col rounded-xl border border-stone-200 bg-[#faf8f4]">
            <div className="grid grid-cols-1 gap-4 border-b border-stone-200 p-4 sm:grid-cols-2 sm:p-5">
              <div>
                <label
                  htmlFor="sahayak-role"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Family Role
                </label>
                <select
                  id="sahayak-role"
                  value={role}
                  onChange={(e) => onRoleChange(e.target.value as FamilyRole)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                >
                  {FAMILY_ROLES.map((item) => (
                    <option key={item} value={item}>
                      {ROLE_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sahayak-branch"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Service Branch
                </label>
                <select
                  id="sahayak-branch"
                  value={branch}
                  onChange={(e) => onBranchChange(e.target.value as ServiceBranch)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                >
                  {SERVICE_BRANCHES.map((item) => (
                    <option key={item} value={item}>
                      {BRANCH_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6 max-h-[540px]"
              aria-live="polite"
              aria-label="Sahayak AI conversation"
            >
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className={`rounded-lg p-4 sm:p-5 ${
                    msg.sender === 'user'
                      ? 'ml-auto max-w-2xl border border-[#1d4e3e]/20 bg-[#edf3f0] text-[#1a1f1b]'
                      : 'border border-stone-200 bg-white text-[#1a1f1b]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-xs text-stone-500">
                    <span className="font-semibold text-[#1a1f1b]">
                      {msg.sender === 'user' ? 'Family Inquiry' : 'Sahayak Guidance'}
                    </span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  </div>

                  {msg.crisisAlert && (
                    <div
                      role="alert"
                      className="mt-3 flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-950"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">Immediate Support Available 24×7</p>
                        <p className="mt-1 text-xs leading-relaxed">
                          If this is a medical, safety, or emotional emergency, call{' '}
                          <strong className="font-mono">112</strong> (Emergency),{' '}
                          <strong className="font-mono">14416</strong> (Tele-MANAS Counseling), or{' '}
                          <strong className="font-mono">1800-114-115</strong> (ECHS) right now.
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="mt-2.5 text-sm leading-relaxed text-stone-800 whitespace-pre-line">
                    {msg.text}
                  </p>

                  {msg.steps && msg.steps.length > 0 && (
                    <div className="mt-4 border-t border-stone-200 pt-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Recommended Steps
                      </p>
                      <ol className="mt-2 space-y-2">
                        {msg.steps.map((step, index) => (
                          <li
                            key={`${msg.id}-step-${index}`}
                            className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-stone-800"
                          >
                            <span>
                              <span className="font-mono text-xs font-medium text-[#1d4e3e] mr-2">
                                {index + 1}.
                              </span>
                              {step}
                            </span>
                            {msg.id !== 'welcome' && (
                              <button
                                type="button"
                                onClick={() => handleSaveStep(step)}
                                disabled={Boolean(addedSteps[step])}
                                className="inline-flex min-h-[34px] items-center gap-1 self-start rounded border border-stone-300 bg-[#faf8f4] px-2.5 py-1 text-xs font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {addedSteps[step] ? (
                                  <>
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 text-[#1d4e3e]"
                                      aria-hidden="true"
                                    />
                                    <span>Saved</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Save Task</span>
                                  </>
                                )}
                              </button>
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {msg.documents && msg.documents.length > 0 && (
                    <div className="mt-4 border-t border-stone-200 pt-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Documents & Portals to Keep Ready
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">
                        {msg.documents.map((doc, index) => (
                          <li key={`${msg.id}-doc-${index}`}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-200 pt-3.5">
                      {msg.suggestedPrompts.map((promptText, idx) => (
                        <button
                          key={`${msg.id}-suggest-${idx}`}
                          type="button"
                          onClick={() => submitQuestion(promptText)}
                          disabled={isLoading}
                          className="min-h-[36px] rounded-md border border-stone-300 bg-[#faf8f4] px-3 py-1.5 text-left text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                        >
                          {promptText}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              ))}

              {isLoading && (
                <div
                  className="rounded-lg border border-stone-200 bg-white p-4 text-sm text-stone-600"
                  role="status"
                >
                  Preparing tailored welfare guidance...
                </div>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mx-4 mb-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 sm:mx-6"
              >
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuestion(draftQuery);
              }}
              className="border-t border-stone-200 bg-white p-4 sm:p-5 rounded-b-xl"
            >
              <label htmlFor="sahayak-question-input" className="sr-only">
                Ask your question to Sahayak AI
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <textarea
                  ref={inputRef}
                  id="sahayak-question-input"
                  rows={2}
                  maxLength={1200}
                  value={draftQuery}
                  onChange={(e) => setDraftQuery(e.target.value)}
                  placeholder="Describe your pension, ECHS medical, scholarship, or family support need..."
                  className="min-h-[52px] flex-1 resize-y rounded-lg border border-stone-300 bg-[#faf8f4] px-3.5 py-2.5 text-sm text-[#1a1f1b] placeholder:text-stone-500"
                />
                <button
                  type="submit"
                  disabled={isLoading || draftQuery.trim().length < 2}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1d4e3e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163d30] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isLoading ? 'Sending...' : 'Ask Sahayak'}</span>
                </button>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-4 flex flex-col justify-between gap-6">
            <div className="rounded-xl border border-stone-200 bg-[#faf8f4] p-5">
              <h3 className="font-display text-lg font-semibold text-[#1a1f1b]">
                Common Family Scenarios
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Select any real-world situation below to ask Sahayak immediately.
              </p>
              <div className="mt-4 space-y-2.5">
                {SAMPLE_SCENARIOS.map((scenario) => (
                  <button
                    key={scenario.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => submitQuestion(scenario.query)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-[#1a1f1b] hover:border-[#1d4e3e] hover:bg-[#f3efe6] transition-colors cursor-pointer"
                  >
                    {scenario.label}
                  </button>
                ))}
              </div>
            </div>

            <figure className="overflow-hidden rounded-xl border border-stone-200 bg-[#faf8f4]">
              <div className="aspect-[4/3] bg-stone-200">
                {!deskImgError ? (
                  <img
                    src="/src/assets/images/welfare_guidance_desk_1796815628438.jpg"
                    alt="Veteran spouse reviewing official pension papers at a sunlit desk"
                    referrerPolicy="no-referrer"
                    onError={() => setDeskImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <Shield className="h-8 w-8 text-[#1d4e3e]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-[#1a1f1b]">
                      Verified Welfare Documentation
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="border-t border-stone-200 px-4 py-3 text-xs text-stone-600">
                Keep your PPO number, ZSB identity card, and Aadhaar mobile link handy for faster
                redressal.
              </figcaption>
            </figure>
          </aside>
        </div>
      </div>
    </section>
  );
}
